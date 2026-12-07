import type { GitHubAuditResult, LocalScanResult, ProjectSpec, ProjectType } from '@/types/spec';

interface TreeEntry { name: string; type: string; }
interface BuildAuditParams { repoData: Record<string, unknown>; treeEntries: TreeEntry[]; subEntries?: TreeEntry[]; manifestName: string; manifestContent: string; }
export interface AnalyzeManifestParams {
  repoName: string; description: string; primaryLanguage: string; treeEntries: TreeEntry[];
  subEntries?: TreeEntry[]; manifestName: string; manifestContent: string; topics?: string[];
}
export interface ManifestAnalysis {
  rootDirectories: string[]; detectedStack: string[]; detectedType: ProjectType;
  detectedEntities: string[]; testRunner: string; packageManager: string;
}

const SEGMENT_RE = /^[A-Za-z0-9_.-]+$/;
const IGNORED = new Set(['src', 'app', 'lib', 'utils', 'util', 'components', 'hooks', 'types', 'styles', 'public', 'tests', 'test', 'docs', 'scripts', 'config', 'api', 'pages', 'assets', 'dist', 'build', 'bin', 'cmd', 'pkg', 'internal', 'common', 'shared', 'core', 'node_modules', 'vendor', 'examples', 'fixtures', 'mocks', 'e2e', 'static', 'typescript', 'javascript', 'react', 'nextjs', 'next', 'tailwindcss', 'tailwind', 'python', 'fastapi', 'rust', 'go', 'golang', 'nodejs', 'node', 'docker', 'cli', 'web', 'saas', 'opensource', 'open-source', 'ai', 'llm']);

export function parseGitHubRepoInput(raw: string): { owner: string; repo: string } | null {
  const cleaned = raw.trim().replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/^(www\.)?github\.com\//i, '').replace(/^\/+|\/+$/g, '').split(/[?#]/)[0];
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const [owner, rawRepo] = parts;
  const repo = rawRepo.replace(/\.git$/i, '');
  if (!SEGMENT_RE.test(owner) || !SEGMENT_RE.test(repo) || owner.includes('..') || repo.includes('..') || owner === '.' || repo === '.') return null;
  return { owner, repo };
}

function asString(value: unknown, fallback = ''): string { return typeof value === 'string' && value.trim() ? value.trim() : fallback; }

function parsePackageJson(content: string): { deps: Set<string>; scripts: string; hasBin: boolean } {
  const deps = new Set<string>();
  try {
    const parsed: unknown = JSON.parse(content);
    if (!parsed || typeof parsed !== 'object') return { deps, scripts: '', hasBin: false };
    const obj = parsed as Record<string, unknown>;
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const section = obj[field];
      if (section && typeof section === 'object') Object.keys(section as Record<string, unknown>).forEach((k) => deps.add(k.toLowerCase()));
    }
    const scripts = obj.scripts && typeof obj.scripts === 'object' ? JSON.stringify(obj.scripts).toLowerCase() : '';
    return { deps, scripts, hasBin: Boolean(obj.bin) };
  } catch { return { deps, scripts: '', hasBin: false }; }
}

