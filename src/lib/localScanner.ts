import { access, open, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { analyzeManifestAndTree } from '@/lib/githubParser';
import type { LocalScanResult } from '@/types/spec';

const IGNORED_ENTRIES = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'venv', '__pycache__']);
const AI_RULE_CANDIDATES = [
  'AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.cursor/rules/architecture.mdc',
  '.cursorrules', '.windsurfrules', '.github/copilot-instructions.md', 'PROMPTS.md', 'TASKLIST.md',
] as const;
const MANIFEST_PRIORITY = ['package.json', 'pyproject.toml', 'requirements.txt', 'Cargo.toml', 'go.mod', 'composer.json'] as const;
const MAX_MANIFEST_BYTES = 65536;

export function isLoopbackHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const raw = hostHeader.trim().toLowerCase();
  if (raw.startsWith('[::1]')) return raw === '[::1]' || raw.startsWith('[::1]:');
  const hostname = raw.split(':')[0];
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

function getHomeDirectory(): string {
  return process.env['USERPROFILE'] || process.env['HOME'] || process.cwd();
}

export function resolveLocalPath(rawPath: string): string {
  const cleaned = rawPath.trim().replace(/^["']+|["']+$/g, '').trim();
  if (!cleaned) throw new Error('Folder path is required.');
  if (cleaned === '~') return getHomeDirectory();
  if (cleaned.startsWith('~/') || cleaned.startsWith('~\\')) {
    return path.resolve(getHomeDirectory(), cleaned.slice(2));
  }
  return path.resolve(process.cwd(), cleaned);
}

async function readUpTo64KB(filePath: string): Promise<string> {
  const handle = await open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(MAX_MANIFEST_BYTES);
    const { bytesRead } = await handle.read(buffer, 0, MAX_MANIFEST_BYTES, 0);
    return buffer.subarray(0, bytesRead).toString('utf8');
  } finally {
    await handle.close();
  }
}

async function listChildDirs(baseDir: string, subdir: string): Promise<Array<{ name: string; type: string }>> {
  try {
    const entries = await readdir(path.join(baseDir, subdir), { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory() && !IGNORED_ENTRIES.has(e.name))
      .map((e) => ({ name: `${subdir}/${e.name}`, type: 'dir' }));
  } catch {
    return [];
  }
}

function inferLanguage(manifestName: string, rootFileNames: Set<string>): string {
  if (rootFileNames.has('tsconfig.json')) return 'TypeScript';
  if (manifestName === 'package.json') return 'JavaScript';
  if (manifestName === 'pyproject.toml' || manifestName === 'requirements.txt') return 'Python';
  if (manifestName === 'Cargo.toml') return 'Rust';
  if (manifestName === 'go.mod') return 'Go';
  if (manifestName === 'composer.json') return 'PHP';
  return 'TypeScript';
}

export async function scanLocalDirectory(rawPath: string): Promise<LocalScanResult> {
  const folderPath = resolveLocalPath(rawPath);
  let info;
  try {
    info = await stat(folderPath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') throw new Error(`Folder not found: ${folderPath}`);
    if (code === 'EACCES') throw new Error(`Permission denied reading folder: ${folderPath}`);
    throw new Error(`Unable to access folder: ${folderPath}`);
  }
  if (!info.isDirectory()) throw new Error(`Path is not a directory: ${folderPath}`);

  const dirents = await readdir(folderPath, { withFileTypes: true });
  const treeEntries = dirents
    .filter((entry) => !IGNORED_ENTRIES.has(entry.name))
    .map((entry) => ({ name: entry.name, type: entry.isDirectory() ? 'dir' : 'file' }));

  const dirNames = new Set(treeEntries.filter((e) => e.type === 'dir').map((e) => e.name));
  const subPromises: Array<Promise<Array<{ name: string; type: string }>>> = [];
  if (dirNames.has('src')) subPromises.push(listChildDirs(folderPath, 'src'));
  if (dirNames.has('app')) subPromises.push(listChildDirs(folderPath, 'app'));
  const subEntries = (await Promise.all(subPromises)).flat();

  const existingChecks = await Promise.all(
    AI_RULE_CANDIDATES.map((rel) => access(path.join(folderPath, rel)).then(() => rel, () => null))
  );
  const existingRuleFiles = existingChecks.filter((item): item is (typeof AI_RULE_CANDIDATES)[number] => item !== null);

  const rootFileNames = new Set(treeEntries.filter((e) => e.type === 'file').map((e) => e.name));
  const manifestName = MANIFEST_PRIORITY.find((name) => rootFileNames.has(name)) ?? '';
  const manifestContent = manifestName ? await readUpTo64KB(path.join(folderPath, manifestName)).catch(() => '') : '';

  const folderName = path.basename(folderPath) || folderPath;
  const analyzed = analyzeManifestAndTree({
    repoName: folderName, description: '', primaryLanguage: inferLanguage(manifestName, rootFileNames),
    treeEntries, subEntries, manifestName, manifestContent,
  });

  return {
    folderPath, folderName, existingRuleFiles, manifestFound: manifestName || 'None detected',
    rootDirectories: analyzed.rootDirectories, detectedStack: analyzed.detectedStack,
    detectedType: analyzed.detectedType, detectedEntities: analyzed.detectedEntities,
    packageManager: analyzed.packageManager, testRunner: analyzed.testRunner,
  };
}
