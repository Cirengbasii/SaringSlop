import { NextResponse } from 'next/server';
import type { AIProvider, CompiledFileKey, CompiledKit, ProjectSpec } from '@/types/spec';

interface EnhanceRequestBody {
  provider: AIProvider;
  apiKey: string;
  model?: string;
  spec: ProjectSpec;
  currentFiles: CompiledKit;
}
interface ProviderResult { text?: string; error?: string; status?: number; }

const FILE_KEYS: readonly CompiledFileKey[] = [
  'AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.cursor/rules/architecture.mdc', 'PROMPTS.md',
];

const SYSTEM_PROMPT = [
  'You are SaringSlop, a senior software architecture specification compiler.',
  'Return ONLY a strict JSON object with exact keys: "AGENTS.md", "CLAUDE.md", "GEMINI.md", ".cursor/rules/architecture.mdc", "PROMPTS.md".',
  'Enrich edge cases, explicit error contracts, folder invariants, and concrete entity schemas.',
  'Keep AGENTS.md strictly under 2,200 tokens. Zero buzzwords ("modern", "clean", "seamless") and zero placeholder or deferred comments.',
].join(' ');

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validateBody(raw: unknown): EnhanceRequestBody | { error: string } {
  if (!isRecord(raw)) return { error: 'Request body must be a JSON object.' };
  const provider = raw.provider;
  if (provider !== 'gemini' && provider !== 'openrouter') {
    return { error: 'Invalid provider. Expected "gemini" or "openrouter".' };
  }
  const apiKey = typeof raw.apiKey === 'string' ? raw.apiKey.trim() : '';
  if (!apiKey) return { error: 'API key is required.' };
  const model = typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : undefined;
  if (!isRecord(raw.spec) || typeof raw.spec.projectName !== 'string') {
    return { error: 'Valid project specification is required.' };
  }
  if (!isRecord(raw.currentFiles)) return { error: 'Current compiled files payload is required.' };
  const currentFiles = {} as CompiledKit;
  for (const key of FILE_KEYS) {
    const val = raw.currentFiles[key];
    if (typeof val !== 'string') return { error: `Missing compiled file content for ${key}.` };
    currentFiles[key] = val;
  }
  return { provider, apiKey, model, spec: raw.spec as unknown as ProjectSpec, currentFiles };
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) return fenced[1].trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  return start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
}

function parseEnhancedKit(rawText: string, fallback: CompiledKit): CompiledKit | null {
  try {
    const parsed: unknown = JSON.parse(stripCodeFences(rawText));
    if (!isRecord(parsed)) return null;
    const files = {} as CompiledKit;
    for (const key of FILE_KEYS) {
      const candidate = parsed[key];
      files[key] = typeof candidate === 'string' && candidate.trim().length > 0 ? candidate.trim() : fallback[key];
    }
    return files;
  } catch { return null; }
}

async function callGemini(apiKey: string, model: string, userPrompt: string): Promise<ProviderResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
    }),
  });
  if (!res.ok) return { status: res.status, error: res.status === 401 || res.status === 403 ? 'Invalid Gemini API key.' : `Gemini API error (${res.status}).` };
  const payload: unknown = await res.json();
  if (!isRecord(payload) || !Array.isArray(payload.candidates)) return { status: 502, error: 'Malformed Gemini response.' };
  const first = payload.candidates[0];
  const parts = isRecord(first) && isRecord(first.content) && Array.isArray(first.content.parts) ? first.content.parts : [];
  const text = isRecord(parts[0]) && typeof parts[0].text === 'string' ? parts[0].text : '';
  return text ? { text } : { status: 502, error: 'Empty response returned by Gemini.' };
}

async function callOpenRouter(apiKey: string, model: string, userPrompt: string): Promise<ProviderResult> {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://saringslop.dev',
      'X-Title': 'SaringSlop',
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: userPrompt }],
    }),
  });
  if (!res.ok) return { status: res.status, error: res.status === 401 || res.status === 403 ? 'Invalid OpenRouter API key.' : `OpenRouter API error (${res.status}).` };
  const payload: unknown = await res.json();
  if (!isRecord(payload) || !Array.isArray(payload.choices)) return { status: 502, error: 'Malformed OpenRouter response.' };
  const first = payload.choices[0];
  const text = isRecord(first) && isRecord(first.message) && typeof first.message.content === 'string' ? first.message.content : '';
  return text ? { text } : { status: 502, error: 'Empty response returned by OpenRouter.' };
}

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try { rawBody = await request.json(); } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }
  const validated = validateBody(rawBody);
  if ('error' in validated) return NextResponse.json({ error: validated.error }, { status: 400 });

  const { provider, apiKey, model, spec, currentFiles } = validated;
  const userPrompt = JSON.stringify({ spec, currentFiles });
  try {
    const result = provider === 'gemini'
      ? await callGemini(apiKey, model || 'gemini-2.5-flash', userPrompt)
      : await callOpenRouter(apiKey, model || 'google/gemini-2.5-flash', userPrompt);
    if (result.error || !result.text) {
      return NextResponse.json({ error: result.error ?? 'Provider failed to generate content.' }, { status: result.status ?? 502 });
    }
    const files = parseEnhancedKit(result.text, currentFiles);
    if (!files) return NextResponse.json({ error: 'Model output was not valid JSON matching the 5 kit files.' }, { status: 502 });
    return NextResponse.json({ files }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Network error while contacting AI provider.' }, { status: 502 });
  }
}