function toEntityName(raw: string): string | null {
  const clean = (raw.split('/').pop() ?? raw).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (clean.length < 3 || IGNORED.has(clean)) return null;
  const singular = clean.endsWith('ies') ? `${clean.slice(0, -3)}y` : clean.endsWith('s') && !clean.endsWith('ss') && !clean.endsWith('us') ? clean.slice(0, -1) : clean;
  const pascal = singular.split(/[-_]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join('');
  return pascal.length >= 3 ? pascal : null;
}

export function analyzeManifestAndTree(params: AnalyzeManifestParams): ManifestAnalysis {
  const { description, primaryLanguage: lang, treeEntries, subEntries = [], manifestName, manifestContent, topics = [] } = params;
  const files = new Set(treeEntries.map((e) => e.name.toLowerCase()));
  const text = manifestContent.toLowerCase();
  const pkg = manifestName === 'package.json' ? parsePackageJson(manifestContent) : { deps: new Set<string>(), scripts: '', hasBin: false };
  const has = (token: string): boolean => pkg.deps.has(token) || text.includes(token);
  const hasPrefix = (prefix: string): boolean => [...files].some((f) => f.startsWith(prefix));

  const stackRules: Array<[string, boolean]> = [
    ['Next.js', pkg.deps.has('next') || hasPrefix('next.config.')], ['React', pkg.deps.has('react') || pkg.deps.has('next')],
    ['Vue / Nuxt', pkg.deps.has('vue') || pkg.deps.has('nuxt') || hasPrefix('nuxt.config.')],
    ['SvelteKit', pkg.deps.has('@sveltejs/kit') || pkg.deps.has('svelte') || hasPrefix('svelte.config.')],
    ['TypeScript', pkg.deps.has('typescript') || files.has('tsconfig.json') || lang === 'TypeScript'],
    ['Tailwind CSS', pkg.deps.has('tailwindcss') || hasPrefix('tailwind.config.')],
    ['Laravel / PHP', manifestName === 'composer.json' || has('laravel/framework') || files.has('artisan') || lang === 'PHP'],
    ['Flutter / Expo', pkg.deps.has('expo') || pkg.deps.has('react-native') || files.has('pubspec.yaml') || lang === 'Dart'],
    ['Python / FastAPI', manifestName === 'pyproject.toml' || manifestName === 'requirements.txt' || has('fastapi') || lang === 'Python'],
    ['PostgreSQL / Prisma', has('prisma') || has('postgres') || has('psycopg') || pkg.deps.has('pg') || pkg.deps.has('drizzle-orm')],
    ['SQLite / Turso', has('better-sqlite3') || has('sqlite') || has('@libsql/client') || has('turso')],
    ['Node.js', manifestName === 'package.json' || has('express') || has('fastify') || has('hono')],
    ['Docker', files.has('dockerfile') || files.has('docker-compose.yml') || files.has('docker-compose.yaml')],
    ['Rust', manifestName === 'Cargo.toml' || lang === 'Rust'], ['Go', manifestName === 'go.mod' || lang === 'Go'],
    ['Vitest / Jest', pkg.deps.has('vitest') || pkg.deps.has('jest')], ['Supabase', has('supabase') || files.has('supabase')],
  ];
  const detectedStack = stackRules.filter(([, ok]) => ok).map(([label]) => label);
  if (detectedStack.length === 0) detectedStack.push(lang || 'TypeScript');

  const testRunner = pkg.deps.has('vitest') || pkg.scripts.includes('vitest') ? 'Vitest'
    : pkg.deps.has('jest') || pkg.scripts.includes('jest') ? 'Jest' : pkg.deps.has('@playwright/test') || pkg.deps.has('playwright') ? 'Playwright'
      : text.includes('pytest') || files.has('pytest.ini') ? 'Pytest' : text.includes('phpunit') || files.has('phpunit.xml') ? 'PHPUnit'
        : manifestName === 'Cargo.toml' ? 'Cargo Test' : manifestName === 'go.mod' ? 'Go Test' : 'Not detected';
  const packageManager = files.has('pnpm-lock.yaml') ? 'pnpm' : files.has('yarn.lock') ? 'yarn'
    : files.has('bun.lockb') || files.has('bun.lock') ? 'bun' : files.has('uv.lock') ? 'uv'
      : manifestName === 'composer.json' || files.has('composer.lock') ? 'composer' : manifestName === 'Cargo.toml' || lang === 'Rust' ? 'cargo'
        : manifestName === 'go.mod' || lang === 'Go' ? 'go' : manifestName === 'pyproject.toml' || manifestName === 'requirements.txt' || lang === 'Python' ? 'pip' : 'npm';

  const hasWebUi = detectedStack.some((s) => ['Next.js', 'React', 'Vue / Nuxt', 'SvelteKit'].includes(s));
  const isMobile = detectedStack.includes('Flutter / Expo') || (files.has('ios') && files.has('android'));
  const isDesktop = pkg.deps.has('electron') || pkg.deps.has('@tauri-apps/api') || files.has('src-tauri') || text.includes('tauri');
  const isExtBot = pkg.deps.has('discord.js') || pkg.deps.has('telegraf') || pkg.deps.has('grammy') || pkg.deps.has('webextension-polyfill') || pkg.deps.has('@types/chrome') || (files.has('manifest.json') && !hasWebUi);
  const isCli = pkg.hasBin || pkg.deps.has('commander') || pkg.deps.has('yargs') || topics.includes('cli') || (files.has('cmd') && !hasWebUi);
  const isBackend = (has('fastapi') || has('express') || has('fastify') || has('hono') || has('axum') || has('gin') || has('laravel/framework')) && !hasWebUi;
  const isLanding = pkg.deps.has('astro') || (hasWebUi && /\b(landing|portfolio|marketing)\b/.test(description.toLowerCase()));
  const isSaas = hasWebUi && (has('supabase') || has('prisma') || has('stripe') || has('clerk') || has('next-auth') || has('drizzle-orm'));
  const detectedType: ProjectType = isMobile ? 'Mobile App' : isDesktop ? 'Desktop / Local Tool' : isExtBot ? 'Browser Extension / Bot'
    : isCli ? 'CLI / Script' : isBackend ? 'API / Backend' : isLanding ? 'Landing Page' : isSaas ? 'Web SaaS' : 'Web App';

  const rootDirs = treeEntries.filter((e) => e.type === 'dir' && !e.name.startsWith('.')).map((e) => e.name);
  const subDirs = subEntries.filter((e) => e.type === 'dir' && !e.name.startsWith('.')).map((e) => (e.name.includes('/') ? e.name : `src/${e.name}`));
  const entities = [...new Set([...subDirs, ...rootDirs, ...topics].map(toEntityName).filter((v): v is string => Boolean(v)))].slice(0, 6);
  return { rootDirectories: [...new Set([...rootDirs, ...subDirs])].slice(0, 16), detectedStack, detectedType, testRunner, packageManager, detectedEntities: entities.length > 0 ? entities : ['User', 'Workspace', 'AuditLog'] };
}

export function buildAuditResult(params: BuildAuditParams): GitHubAuditResult {
  const { repoData, treeEntries, subEntries = [], manifestName, manifestContent } = params;
  const repoName = asString(repoData.name, 'repository');
  const description = asString(repoData.description, `Audited repository architecture for ${repoName}.`);
  const primaryLanguage = asString(repoData.language, 'TypeScript');
  const topics = Array.isArray(repoData.topics) ? repoData.topics.filter((t): t is string => typeof t === 'string') : [];
  const analyzed = analyzeManifestAndTree({ repoName, description, primaryLanguage, treeEntries, subEntries, manifestName, manifestContent, topics });
  return {
    repoName, fullName: asString(repoData.full_name, repoName), description, url: asString(repoData.html_url),
    defaultBranch: asString(repoData.default_branch, 'main'), stars: typeof repoData.stargazers_count === 'number' ? repoData.stargazers_count : 0,
    primaryLanguage, rootDirectories: analyzed.rootDirectories, detectedStack: analyzed.detectedStack, detectedArchetype: analyzed.detectedType,
    detectedEntities: analyzed.detectedEntities, testRunner: analyzed.testRunner, packageManager: analyzed.packageManager, manifestFound: manifestName || 'None detected',
  };
}

export function auditResultToSpec(audit: GitHubAuditResult, current: ProjectSpec): ProjectSpec {
  return {
    ...current, projectName: audit.repoName || current.projectName, coreProblem: audit.description || current.coreProblem,
    archetype: audit.detectedArchetype, techStack: audit.detectedStack.length > 0 ? audit.detectedStack : current.techStack,
    entities: audit.detectedEntities.length > 0 ? audit.detectedEntities : current.entities,
    directoryHints: audit.rootDirectories.length > 0 ? audit.rootDirectories : current.directoryHints,
    repoSource: { fullName: audit.fullName, url: audit.url, defaultBranch: audit.defaultBranch, testRunner: audit.testRunner, packageManager: audit.packageManager, stars: audit.stars, manifestFound: audit.manifestFound },
  };
}

export function localScanToSpec(scan: LocalScanResult, current: ProjectSpec): ProjectSpec {
  const fallback = `Local ${scan.detectedType} project in ${scan.folderName} (${scan.detectedStack.slice(0, 4).join(', ')}).`;
  return {
    ...current, projectName: scan.folderName || current.projectName, coreProblem: current.coreProblem.trim() ? current.coreProblem : fallback,
    archetype: scan.detectedType, techStack: scan.detectedStack.length > 0 ? scan.detectedStack : current.techStack,
    entities: scan.detectedEntities.length > 0 ? scan.detectedEntities : current.entities,
    directoryHints: scan.rootDirectories.length > 0 ? scan.rootDirectories : current.directoryHints, repoSource: undefined,
  };
}
