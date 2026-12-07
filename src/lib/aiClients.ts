import { PROVIDER_CATALOG } from '@/lib/providers';
import type { AIProvider } from '@/types/spec';

export interface EnhanceCallParams {
  provider: AIProvider; apiKey: string; baseUrl: string; model: string; systemPrompt: string; userPrompt: string;
}
export interface EnhanceCallResult { text?: string; error?: string; status?: number; }
export interface ProbeParams { provider: AIProvider; apiKey: string; baseUrl: string; }
export interface ProbeResult { ok: boolean; latencyMs: number; models: string[]; message: string; }

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function cleanBaseUrl(provider: AIProvider, baseUrl: string): string {
  const raw = baseUrl.trim() || PROVIDER_CATALOG[provider].defaultBaseUrl;
  return raw.replace(/\/+$/, '');
}

function buildOpenAIHeaders(provider: AIProvider, apiKey: string): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const key = apiKey.trim();
  if (key) headers.Authorization = `Bearer ${key}`;
  else if (provider === '9router') headers.Authorization = 'Bearer 9router-local';
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = 'http://localhost:3000';
    headers['X-Title'] = 'SaringSlop';
  }
  return headers;
}

function formatReachError(provider: AIProvider, baseUrl: string, err: unknown): string {
  const label = PROVIDER_CATALOG[provider].shortLabel;
  if (err instanceof Error && err.name === 'AbortError') return `Connection timed out after 8s contacting ${label} at ${baseUrl}.`;
  if (provider === '9router') return `Could not reach 9Router at ${baseUrl}. Make sure 9router is running locally.`;
  if (provider === 'ollama') return `Could not reach Ollama at ${baseUrl}. Make sure Ollama or LM Studio is running locally.`;
  return `Could not reach ${label} at ${baseUrl}. Check your network connection and Base URL.`;
}

function formatHttpError(provider: AIProvider, status: number): string {
  const label = PROVIDER_CATALOG[provider].shortLabel;
  if (status === 401 || status === 403) return `Invalid or missing API key for ${label} (HTTP ${status}).`;
  if (status === 404) return `Endpoint or model not found on ${label} (HTTP 404).`;
  if (status === 429) return `Rate limit exceeded on ${label} (HTTP 429).`;
  return `${label} API returned HTTP ${status}.`;
}

export async function callProviderEnhance(params: EnhanceCallParams): Promise<EnhanceCallResult> {
  const { provider, apiKey, model, systemPrompt, userPrompt } = params;
  const baseUrl = cleanBaseUrl(provider, params.baseUrl);
  const key = apiKey.trim();
  try {
    if (provider === 'gemini') {
      const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`;
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
        }),
      });
      if (!res.ok) return { status: res.status, error: formatHttpError(provider, res.status) };
      const payload: unknown = await res.json();
      const first = isRecord(payload) && Array.isArray(payload.candidates) ? payload.candidates[0] : null;
      const parts = isRecord(first) && isRecord(first.content) && Array.isArray(first.content.parts) ? first.content.parts : [];
      const text = isRecord(parts[0]) && typeof parts[0].text === 'string' ? parts[0].text : '';
      return text ? { text } : { status: 502, error: 'Empty response returned by Gemini.' };
    }

    if (provider === 'anthropic') {
      const res = await fetch(`${baseUrl}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 4096, temperature: 0.3, system: systemPrompt, messages: [{ role: 'user', content: userPrompt }] }),
      });
      if (!res.ok) return { status: res.status, error: formatHttpError(provider, res.status) };
      const payload: unknown = await res.json();
      const blocks = isRecord(payload) && Array.isArray(payload.content) ? payload.content : [];
      const textBlock = blocks.find((b) => isRecord(b) && b.type === 'text' && typeof b.text === 'string');
      const text = isRecord(textBlock) && typeof textBlock.text === 'string' ? textBlock.text : '';
      return text ? { text } : { status: 502, error: 'Empty response returned by Claude.' };
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST', headers: buildOpenAIHeaders(provider, key),
      body: JSON.stringify({ model, temperature: 0.3, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }] }),
    });
    if (!res.ok) return { status: res.status, error: formatHttpError(provider, res.status) };
    const payload: unknown = await res.json();
    const first = isRecord(payload) && Array.isArray(payload.choices) ? payload.choices[0] : null;
    const text = isRecord(first) && isRecord(first.message) && typeof first.message.content === 'string' ? first.message.content : '';
    return text ? { text } : { status: 502, error: `Empty response returned by ${PROVIDER_CATALOG[provider].shortLabel}.` };
  } catch (err) {
    return { status: 502, error: formatReachError(provider, baseUrl, err) };
  }
}

function parseModelList(provider: AIProvider, payload: unknown): string[] {
  if (!isRecord(payload)) return [];
  if (provider === 'gemini' && Array.isArray(payload.models)) {
    return payload.models.map((m) => (isRecord(m) && typeof m.name === 'string' ? m.name.replace(/^models\//, '') : '')).filter(Boolean).slice(0, 20);
  }
  if (Array.isArray(payload.data)) {
    return payload.data.map((m) => (isRecord(m) && typeof m.id === 'string' ? m.id : '')).filter(Boolean).slice(0, 20);
  }
  if (Array.isArray(payload.models)) {
    return payload.models.map((m) => (isRecord(m) && typeof m.name === 'string' ? m.name : '')).filter(Boolean).slice(0, 20);
  }
  return [];
}

export async function probeProvider(params: ProbeParams): Promise<ProbeResult> {
  const { provider, apiKey } = params;
  const baseUrl = cleanBaseUrl(provider, params.baseUrl);
  const key = apiKey.trim();
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const headers: Record<string, string> = provider === 'gemini'
      ? { 'x-goog-api-key': key }
      : provider === 'anthropic'
        ? { 'x-api-key': key, 'anthropic-version': '2023-06-01' }
        : buildOpenAIHeaders(provider, key);
    const res = await fetch(`${baseUrl}/models`, { method: 'GET', headers, signal: controller.signal, cache: 'no-store' });
    const latencyMs = Date.now() - startedAt;
    if (!res.ok) return { ok: false, latencyMs, models: [], message: formatHttpError(provider, res.status) };
    const payload: unknown = await res.json().catch(() => ({}));
    const models = parseModelList(provider, payload);
    const label = PROVIDER_CATALOG[provider].shortLabel;
    const message = models.length > 0 ? `Connected to ${label} (${models.length} models detected).` : `Connected to ${label}.`;
    return { ok: true, latencyMs, models, message };
  } catch (err) {
    return { ok: false, latencyMs: Date.now() - startedAt, models: [], message: formatReachError(provider, baseUrl, err) };
  } finally {
    clearTimeout(timer);
  }
}
