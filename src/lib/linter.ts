import type {
  ArchitectureRuleId,
  GuardrailId,
  LintCategory,
  LintReport,
  LintWarning,
  ProjectSpec,
} from '@/types/spec';

interface BuzzwordRule {
  id: string;
  pattern: RegExp;
  category: LintCategory;
  message: string;
  replacement: string;
}

const BUZZWORD_RULES: BuzzwordRule[] = [
  { id: 'bw-nice-ui', pattern: /\bnice ui\b/i, category: 'ui-precision', message: 'Subjective visual phrasing invites generic template output.', replacement: 'token-disciplined layout with 1px zinc borders' },
  { id: 'bw-user-friendly', pattern: /\buser-friendly\b/i, category: 'ui-precision', message: 'Vague usability claim lacks measurable interaction criteria.', replacement: 'keyboard-accessible (WCAG AA contrast >= 4.5:1)' },
  { id: 'bw-cutting-edge', pattern: /\bcutting-edge\b/i, category: 'specificity', message: 'Marketing hype adds noise without constraining runtime versions.', replacement: 'pinned LTS runtime' },
  { id: 'bw-next-gen', pattern: /\bnext-gen\b/i, category: 'specificity', message: 'Ambiguous label without concrete architectural capabilities.', replacement: 'strictly typed v2 architecture' },
  { id: 'bw-ai-powered', pattern: /\bai-powered\b/i, category: 'specificity', message: 'Unspecified AI label risks hallucinated model calls or unbounded scope.', replacement: 'deterministic schema-validated inference' },
  { id: 'bw-modern', pattern: /\bmodern\b/i, category: 'ui-precision', message: 'Agents interpret "modern" as bloated gradients and excess animations.', replacement: 'modular, high-contrast' },
  { id: 'bw-clean', pattern: /\bclean\b/i, category: 'ui-precision', message: 'Undefined aesthetic adjective does not specify spacing or hierarchy.', replacement: '8px-grid structured' },
  { id: 'bw-fast', pattern: /\bfast\b/i, category: 'specificity', message: 'Unbounded latency claim gives no performance budget.', replacement: 'sub-200ms p95 latency' },
  { id: 'bw-beautiful', pattern: /\bbeautiful\b/i, category: 'ui-precision', message: 'Subjective visual praise causes inconsistent styling.', replacement: 'visually restrained with fixed typography scale' },
  { id: 'bw-sleek', pattern: /\bsleek\b/i, category: 'ui-precision', message: 'Vague styling buzzword without layout rules.', replacement: 'compact, low-noise' },
  { id: 'bw-seamless', pattern: /\bseamless\b/i, category: 'specificity', message: 'Hides edge cases like retries, auth state, and network errors.', replacement: 'deterministic with explicit error recovery' },
  { id: 'bw-intuitive', pattern: /\bintuitive\b/i, category: 'ui-precision', message: 'Lacks concrete navigation or affordance requirements.', replacement: 'single-screen with explicit step labels' },
  { id: 'bw-scalable', pattern: /\bscalable\b/i, category: 'specificity', message: 'Triggers premature microservices or over-engineered abstractions.', replacement: 'stateless horizontally replicable' },
  { id: 'bw-robust', pattern: /\brobust\b/i, category: 'guardrails', message: 'Does not specify how validation or failure states are enforced.', replacement: 'schema-validated with typed error boundaries' },
  { id: 'bw-smart', pattern: /\bsmart\b/i, category: 'specificity', message: 'Ambiguous automation term without explicit rules.', replacement: 'rule-driven' },
  { id: 'bw-simple', pattern: /\bsimple\b/i, category: 'specificity', message: 'Can cause agents to omit validation or error handling.', replacement: 'focused single-purpose' },
  { id: 'bw-easy', pattern: /\beasy\b/i, category: 'ui-precision', message: 'Subjective UX adjective without interaction targets.', replacement: 'two-click' },
  { id: 'bw-stunning', pattern: /\bstunning\b/i, category: 'ui-precision', message: 'Encourages decorative UI slop over functional clarity.', replacement: 'editorial high-signal' },
];

