import type { ProjectSpec } from '@/types/spec';
import { ARCH_RULE_OPTIONS, GUARDRAIL_OPTIONS } from '@/lib/presets';

function resolveVerifyCommands(spec: ProjectSpec): { typecheck: string; test: string; build: string } {
  const stack = spec.techStack.join(' ').toLowerCase();
  const pm = spec.repoSource?.packageManager || 'npm';
  const runner = spec.repoSource?.testRunner;

  if (stack.includes('python') || stack.includes('fastapi')) {
    return { typecheck: 'ruff check . && mypy app', test: runner || 'pytest -q', build: 'python -m compileall app' };
  }
  if (stack.includes('laravel') || stack.includes('php')) {
    return { typecheck: 'vendor/bin/phpstan analyse', test: runner || 'php artisan test', build: 'composer validate --strict' };
  }
  if (stack.includes('flutter')) {
    return { typecheck: 'flutter analyze', test: runner || 'flutter test', build: 'flutter build web' };
  }
  if (stack.includes('rust')) {
    return { typecheck: 'cargo clippy -- -D warnings', test: runner || 'cargo test', build: 'cargo build' };
  }
  if (stack.includes('go')) {
    return { typecheck: 'go vet ./...', test: runner || 'go test ./...', build: 'go build ./...' };
  }
  return { typecheck: `${pm} run typecheck`, test: runner || `${pm} test`, build: `${pm} run build` };
}

export function buildWindsurfRules(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.join(', ') || 'PrimaryRecord, AuditEntry';
  const rules = ARCH_RULE_OPTIONS.filter((r) => spec.architectureRules.includes(r.id));
  const guardrails = GUARDRAIL_OPTIONS.filter((g) => spec.guardrails.includes(g.id));
  const cmds = resolveVerifyCommands(spec);

  return `# .windsurfrules — ${name} (${spec.archetype})

## Scope & Cascade Execution Rules
- Objective: ${spec.coreProblem.trim() || 'Implement scoped features with deterministic contracts.'}
- Pinned Stack: ${stack}. Do not install extra dependencies without explicit approval.
- Canonical Entities: ${entities}. Keep identifiers identical across schemas, UI, and storage.
- Visual Spec: ${spec.aesthetic}. Zero decorative gradients, zero filler copy, WCAG AA contrast.

## Code Quality Constraints
${rules.map((r) => `- ${r.label}: ${r.detail}`).join('\n') || '- Keep files under 150 lines with strict types and explicit error handling.'}

## Anti-Slop Guardrails
${guardrails.map((g) => `- ${g.label}: ${g.detail}`).join('\n') || '- Ban unimplemented stubs, dummy copy, and unchecked type casts.'}
- Before ending a Cascade turn, verify: \`${cmds.typecheck}\`, \`${cmds.test}\`, and \`${cmds.build}\`.
`;
}

export function buildCopilotInstructions(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.join(', ') || 'PrimaryRecord, AuditEntry';
  const rules = ARCH_RULE_OPTIONS.filter((r) => spec.architectureRules.includes(r.id));
  const guardrails = GUARDRAIL_OPTIONS.filter((g) => spec.guardrails.includes(g.id));
  const cmds = resolveVerifyCommands(spec);

  return `# GitHub Copilot Instructions — ${name}

## Project Context
- **Type**: ${spec.archetype}
- **Pinned Tech Stack**: ${stack}
- **Core Contract**: ${spec.coreProblem.trim() || 'Deliver strictly typed, deterministic software.'}
- **Domain Entities**: ${entities}
- **Aesthetic System**: ${spec.aesthetic}

## Coding Standards
${rules.map((r) => `- **${r.label}**: ${r.detail}`).join('\n') || '- Prefer small modular files (<150 lines) and explicit interfaces.'}

## Strict Prohibitions
${guardrails.map((g) => `- **${g.label}**: ${g.detail}`).join('\n') || '- Never output placeholder stubs, dummy text, or unchecked type casts.'}
- Never introduce packages outside \`${stack}\`.
- Keep changes minimal, cohesive, and grounded in existing repository conventions.

## Verification Checklist
Run before concluding edits:
- Typecheck / Lint: \`${cmds.typecheck}\`
- Tests: \`${cmds.test}\`
- Build: \`${cmds.build}\`
`;
}

export function buildTasklistMd(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.length > 0 ? spec.entities : ['PrimaryRecord', 'AuditEntry'];
  const entityBadges = entities.map((e) => `\`${e}\``).join(', ');
  const cmds = resolveVerifyCommands(spec);

  return `# TASKLIST.md — Milestone Checklist for ${name}

> Check off each item strictly in order. Do not start the next phase until all verification commands pass.

## Phase 1: Scaffold & Canonical Schemas
- [ ] Confirm pinned stack (${stack}) and directory boundaries from \`AGENTS.md\`.
- [ ] Define single-source-of-truth types & validation schemas for: ${entityBadges}.
- [ ] Run \`${cmds.typecheck}\` with zero errors.

## Phase 2: Core Logic & Deterministic Tests
- [ ] Implement pure domain services for ${entityBadges} (each file < 150 lines).
- [ ] Add typed error handling and deterministic offline/invalid-input fallbacks.
- [ ] Write and pass unit tests via \`${cmds.test}\`.

## Phase 3: ${spec.archetype} Surface & States
- [ ] Wire primary ${spec.archetype} interface/endpoints reusing Phase 2 logic.
- [ ] Verify empty, loading, validation error, and failure recovery states for ${entityBadges}.
- [ ] Confirm visual/output rules match **${spec.aesthetic}** with zero unrequested dependencies.

## Phase 4: Anti-Slop Audit & Release Verification
- [ ] Audit changed files for stub comments, dummy filler copy, or unchecked casts.
- [ ] Run \`${cmds.typecheck}\` and confirm exit code 0.
- [ ] Run \`${cmds.test}\` and confirm all assertions pass.
- [ ] Run \`${cmds.build}\` and verify clean production output.
`;
}
