import { NextResponse } from 'next/server';
import { probeProvider } from '@/lib/aiClients';
import { PROVIDER_CATALOG } from '@/lib/providers';
import type { AIProvider } from '@/types/spec';

export const runtime = 'nodejs';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidProvider(value: unknown): value is AIProvider {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PROVIDER_CATALOG, value);
}

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, latencyMs: 0, models: [], message: 'Malformed JSON request body.' },
      { status: 400 }
    );
  }

  if (!isRecord(rawBody) || !isValidProvider(rawBody.provider)) {
    return NextResponse.json(
      { ok: false, latencyMs: 0, models: [], message: 'Invalid AI provider specified.' },
      { status: 400 }
    );
  }

  const provider = rawBody.provider;
  const meta = PROVIDER_CATALOG[provider];
  const apiKey = typeof rawBody.apiKey === 'string' ? rawBody.apiKey.trim() : '';
  const baseUrl = typeof rawBody.baseUrl === 'string' && rawBody.baseUrl.trim()
    ? rawBody.baseUrl.trim()
    : meta.defaultBaseUrl;

  if (meta.requiresKey && !apiKey) {
    return NextResponse.json(
      { ok: false, latencyMs: 0, models: [], message: `${meta.label} requires an API key.` },
      { status: 200 }
    );
  }

  const result = await probeProvider({ provider, apiKey, baseUrl });
  return NextResponse.json(result, { status: 200 });
}
