import { NextResponse } from 'next/server';
import { buildAuditResult, parseGitHubRepoInput } from '@/lib/githubParser';

interface GitHubContentEntry {
  name: string;
  type: string;
}

const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'SaringSlop-Auditor/1.0',
};

const MANIFEST_CANDIDATES = [
  'package.json',
  'pyproject.toml',
  'requirements.txt',
  'Cargo.toml',
  'go.mod',
] as const;

function extractEntries(payload: unknown): GitHubContentEntry[] {
  if (!Array.isArray(payload)) return [];
  const entries: GitHubContentEntry[] = [];
  for (const item of payload) {
    if (item && typeof item === 'object') {
      const record = item as Record<string, unknown>;
      if (typeof record.name === 'string' && typeof record.type === 'string') {
        entries.push({ name: record.name, type: record.type });
      }
    }
  }
  return entries;
}

async function fetchSubEntries(owner: string, repo: string): Promise<GitHubContentEntry[]> {
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/src`, {
      headers: GITHUB_HEADERS,
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data: unknown = await res.json();
    return extractEntries(data);
  } catch {
    return [];
  }
}

async function fetchManifestText(
  owner: string,
  repo: string,
  branch: string,
  manifestName: string
): Promise<string> {
  if (!manifestName) return '';
  try {
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${manifestName}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SaringSlop-Auditor/1.0' },
      cache: 'no-store',
    });
    return res.ok ? await res.text() : '';
  } catch {
    return '';
  }
}

export async function GET(request: Request): Promise<NextResponse> {
  const rawRepo = new URL(request.url).searchParams.get('repo') ?? '';
  const parsed = parseGitHubRepoInput(rawRepo);
  if (!parsed) {
    return NextResponse.json(
      { error: 'Invalid GitHub repository format. Use owner/repo or https://github.com/owner/repo.' },
      { status: 400 }
    );
  }

  const { owner, repo } = parsed;
  try {
    const [repoRes, contentsRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: GITHUB_HEADERS, cache: 'no-store' }),
      fetch(`https://api.github.com/repos/${owner}/${repo}/contents`, { headers: GITHUB_HEADERS, cache: 'no-store' }),
    ]);

    if (repoRes.status === 404) {
      return NextResponse.json({ error: 'Repository not found or private.' }, { status: 404 });
    }
    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json(
        { error: 'GitHub public API rate limit reached. Try again shortly.' },
        { status: 429 }
      );
    }
    if (!repoRes.ok) {
      return NextResponse.json(
        { error: `GitHub API returned status ${repoRes.status}.` },
        { status: 502 }
      );
    }

    const repoPayload: unknown = await repoRes.json();
    const repoData = repoPayload && typeof repoPayload === 'object' ? (repoPayload as Record<string, unknown>) : {};
    const treeEntries = contentsRes.ok ? extractEntries(await contentsRes.json()) : [];
    const defaultBranch = typeof repoData.default_branch === 'string' && repoData.default_branch
      ? repoData.default_branch
      : 'main';

    const hasSrcDir = treeEntries.some((entry) => entry.name === 'src' && entry.type === 'dir');
    const rootFileNames = new Set(treeEntries.filter((e) => e.type === 'file').map((e) => e.name));
    const manifestName = MANIFEST_CANDIDATES.find((candidate) => rootFileNames.has(candidate)) ?? '';

    const [subEntries, manifestContent] = await Promise.all([
      hasSrcDir ? fetchSubEntries(owner, repo) : Promise.resolve([]),
      fetchManifestText(owner, repo, defaultBranch, manifestName),
    ]);

    const result = buildAuditResult({ repoData, treeEntries, subEntries, manifestName, manifestContent });
    return NextResponse.json({ result }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Network error while contacting GitHub API. Please try again.' },
      { status: 502 }
    );
  }
}
