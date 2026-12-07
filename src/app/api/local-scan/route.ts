import { NextResponse } from 'next/server';
import { isLoopbackHost, scanLocalDirectory } from '@/lib/localScanner';

export const runtime = 'nodejs';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isLoopbackHost(request.headers.get('host'))) {
    return NextResponse.json(
      { error: 'Local folder scanning is only available when running SaringSlop locally.' },
      { status: 403 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON request body.' }, { status: 400 });
  }

  const folderPath = isRecord(rawBody) && typeof rawBody.folderPath === 'string'
    ? rawBody.folderPath.trim()
    : '';
  if (!folderPath) {
    return NextResponse.json({ error: 'Folder path is required.' }, { status: 400 });
  }

  try {
    const result = await scanLocalDirectory(folderPath);
    return NextResponse.json({ result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to scan local folder.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
