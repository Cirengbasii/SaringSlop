import type { ProjectSpec, ProjectType } from '@/types/spec';

const DEFAULT_DIRS: Record<ProjectType, string> = {
  'Web App': 'src/app, src/components, src/lib, src/types',
  'Web SaaS': 'src/app, src/components, src/lib, src/types',
  'Landing Page': 'src/app, src/components, src/content, src/styles',
  'Mobile App': 'src/screens, src/components, src/services, src/types',
  'Desktop / Local Tool': 'src/app, src/components, src/lib, data',
  'API / Backend': 'app/api, app/services, app/models, tests',
  'CLI / Script': 'src/cli, src/core, src/types, tests',
  'Browser Extension / Bot': 'src/background, src/handlers, src/ui, src/types',
};

const VISUAL_TYPES: ProjectType[] = ['Web App', 'Web SaaS', 'Landing Page', 'Mobile App', 'Desktop / Local Tool'];

function buildPhase3Scope(spec: ProjectSpec, entityList: string): string {
  if (VISUAL_TYPES.includes(spec.archetype)) {
    return `Build the ${spec.archetype} views following the **${spec.aesthetic}** visual spec (no decorative gradients, strict 1px borders, WCAG AA contrast). Wire empty, loading, validation, and error boundary states for ${entityList}.`;
  }
  if (spec.archetype === 'CLI / Script') {
    return `Build the CLI command parser, deterministic exit codes, and structured stdout/stderr reporters for ${entityList}.`;
  }
  if (spec.archetype === 'Browser Extension / Bot') {
    return `Build the event/webhook listeners, command handlers, manifest/rate-limit guards, and typed message boundaries for ${entityList}.`;
  }
  return `Build the HTTP routes, request/response validators, and typed error middleware for ${entityList}.`;
}

export function buildPromptsMd(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.length > 0 ? spec.entities : ['PrimaryRecord', 'AuditEntry'];
  const entityList = entities.map((e) => `\`${e}\``).join(', ');
  const isVisual = VISUAL_TYPES.includes(spec.archetype);
  const dirs = spec.directoryHints.length > 0 ? spec.directoryHints.join(', ') : DEFAULT_DIRS[spec.archetype];
  const phase3Scope = buildPhase3Scope(spec, entityList);

  return `# PROMPTS.md — Phased Execution Playbook for ${name}

> Copy-paste one phase at a time into Claude Code, Cursor, Windsurf, Copilot, or Gemini CLI. Do not advance until the current phase passes typecheck and build.

---

## Phase 1: Scaffold & Domain Schema
\`\`\`text
Read AGENTS.md first. We are starting Phase 1 for ${name} (${spec.archetype}).
Pinned stack: ${stack}.
Target directories: ${dirs}.

Tasks:
1. Create the canonical domain types and validation schemas for: ${entityList}.
2. Establish the directory skeleton matching AGENTS.md without adding unapproved packages.
3. Keep every file under 150 lines with zero \`any\` casts and zero placeholder stubs.

Done criteria: Typecheck passes with zero errors and all entity contracts are exported from one source of truth.
\`\`\`

---

## Phase 2: Core Engine & Validation
\`\`\`text
Read AGENTS.md and Phase 1 types. We are executing Phase 2 for ${name}.
Core problem contract: ${spec.coreProblem.trim() || 'Implement deterministic core logic with explicit errors.'}

Tasks:
1. Implement pure, deterministic business logic modules operating strictly on ${entityList}.
2. Add explicit typed error handling and deterministic fallbacks for invalid inputs or offline failures.
3. Write focused unit tests covering happy paths, boundary inputs, and failure modes.

Done criteria: Unit tests pass deterministically and all core modules remain under 150 lines.
\`\`\`

---

## Phase 3: ${isVisual ? 'UI Surface & Error States' : 'Runtime Surface & Error States'}
\`\`\`text
Read AGENTS.md and reuse the Phase 2 core engine without duplicating business logic.

Tasks:
1. ${phase3Scope}
2. Ensure every user action has deterministic feedback (success, validation error, or retryable failure).
3. Keep components/handlers thin (<150 lines) and strictly bound to exported Phase 1 types.

Done criteria: Full end-to-end flow works locally with zero runtime console errors or unhandled rejections.
\`\`\`

---

## Phase 4: Anti-Slop Audit & Production Build Verification
\`\`\`text
Perform a strict pre-release audit of ${name} against AGENTS.md, CLAUDE.md, and TASKLIST.md.

Checklist:
1. Search for forbidden patterns: unimplemented stub comments, dummy filler copy, debug console.log leftovers, unchecked type casts, or compiler ignore suppressions.
2. Verify every modified source file respects modular boundaries (<150 lines where practical) and pinned dependencies (${stack}).
3. Run the full typecheck, test suite, and production build commands from AGENTS.md.

Output: A concise audit report listing files verified, issues fixed, and exact command exit results.
\`\`\`
`;
}
