import type {
  ArchitectureRuleId,
  GuardrailId,
  PresetTemplate,
  ProjectSpec,
} from '@/types/spec';

export const STACK_OPTIONS: string[] = [
  'Next.js',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Python / FastAPI',
  'PostgreSQL / Prisma',
  'Node.js',
  'Docker',
  'Rust',
  'Go',
  'Vitest / Jest',
  'Supabase',
];

export const ARCH_RULE_OPTIONS: {
  id: ArchitectureRuleId;
  label: string;
  detail: string;
}[] = [
  { id: 'modular-150', label: 'Modular Files (<150 LOC)', detail: 'Split components and services under 150 lines per file.' },
  { id: 'strict-types', label: 'Strict Type Contracts', detail: 'Enforce strict compiler checks with explicit I/O interfaces.' },
  { id: 'test-first', label: 'Verification & Test-First', detail: 'Pair core domain modules with deterministic unit test assertions.' },
  { id: 'no-ui-bloat', label: 'Zero UI Bloat', detail: 'Use fixed design tokens and avoid decorative gradients or animation noise.' },
  { id: 'explicit-errors', label: 'Explicit Error Taxonomy', detail: 'Return typed error codes and actionable messages instead of silent catches.' },
  { id: 'immutable-state', label: 'Immutable State Flow', detail: 'Keep pure transformations deterministic without hidden in-place mutations.' },
];

export const GUARDRAIL_OPTIONS: {
  id: GuardrailId;
  label: string;
  detail: string;
}[] = [
  { id: 'ban-placeholders', label: 'Ban Placeholders & Stubs', detail: 'Forbid unimplemented stub markers, dummy filler copy, or mock shortcuts.' },
  { id: 'enforce-error-boundaries', label: 'Enforce Error Boundaries', detail: 'Handle network, validation, and runtime failures with explicit UI or API fallbacks.' },
  { id: 'lock-dep-versions', label: 'Lock Dependency Scope', detail: 'Do not install unapproved packages or rewrite lockfiles without justification.' },
  { id: 'explicit-folder-tree', label: 'Strict Folder Boundaries', detail: 'Keep domain logic, schemas, and presentation isolated in defined directories.' },
  { id: 'no-any-casts', label: 'Zero Unchecked `any`', detail: 'Prohibit unchecked type casts and compiler ignore suppressions across the codebase.' },
  { id: 'deterministic-fallbacks', label: 'Deterministic Fallbacks', detail: 'Ensure offline or external-API failures degrade gracefully with predictable output.' },
];

export const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    id: 'saas-mvp',
    label: 'SaaS MVP',
    badge: 'Web SaaS',
    description: 'B2B invoice reconciliation workspace with strict ledger matching and audit trail.',
    spec: {
      projectName: 'LedgerFlow',
      coreProblem:
        'B2B finance teams reconcile CSV bank statements against issued invoices with deterministic tolerance rules, duplicate detection, and exportable month-end audit logs under 200ms per 5,000-row batch.',
      archetype: 'Web SaaS',
      techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL / Prisma', 'Vitest / Jest'],
      aesthetic: 'Linear-like Precision',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'no-ui-bloat', 'explicit-errors'],
      guardrails: ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'no-any-casts'],
      entities: ['Workspace', 'Invoice', 'BankTransaction', 'ReconciliationMatch', 'AuditEntry'],
      directoryHints: ['src/app', 'src/components', 'src/lib/reconciler', 'src/types', 'prisma'],
    },
  },
  {
    id: 'security-cli',
    label: 'Security CLI',
    badge: 'CLI / DevTool',
    description: 'Static AST secret scanner and lockfile CVE auditor outputting SARIF 2.1 reports.',
    spec: {
      projectName: 'VaultScan',
      coreProblem:
        'Repository maintainers audit source trees and dependency lockfiles in CI pipelines using entropy heuristics, AST token matching, and SARIF 2.1 exit codes without external telemetry calls.',
      archetype: 'CLI / DevTool',
      techStack: ['Rust', 'TypeScript', 'Docker', 'Vitest / Jest'],
      aesthetic: 'Brutalist Utility',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'explicit-errors', 'immutable-state'],
      guardrails: ['ban-placeholders', 'lock-dep-versions', 'explicit-folder-tree', 'no-any-casts', 'deterministic-fallbacks'],
      entities: ['ScanTarget', 'SecretFinding', 'LockfileAdvisory', 'PolicyRule', 'SarifReport'],
      directoryHints: ['src/cli', 'src/scanner', 'src/rules', 'src/reporters', 'tests'],
    },
  },
  {
    id: 'fastapi-service',
    label: 'FastAPI Service',
    badge: 'API / Backend',
    description: 'Idempotent webhook ingestion service with HMAC verification and dead-letter replay.',
    spec: {
      projectName: 'PulseQueue',
      coreProblem:
        'Payment platforms ingest third-party webhooks with HMAC-SHA256 signature verification, 24-hour idempotency keys, exponential backoff retries, and manual dead-letter queue replay endpoints.',
      archetype: 'API / Backend',
      techStack: ['Python / FastAPI', 'PostgreSQL / Prisma', 'Docker'],
      aesthetic: 'Clean Docs',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'explicit-errors', 'immutable-state'],
      guardrails: ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'deterministic-fallbacks'],
      entities: ['WebhookEndpoint', 'DeliveryEvent', 'IdempotencyKey', 'RetryAttempt', 'DeadLetterRecord'],
      directoryHints: ['app/api', 'app/services', 'app/models', 'app/workers', 'tests'],
    },
  },
  {
    id: 'slop-demo',
    label: 'Slop Demo',
    badge: 'Linter Demo',
    description: 'Intentionally vague buzzword prompt to test SaringSlop warnings and 1-click fixes.',
    spec: {
      projectName: 'NovaApp',
      coreProblem:
        'Build a modern, clean, fast, user-friendly app with a nice UI and seamless AI-powered workflow.',
      archetype: 'Web SaaS',
      techStack: ['Next.js', 'Tailwind CSS'],
      aesthetic: 'Minimalist Dark',
      architectureRules: ['strict-types'],
      guardrails: ['ban-placeholders'],
      entities: ['User'],
      directoryHints: [],
    },
  },
];

export const DEFAULT_SPEC: ProjectSpec = PRESET_TEMPLATES[0].spec;
