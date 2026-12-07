export type Locale = 'id' | 'en';
export type InputMode = 'wizard' | 'github' | 'local';
export type WorkspaceView = 'builder' | 'polisher' | 'local' | 'auditor' | 'linter' | 'kit' | 'faq';

export type ProjectType =
  | 'Web App'
  | 'Web SaaS'
  | 'Landing Page'
  | 'Mobile App'
  | 'Desktop / Local Tool'
  | 'API / Backend'
  | 'CLI / Script'
  | 'Browser Extension / Bot';

export type AppArchetype = ProjectType;
export type AestheticPreset = 'Minimalist Dark' | 'Linear-like Precision' | 'Brutalist Utility' | 'Clean Docs';
export type ArchitectureRuleId = 'modular-150' | 'strict-types' | 'test-first' | 'no-ui-bloat' | 'explicit-errors' | 'immutable-state';
export type GuardrailId = 'ban-placeholders' | 'enforce-error-boundaries' | 'lock-dep-versions' | 'explicit-folder-tree' | 'no-any-casts' | 'deterministic-fallbacks';

export type CompiledFileKey =
  | 'AGENTS.md'
  | 'CLAUDE.md'
  | 'GEMINI.md'
  | '.cursor/rules/architecture.mdc'
  | '.windsurfrules'
  | '.github/copilot-instructions.md'
  | 'PROMPTS.md'
  | 'TASKLIST.md';

export type CompiledKit = Record<CompiledFileKey, string>;

export interface RepoSourceMeta {
  fullName: string;
  url: string;
  defaultBranch: string;
  testRunner: string;
  packageManager: string;
  stars: number;
  manifestFound: string;
}

export interface ProjectSpec {
  projectName: string;
  coreProblem: string;
  archetype: ProjectType;
  techStack: string[];
  aesthetic: AestheticPreset;
  architectureRules: ArchitectureRuleId[];
  guardrails: GuardrailId[];
  entities: string[];
  directoryHints: string[];
  repoSource?: RepoSourceMeta;
}

export type LintCategory = 'specificity' | 'guardrails' | 'ui-precision';

export interface LintWarning {
  id: string;
  term: string;
  category: LintCategory;
  message: string;
  suggestion: string;
  autoReplace?: { target: string; replacement: string };
}

export interface LintReport {
  overallScore: number;
  specificityScore: number;
  guardrailScore: number;
  uiPrecisionScore: number;
  warnings: LintWarning[];
}

export type TokenStatus = 'optimal' | 'moderate' | 'bloated';

export interface TokenEstimate {
  tokens: number;
  words: number;
  chars: number;
  status: TokenStatus;
  label: string;
}

export type AIProvider = '9router' | 'ollama' | 'gemini' | 'openrouter' | 'openai' | 'anthropic' | 'custom';

export interface BYOKSettings {
  provider: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface SavedDraft {
  id: string;
  name: string;
  updatedAt: string;
  spec: ProjectSpec;
}

export interface PresetTemplate {
  id: string;
  label: string;
  labelId: string;
  badge: string;
  description: string;
  descriptionId: string;
  spec: ProjectSpec;
}

export interface GitHubAuditResult {
  repoName: string;
  fullName: string;
  description: string;
  url: string;
  defaultBranch: string;
  stars: number;
  primaryLanguage: string;
  rootDirectories: string[];
  detectedStack: string[];
  detectedArchetype: ProjectType;
  detectedEntities: string[];
  testRunner: string;
  packageManager: string;
  manifestFound: string;
}

export interface LocalScanResult {
  folderPath: string;
  folderName: string;
  rootDirectories: string[];
  existingRuleFiles: string[];
  detectedStack: string[];
  detectedType: ProjectType;
  detectedEntities: string[];
  packageManager: string;
  testRunner: string;
  manifestFound: string;
}
