import type { AestheticPreset, ProjectSpec, ProjectType } from '@/types/spec';
import { ARCH_RULE_OPTIONS, GUARDRAIL_OPTIONS } from '@/lib/presets';

const AESTHETIC_GUIDE: Record<AestheticPreset, string> = {
  'Minimalist Dark': 'Zinc-950 canvas, 1px zinc-800 hairline borders, high-contrast zinc-100 text, single restrained accent.',
  'Linear-like Precision': 'Compact 8px spacing rhythm, sharp 6px–8px radii, crisp borders, dense data tables, zero decorative gradients.',
  'Brutalist Utility': 'Monospace labels, stark high-contrast surfaces, flat borders, explicit status badges, zero visual ornament.',
  'Clean Docs': 'Editorial hierarchy, generous line-height, semantic callouts, crisp code blocks, WCAG AA contrast (>= 4.5:1).',
};

const TREE_BY_TYPE: Record<ProjectType, string[]> = {
  'Web App': ['├── src/app/        # Pages, routes & layouts', '├── src/components/ # Focused UI primitives (<150 LOC/file)', '├── src/lib/        # Deterministic business logic & storage', '└── src/types/      # Canonical shared domain interfaces'],
  'Web SaaS': ['├── src/app/        # Tenant routes, auth & API handlers', '├── src/components/ # Modular UI panels & forms (<150 LOC)', '├── src/lib/        # Billing, domain engine & DB clients', '└── src/types/      # Strict entity & API schemas'],
  'Landing Page': ['├── src/app/        # SEO metadata, sections & entry layout', '├── src/components/ # Reusable hero, pricing & CTA blocks', '├── src/content/    # Structured copy & FAQ data', '└── src/styles/     # Design tokens & typography scale'],
  'Mobile App': ['├── src/screens/    # Navigation screens & view states', '├── src/components/ # Touch-friendly UI primitives', '├── src/services/   # Offline cache, sync & API adapters', '└── src/types/      # Shared models & form validators'],
  'Desktop / Local Tool': ['├── src/app/        # Localhost workspace UI & commands', '├── src/lib/        # Local filesystem/SQLite storage engine', '├── src/components/ # Focused keyboard-first panels', '└── data/           # Local-only user vault & backups'],
  'API / Backend': ['├── app/api/        # Route handlers & request schemas', '├── app/services/   # Pure business logic (<150 LOC/file)', '├── app/models/     # Domain entities & ORM contracts', '└── tests/          # Deterministic unit & API tests'],
  'CLI / Script': ['├── src/cli/        # Argument parsing & exit codes', '├── src/core/       # Pure domain engine & formatters', '├── src/types/      # Strict config & output contracts', '└── tests/          # Fixture & snapshot CLI tests'],
  'Browser Extension / Bot': ['├── src/background/ # Event/webhook listeners & workers', '├── src/handlers/   # Command routers & rate-limit guards', '├── src/ui/         # Popup/options panel or message templates', '└── src/types/      # Manifest & message payload contracts'],
};

function resolveCommands(spec: ProjectSpec): string[] {
  const stack = spec.techStack.join(' ').toLowerCase();
  const pm = spec.repoSource?.packageManager || 'npm';
  const runner = spec.repoSource?.testRunner;

  if (stack.includes('python') || stack.includes('fastapi')) return ['Install: `uv sync` (or `pip install -r requirements.txt`)', 'Run: `uvicorn app.main:app --reload`', `Test: \`${runner || 'pytest -q'}\``, 'Typecheck/Lint: `ruff check . && mypy app`'];
  if (stack.includes('laravel') || stack.includes('php')) return ['Install: `composer install`', 'Run: `php artisan serve`', `Test: \`${runner || 'php artisan test'}\``, 'Static Analysis: `vendor/bin/phpstan analyse`'];
  if (stack.includes('flutter')) return ['Install: `flutter pub get`', 'Run: `flutter run`', `Test: \`${runner || 'flutter test'}\``, 'Analyze: `flutter analyze`'];
  if (stack.includes('rust')) return ['Build: `cargo build`', `Test: \`${runner || 'cargo test'}\``, 'Lint: `cargo clippy -- -D warnings && cargo fmt --check`'];
  if (stack.includes('go')) return ['Build: `go build ./...`', `Test: \`${runner || 'go test ./...'}\``, 'Vet: `go vet ./...`'];
  return [`Install: \`${pm} install\``, `Dev: \`${pm} run dev\``, `Build: \`${pm} run build\``, `Typecheck: \`${pm} run typecheck\` (or \`npx tsc --noEmit\`)`, `Test: \`${runner || `${pm} test`}\``];
}

