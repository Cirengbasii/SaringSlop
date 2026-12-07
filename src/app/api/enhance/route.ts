import { NextResponse } from 'next/server';
import { callProviderEnhance } from '@/lib/aiClients';
import { PROVIDER_CATALOG } from '@/lib/providers';
import type { AIProvider, CompiledFileKey, CompiledKit, ProjectSpec } from '@/types/spec';

export const runtime = 'nodejs';

interface EnhanceRequestBody {
  provider: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
  spec: ProjectSpec;
  currentFiles: CompiledKit;
}

const FILE_KEYS: readonly CompiledFileKey[] = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursor/rules/architecture.mdc',
  '.windsurfrules',
  '.github/copilot-instructions.md',
  'PROMPTS.md',
  'TASKLIST.md',
];

const SYSTEM_PROMPT = [
  'You are SaringSlop, a senior software architecture specification compiler.',
  `Return ONLY a strict JSON object with exact keys: ${FILE_KEYS.map((k) => `"${k}"`).join(', ')}.`,
  'Enrich edge cases, explicit error contracts, folder invariants, and concrete entity schemas.',
  'Keep AGENTS.md strictly under 2,200 tokens. Zero buzzwords ("modern", "clean", "seamless") and zero placeholder or deferred comments.',
].join(' ');

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidProvider(value: unknown): value is AIProvider {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PROVIDER_CATALOG, value);
}

function validateBody(raw: unknown): EnhanceRequestBody | { error: string } {
  if (!isRecord(raw)) return { error: 'Request body must be a JSON object.' };
  if (!isValidProvider(raw.provider)) {
    return { error: 'Invalid AI provider specified.' };
  }
  const provider = raw.provider;
  const meta = PROVIDER_CATALOG[provider];
  const apiKey = typeof raw.apiKey === 'string' ? raw.apiKey.trim() : '';
  if (meta.requiresKey && !apiKey) {
    return { error: `API key is required for ${meta.label}.` };
  }
  const baseUrl = typeof raw.baseUrl === 'string' && raw.baseUrl.trim() ? raw.baseUrl.trim() : meta.defaultBaseUrl;
  const model = typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : meta.defaultModel;
  if (!isRecord(raw.spec) || typeof raw.spec.projectName !== 'string') {
    return { error: 'Valid project specification is required.' };
  }
  if (!isRecord(raw.currentFiles)) {
    return { error: 'Current compiled files payload is required.' };
  }
  const currentFiles = {} as CompiledKit;
  for (const key of FILE_KEYS) {
    const val = raw.currentFiles[key];
    if (typeof val !== 'string') return { error: `Missing compiled file content for ${key}.` };
    currentFiles[key] = val;
  }
  return { provider, apiKey, baseUrl, model, spec: raw.spec as unknown as ProjectSpec, currentFiles };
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
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }
  const validated = validateBody(rawBody);
  if ('error' in validated) return NextResponse.json({ error: validated.error }, { status: 400 });

  const { provider, apiKey, baseUrl, model, spec, currentFiles } = validated;
  const userPrompt = JSON.stringify({ spec, currentFiles });
  const result = await callProviderEnhance({
    provider, apiKey, baseUrl, model, systemPrompt: SYSTEM_PROMPT, userPrompt,
  });
  if (result.error || !result.text) {
    return NextResponse.json(
      { error: result.error ?? 'Provider failed to generate content.' },
      { status: result.status ?? 502 }
    );
  }
  const files = parseEnhancedKit(result.text, currentFiles);
  if (!files) {
    return NextResponse.json(
      { error: 'Model output was not valid JSON matching the 8 compiled kit files.' },
      { status: 502 }
    );
  }
  return NextResponse.json({ files }, { status: 200 });
}
