import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { isLoopbackHost, resolveLocalPath } from '@/lib/localScanner';
import type { CompiledFileKey } from '@/types/spec';

export const runtime = 'nodejs';

const ALLOWED_KEYS: readonly CompiledFileKey[] = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursor/rules/architecture.mdc',
  '.windsurfrules',
  '.github/copilot-instructions.md',
  'PROMPTS.md',
  'TASKLIST.md',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isLoopbackHost(request.headers.get('host'))) {
    return NextResponse.json(
      { error: 'Local folder export is only available when running SaringSlop locally.' },
      { status: 403 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }

  if (!isRecord(rawBody) || typeof rawBody.folderPath !== 'string' || !rawBody.folderPath.trim()) {
    return NextResponse.json({ error: 'Folder path is required.' }, { status: 400 });
  }
  if (!isRecord(rawBody.files)) {
    return NextResponse.json({ error: 'Compiled files payload is required.' }, { status: 400 });
  }

  let resolvedPath: string;
  try {
    resolvedPath = resolveLocalPath(rawBody.folderPath);
    const info = await stat(resolvedPath);
    if (!info.isDirectory()) {
      return NextResponse.json({ error: `Path is not a directory: ${resolvedPath}` }, { status: 400 });
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    const message = code === 'ENOENT'
      ? `Target folder not found: ${rawBody.folderPath}`
      : err instanceof Error ? err.message : 'Unable to access target folder.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const entries: Array<[CompiledFileKey, string]> = [];
  for (const key of ALLOWED_KEYS) {
    const content = rawBody.files[key];
    if (typeof content === 'string') entries.push([key, content]);
  }
  if (entries.length === 0) {
    return NextResponse.json({ error: 'No valid compiled kit files provided to export.' }, { status: 400 });
  }

  const rootPrefix = resolvedPath.endsWith(path.sep) ? resolvedPath : `${resolvedPath}${path.sep}`;
  const written: string[] = [];
  try {
    for (const [relKey, content] of entries) {
      const dest = path.resolve(resolvedPath, relKey);
      if (!dest.startsWith(rootPrefix)) {
        return NextResponse.json({ error: `Blocked unsafe path: ${relKey}` }, { status: 400 });
      }
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, content, 'utf8');
      written.push(relKey);
    }
    return NextResponse.json({ written, folderPath: resolvedPath }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed writing files to local folder.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