function buildDirectoryTree(spec: ProjectSpec): string {
  if (spec.directoryHints.length > 0) {
    return spec.directoryHints.map((dir) => `├── ${dir.replace(/\/+$/, '')}/`).join('\n');
  }
  const stack = spec.techStack.join(' ').toLowerCase();
  if (stack.includes('python') || stack.includes('fastapi')) return TREE_BY_TYPE['API / Backend'].join('\n');
  if (stack.includes('rust')) return TREE_BY_TYPE['CLI / Script'].join('\n');
  return TREE_BY_TYPE[spec.archetype].join('\n');
}

function resolveCursorGlobs(spec: ProjectSpec): string {
  const stack = spec.techStack.join(' ').toLowerCase();
  const globs: string[] = [];
  if (stack.includes('python') || stack.includes('fastapi')) globs.push('**/*.py');
  if (stack.includes('laravel') || stack.includes('php')) globs.push('**/*.php');
  if (stack.includes('flutter')) globs.push('**/*.dart');
  if (stack.includes('rust')) globs.push('**/*.rs');
  if (stack.includes('go')) globs.push('**/*.go');
  if (stack.includes('vue')) globs.push('**/*.vue');
  if (stack.includes('svelte')) globs.push('**/*.svelte');
  if (globs.length === 0 || stack.includes('type') || stack.includes('next') || stack.includes('react') || stack.includes('node')) {
    globs.push('**/*.ts', '**/*.tsx');
  }
  return globs.join(', ');
}

export function buildAgentsMd(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.length > 0 ? spec.techStack.join(', ') : 'Unspecified (pin stack before coding)';
  const entities = spec.entities.length > 0 ? spec.entities : ['PrimaryRecord', 'AuditEntry'];
  const rules = ARCH_RULE_OPTIONS.filter((r) => spec.architectureRules.includes(r.id));
  const guardrails = GUARDRAIL_OPTIONS.filter((g) => spec.guardrails.includes(g.id));
  const repoLine = spec.repoSource
    ? `\n- **Source Repo**: ${spec.repoSource.fullName} (\`${spec.repoSource.defaultBranch}\`, manifest: \`${spec.repoSource.manifestFound}\`)`
    : '';

  return `# AGENTS.md — ${name}

## 1. Project Overview
- **Project Type**: ${spec.archetype}
- **Aesthetic System**: ${spec.aesthetic}${repoLine}
- **Core Objective**: ${spec.coreProblem.trim() || 'Define measurable inputs, outputs, and constraints before writing code.'}

## 2. Verified Tech Stack & Commands
- **Pinned Stack**: ${stack}
${resolveCommands(spec).map((c) => `- ${c}`).join('\n')}

## 3. Target Directory Boundaries
\`\`\`text
${name}/
${buildDirectoryTree(spec)}
\`\`\`

## 4. Canonical Domain Entities
Use these exact entity names across types, schemas, API payloads, and storage:
${entities.map((entity) => `- \`${entity}\`: Define explicit fields and validation schema in a single source of truth.`).join('\n')}

## 5. UI & Architecture Standards
- **Visual Spec (${spec.aesthetic})**: ${AESTHETIC_GUIDE[spec.aesthetic]}
${rules.map((r) => `- **${r.label}**: ${r.detail}`).join('\n') || '- Keep modules focused, strictly typed, and independently testable.'}

## 6. Anti-Slop Forbidden Patterns
${guardrails.map((g) => `- **${g.label}**: ${g.detail}`).join('\n') || '- Never emit placeholders, dead code, or unverified dependencies.'}
- Do NOT introduce packages outside the pinned stack without explicit user approval.
- Run build, typecheck, and tests before reporting any task complete.
`;
}

export function buildCursorMdc(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.join(', ') || 'PrimaryRecord, AuditEntry';
  const rules = ARCH_RULE_OPTIONS.filter((r) => spec.architectureRules.includes(r.id));
  const guardrails = GUARDRAIL_OPTIONS.filter((g) => spec.guardrails.includes(g.id));

  return `---
description: Architecture, domain schema, and anti-slop engineering rules for ${name}
globs: ${resolveCursorGlobs(spec)}
alwaysApply: true
---

# ${name} — Cursor Rules (${spec.archetype})

## Stack & Scope Lock
- Pinned stack: ${stack}. Never add unrequested libraries or swap frameworks.
- Canonical entities: ${entities}. Keep property names identical across layers.
- Visual system (${spec.aesthetic}): ${AESTHETIC_GUIDE[spec.aesthetic]}

## Mandatory Engineering Constraints
${rules.map((r) => `- ${r.label}: ${r.detail}`).join('\n') || '- Keep every file modular (<150 lines) and strictly typed.'}

## Hard Prohibitions
${guardrails.map((g) => `- ${g.label}: ${g.detail}`).join('\n') || '- Ban stub comments, dummy filler copy, and unchecked casts.'}
- Never delete existing tests or weaken compiler strictness to pass builds.
- Before finishing any edit, verify zero type errors and zero unused imports.
`;
}
