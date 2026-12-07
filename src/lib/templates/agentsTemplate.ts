import type { AestheticPreset, ProjectSpec } from '@/types/spec';
import { ARCH_RULE_OPTIONS, GUARDRAIL_OPTIONS } from '@/lib/presets';

const AESTHETIC_GUIDE: Record<AestheticPreset, string> = {
  'Minimalist Dark': 'Zinc-950 canvas, 1px zinc-800 hairline borders, high-contrast zinc-100 text, single restrained accent.',
  'Linear-like Precision': 'Compact 8px spacing rhythm, sharp 6px–8px radii, crisp borders, dense data tables, zero decorative gradients.',
  'Brutalist Utility': 'Monospace labels, stark high-contrast surfaces, flat borders, explicit status badges, zero visual ornament.',
  'Clean Docs': 'Editorial hierarchy, generous line-height, semantic callouts, crisp code blocks, WCAG AA contrast (>= 4.5:1).',
};

function resolveCommands(spec: ProjectSpec): string[] {
  const stack = spec.techStack.join(' ').toLowerCase();
  const pm = spec.repoSource?.packageManager || 'npm';
  const runner = spec.repoSource?.testRunner;
  const cmds: string[] = [];

  if (stack.includes('python') || stack.includes('fastapi')) {
    cmds.push('Install: `uv sync` (or `pip install -r requirements.txt`)');
    cmds.push('Run: `uvicorn app.main:app --reload`');
    cmds.push(`Test: \`${runner || 'pytest -q'}\``);
    cmds.push('Typecheck/Lint: `ruff check . && mypy app`');
  } else if (stack.includes('rust')) {
    cmds.push('Build: `cargo build`');
    cmds.push(`Test: \`${runner || 'cargo test'}\``);
    cmds.push('Lint: `cargo clippy -- -D warnings && cargo fmt --check`');
  } else if (stack.includes('go')) {
    cmds.push('Build: `go build ./...`');
    cmds.push(`Test: \`${runner || 'go test ./...'}\``);
    cmds.push('Vet: `go vet ./...`');
  } else {
    cmds.push(`Install: \`${pm} install\``);
    cmds.push(`Dev: \`${pm} run dev\``);
    cmds.push(`Build: \`${pm} run build\``);
    cmds.push(`Typecheck: \`${pm} run typecheck\` (or \`npx tsc --noEmit\`)`);
    cmds.push(`Test: \`${runner || `${pm} test`}\``);
  }
  return cmds;
}

function buildDirectoryTree(spec: ProjectSpec): string {
  if (spec.directoryHints.length > 0) {
    return spec.directoryHints.map((dir) => `├── ${dir.replace(/\/+$/, '')}/`).join('\n');
  }
  const stack = spec.techStack.join(' ').toLowerCase();
  if (stack.includes('python') || stack.includes('fastapi')) {
    return ['├── app/api/        # Route handlers & request schemas', '├── app/services/   # Pure business logic (<150 LOC/file)', '├── app/models/     # Domain entities & ORM contracts', '└── tests/          # Deterministic unit & API tests'].join('\n');
  }
  if (stack.includes('rust')) {
    return ['├── src/cli/        # Argument parsing & exit codes', '├── src/core/       # Domain engine & rules', '├── src/models/     # Strict structs & serializers', '└── tests/          # Integration & fixture tests'].join('\n');
  }
  return ['├── src/app/        # Route entries & layouts', '├── src/components/ # Focused UI primitives (<150 LOC/file)', '├── src/lib/        # Deterministic business logic & IO', '└── src/types/      # Canonical shared domain interfaces'].join('\n');
}

function resolveCursorGlobs(spec: ProjectSpec): string {
  const stack = spec.techStack.join(' ').toLowerCase();
  const globs: string[] = [];
  if (stack.includes('python') || stack.includes('fastapi')) globs.push('**/*.py');
  if (stack.includes('rust')) globs.push('**/*.rs');
  if (stack.includes('go')) globs.push('**/*.go');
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
- **Archetype**: ${spec.archetype}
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