const clamp = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function lintSpec(spec: ProjectSpec): LintReport {
  const warnings: LintWarning[] = [];
  const combined = `${spec.projectName} ${spec.coreProblem}`;
  const penalty: Record<LintCategory, number> = { specificity: 0, guardrails: 0, 'ui-precision': 0 };

  for (const rule of BUZZWORD_RULES) {
    const match = combined.match(rule.pattern);
    if (!match) continue;
    warnings.push({
      id: rule.id,
      term: match[0],
      category: rule.category,
      message: rule.message,
      suggestion: `Replace "${match[0]}" with "${rule.replacement}".`,
      autoReplace: { target: match[0], replacement: rule.replacement },
    });
    penalty[rule.category] += rule.category === 'specificity' ? 10 : 12;
  }

  const addGap = (id: string, term: string, category: LintCategory, cost: number, message: string, suggestion: string) => {
    penalty[category] += cost;
    warnings.push({ id, term, category, message, suggestion });
  };

  if (spec.coreProblem.trim().length < 35) {
    addGap('short-problem', 'Core Problem (<35 chars)', 'specificity', 25,
      'Problem statement is too brief to bound inputs, outputs, and acceptance criteria.',
      'State the target user, deterministic input/output contract, and measurable constraint.');
  }
  if (spec.techStack.length === 0) {
    addGap('missing-stack', 'Empty Tech Stack', 'specificity', 25,
      'No pinned tech stack lets agents hallucinate conflicting libraries.',
      'Select at least 2 core runtime and framework technologies.');
  }
  if (spec.entities.length < 2) {
    addGap('missing-entities', `Domain Entities (${spec.entities.length}/2 min)`, 'specificity', 15,
      'Fewer than 2 named entities leads to invented schema fields across files.',
      'Define at least 2-4 core domain models (e.g. Workspace, Task, AuditLog).');
  }
  if (spec.guardrails.length < 3) {
    addGap('missing-guardrails', `Guardrails (${spec.guardrails.length}/3 min)`, 'guardrails', (3 - spec.guardrails.length) * 20,
      'Insufficient anti-slop guardrails leave placeholders and unchecked casts unblocked.',
      'Enable at least 3 guardrails including placeholder bans and strict typing.');
  }
  if (spec.architectureRules.length < 2) {
    addGap('missing-arch-rules', `Architecture Rules (${spec.architectureRules.length}/2 min)`, 'ui-precision', (2 - spec.architectureRules.length) * 20,
      'Too few architecture rules allow monolithic files and inconsistent UI structure.',
      'Enable modular file limits (<150 LOC) and strict type contracts.');
  }

  const specificityScore = clamp(100 - penalty.specificity);
  const guardrailScore = clamp(100 - penalty.guardrails);
  const uiPrecisionScore = clamp(100 - penalty['ui-precision']);
  const overallScore = Math.round(specificityScore * 0.45 + guardrailScore * 0.3 + uiPrecisionScore * 0.25);
  return { overallScore, specificityScore, guardrailScore, uiPrecisionScore, warnings };
}

export function applyWarningFix(spec: ProjectSpec, warning: LintWarning): ProjectSpec {
  if (warning.autoReplace) {
    const regex = new RegExp(`\\b${escapeRegExp(warning.autoReplace.target)}\\b`, 'i');
    const nextProblem = spec.coreProblem.replace(regex, warning.autoReplace.replacement);
    const nextName = nextProblem === spec.coreProblem
      ? spec.projectName.replace(regex, warning.autoReplace.replacement)
      : spec.projectName;
    return { ...spec, projectName: nextName, coreProblem: nextProblem };
  }
  if (warning.id === 'short-problem') {
    const suffix = 'Validates structured inputs with strict schemas, enforces typed error states, and completes core operations within sub-200ms p95 latency.';
    const base = spec.coreProblem.trim();
    return { ...spec, coreProblem: base ? `${base.replace(/\.?$/, '.')} ${suffix}` : suffix };
  }
  if (warning.id === 'missing-stack') {
    const byArchetype: Record<ProjectSpec['archetype'], string[]> = {
      'Web SaaS': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
      'CLI / DevTool': ['TypeScript', 'Node.js', 'Vitest / Jest'],
      'API / Backend': ['Python / FastAPI', 'PostgreSQL / Prisma', 'Docker'],
      'Mobile App': ['React', 'TypeScript', 'Supabase'],
    };
    return { ...spec, techStack: byArchetype[spec.archetype] };
  }
  if (warning.id === 'missing-entities') {
    return { ...spec, entities: Array.from(new Set([...spec.entities, 'Workspace', 'RecordItem', 'AuditLog'])).slice(0, 4) };
  }
  if (warning.id === 'missing-guardrails') {
    const core: GuardrailId[] = ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'no-any-casts'];
    return { ...spec, guardrails: Array.from(new Set([...spec.guardrails, ...core])) };
  }
  if (warning.id === 'missing-arch-rules') {
    const core: ArchitectureRuleId[] = ['modular-150', 'strict-types', 'explicit-errors'];
    return { ...spec, architectureRules: Array.from(new Set([...spec.architectureRules, ...core])) };
  }
  return spec;
}
