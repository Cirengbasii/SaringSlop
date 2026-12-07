import type { AppArchetype, GitHubAuditResult, ProjectSpec } from '@/types/spec';

interface TreeEntry { name: string; type: string; }
interface BuildAuditParams {
  repoData: Record<string, unknown>;
  treeEntries: TreeEntry[];
  subEntries?: TreeEntry[];
  manifestName: string;
  manifestContent: string;
}

const SEGMENT_RE = /^[A-Za-z0-9_.-]+$/;
const IGNORED = new Set([
  'src', 'app', 'lib', 'utils', 'util', 'components', 'hooks', 'types', 'styles', 'public',
  'tests', 'test', 'docs', 'scripts', 'config', 'api', 'pages', 'assets', 'dist', 'build',
  'bin', 'cmd', 'pkg', 'internal', 'common', 'shared', 'core', 'node_modules', 'vendor',
  'examples', 'fixtures', 'mocks', 'e2e', 'static', 'typescript', 'javascript', 'react',
  'nextjs', 'next', 'tailwindcss', 'tailwind', 'python', 'fastapi', 'rust', 'go', 'golang',
  'nodejs', 'node', 'docker', 'cli', 'web', 'saas', 'opensource', 'open-source', 'ai', 'llm',
]);

export function parseGitHubRepoInput(raw: string): { owner: string; repo: string } | null {
  const cleaned = raw.trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^(www\.)?github\.com\//i, '')
    .replace(/^\/+|\/+$/g, '').split(/[?#]/)[0];
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const [owner, rawRepo] = parts;
  const repo = rawRepo.replace(/\.git$/i, '');
  if (!SEGMENT_RE.test(owner) || !SEGMENT_RE.test(repo)) return null;
  if (owner.includes('..') || repo.includes('..') || owner === '.' || repo === '.') return null;
  return { owner, repo };
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function parsePackageJson(content: string): { deps: Set<string>; scripts: string; hasBin: boolean } {
  const deps = new Set<string>();
  try {
    const parsed: unknown = JSON.parse(content);
    if (!parsed || typeof parsed !== 'object') return { deps, scripts: '', hasBin: false };
    const obj = parsed as Record<string, unknown>;
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const section = obj[field];
      if (section && typeof section === 'object') {
        Object.keys(section as Record<string, unknown>).forEach((k) => deps.add(k.toLowerCase()));
      }
    }
    const scripts = obj.scripts && typeof obj.scripts === 'object' ? JSON.stringify(obj.scripts).toLowerCase() : '';
    return { deps, scripts, hasBin: Boolean(obj.bin) };
  } catch { return { deps, scripts: '', hasBin: false }; }
}

function toEntityName(raw: string): string | null {
  const clean = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (clean.length < 3 || IGNORED.has(clean)) return null;
  const singular = clean.endsWith('ies') ? `${clean.slice(0, -3)}y`
    : clean.endsWith('s') && !clean.endsWith('ss') && !clean.endsWith('us') ? clean.slice(0, -1) : clean;
  const pascal = singular.split(/[-_]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join('');
  return pascal.length >= 3 ? pascal : null;
}

export function buildAuditResult(params: BuildAuditParams): GitHubAuditResult {
  const { repoData, treeEntries, subEntries = [], manifestName, manifestContent } = params;
  const files = new Set(treeEntries.map((e) => e.name.toLowerCase()));
  const text = manifestContent.toLowerCase();
  const pkg = manifestName === 'package.json' ? parsePackageJson(manifestContent) : { deps: new Set<string>(), scripts: '', hasBin: false };
  const has = (token: string): boolean => pkg.deps.has(token) || text.includes(token);
  const lang = asString(repoData.language, 'TypeScript');
  const topics = Array.isArray(repoData.topics) ? repoData.topics.filter((t): t is string => typeof t === 'string') : [];

  const stackRules: Array<[string, boolean]> = [
    ['Next.js', pkg.deps.has('next') || [...files].some((f) => f.startsWith('next.config.'))],
    ['React', pkg.deps.has('react') || pkg.deps.has('next')],
    ['TypeScript', pkg.deps.has('typescript') || files.has('tsconfig.json') || lang === 'TypeScript'],
    ['Tailwind CSS', pkg.deps.has('tailwindcss') || [...files].some((f) => f.startsWith('tailwind.config.'))],
    ['Python / FastAPI', manifestName === 'pyproject.toml' || manifestName === 'requirements.txt' || has('fastapi') || lang === 'Python'],
    ['PostgreSQL / Prisma', has('prisma') || has('postgres') || has('psycopg') || pkg.deps.has('pg') || pkg.deps.has('drizzle-orm')],
    ['Node.js', manifestName === 'package.json' || has('express') || has('fastify') || has('hono')],
    ['Docker', files.has('dockerfile') || files.has('docker-compose.yml') || files.has('docker-compose.yaml')],
    ['Rust', manifestName === 'Cargo.toml' || lang === 'Rust'],
    ['Go', manifestName === 'go.mod' || lang === 'Go'],
    ['Vitest / Jest', pkg.deps.has('vitest') || pkg.deps.has('jest')],
    ['Supabase', has('supabase') || files.has('supabase')],
  ];
  const detectedStack = stackRules.filter(([, ok]) => ok).map(([label]) => label);
  if (detectedStack.length === 0) detectedStack.push(lang);

  const testRunner = pkg.deps.has('vitest') || pkg.scripts.includes('vitest') ? 'Vitest'
    : pkg.deps.has('jest') || pkg.scripts.includes('jest') ? 'Jest'
      : pkg.deps.has('@playwright/test') || pkg.deps.has('playwright') ? 'Playwright'
        : text.includes('pytest') || files.has('pytest.ini') ? 'Pytest'
          : manifestName === 'Cargo.toml' ? 'Cargo Test'
            : manifestName === 'go.mod' ? 'Go Test' : 'Not detected';

  const packageManager = files.has('pnpm-lock.yaml') ? 'pnpm' : files.has('yarn.lock') ? 'yarn'
    : files.has('bun.lockb') || files.has('bun.lock') ? 'bun' : files.has('uv.lock') ? 'uv'
      : manifestName === 'Cargo.toml' || lang === 'Rust' ? 'cargo'
        : manifestName === 'go.mod' || lang === 'Go' ? 'go'
          : manifestName === 'pyproject.toml' || manifestName === 'requirements.txt' || lang === 'Python' ? 'pip' : 'npm';

  const isMobile = pkg.deps.has('react-native') || pkg.deps.has('expo') || (files.has('ios') && files.has('android'));
  const isCli = pkg.hasBin || pkg.deps.has('commander') || pkg.deps.has('yargs') || topics.includes('cli') || (files.has('cmd') && !detectedStack.includes('React'));
  const isBackend = (has('fastapi') || has('express') || has('fastify') || has('hono') || has('axum') || has('gin')) && !detectedStack.includes('React');
  const detectedArchetype: AppArchetype = isMobile ? 'Mobile App' : isCli ? 'CLI / DevTool' : isBackend ? 'API / Backend' : 'Web SaaS';

  const rootDirs = treeEntries.filter((e) => e.type === 'dir' && !e.name.startsWith('.')).map((e) => e.name);
  const srcDirs = subEntries.filter((e) => e.type === 'dir' && !e.name.startsWith('.')).map((e) => `src/${e.name}`);
  const rootDirectories = [...new Set([...rootDirs, ...srcDirs])].slice(0, 16);

  const entities = [...new Set([...subEntries.filter((e) => e.type === 'dir').map((e) => e.name), ...rootDirs, ...topics]
    .map(toEntityName).filter((v): v is string => Boolean(v)))].slice(0, 6);
  const repoName = asString(repoData.name, 'repository');

  return {
    repoName, fullName: asString(repoData.full_name, repoName),
    description: asString(repoData.description, `Audited repository architecture for ${repoName}.`),
    url: asString(repoData.html_url), defaultBranch: asString(repoData.default_branch, 'main'),
    stars: typeof repoData.stargazers_count === 'number' ? repoData.stargazers_count : 0,
    primaryLanguage: lang, rootDirectories, detectedStack, detectedArchetype,
    detectedEntities: entities.length > 0 ? entities : ['User', 'Workspace', 'AuditLog'],
    testRunner, packageManager, manifestFound: manifestName || 'None detected',
  };
}

export function auditResultToSpec(audit: GitHubAuditResult, current: ProjectSpec): ProjectSpec {
  return {
    ...current,
    projectName: audit.repoName || current.projectName,
    coreProblem: audit.description || current.coreProblem,
    archetype: audit.detectedArchetype,
    techStack: audit.detectedStack.length > 0 ? audit.detectedStack : current.techStack,
    entities: audit.detectedEntities.length > 0 ? audit.detectedEntities : current.entities,
    directoryHints: audit.rootDirectories.length > 0 ? audit.rootDirectories : current.directoryHints,
    repoSource: {
      fullName: audit.fullName, url: audit.url, defaultBranch: audit.defaultBranch,
      testRunner: audit.testRunner, packageManager: audit.packageManager,
      stars: audit.stars, manifestFound: audit.manifestFound,
    },
  };
}
