import type { ProjectSpec, ProjectType } from '@/types/spec';
import { ARCH_RULE_OPTIONS, GUARDRAIL_OPTIONS } from '@/lib/presets';

const DEFAULT_DIRS_BY_TYPE: Record<ProjectType, string[]> = {
  'Web App': ['src/app', 'src/components', 'src/lib', 'src/types'],
  'Web SaaS': ['src/app', 'src/components', 'src/lib', 'src/types'],
  'Landing Page': ['src/app', 'src/components', 'src/content', 'src/styles'],
  'Mobile App': ['src/screens', 'src/components', 'src/services', 'src/types'],
  'Desktop / Local Tool': ['src/app', 'src/components', 'src/lib', 'data'],
  'API / Backend': ['app/api', 'app/services', 'app/models', 'tests'],
  'CLI / Script': ['src/cli', 'src/core', 'src/types', 'tests'],
  'Browser Extension / Bot': ['src/background', 'src/handlers', 'src/ui', 'src/types'],
};

function getVerificationCmds(spec: ProjectSpec): { typecheck: string; build: string; test: string } {
  const stack = spec.techStack.join(' ').toLowerCase();
  const pm = spec.repoSource?.packageManager || 'npm';
  const runner = spec.repoSource?.testRunner;

  if (stack.includes('python') || stack.includes('fastapi')) {
    return { typecheck: 'mypy app && ruff check .', build: 'python -m compileall app', test: runner || 'pytest -q' };
  }
  if (stack.includes('laravel') || stack.includes('php')) {
    return { typecheck: 'vendor/bin/phpstan analyse', build: 'composer validate --strict', test: runner || 'php artisan test' };
  }
  if (stack.includes('flutter')) {
    return { typecheck: 'flutter analyze', build: 'flutter build web', test: runner || 'flutter test' };
  }
  if (stack.includes('rust')) {
    return { typecheck: 'cargo clippy -- -D warnings', build: 'cargo build', test: runner || 'cargo test' };
  }
  if (stack.includes('go')) {
    return { typecheck: 'go vet ./...', build: 'go build ./...', test: runner || 'go test ./...' };
  }
  return { typecheck: `${pm} run typecheck`, build: `${pm} run build`, test: runner || `${pm} test` };
}

function resolveDirs(spec: ProjectSpec): string[] {
  return spec.directoryHints.length > 0 ? spec.directoryHints : DEFAULT_DIRS_BY_TYPE[spec.archetype];
}

export function buildClaudeMd(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.length > 0 ? spec.entities.join(', ') : 'PrimaryRecord, AuditEntry';
  const dirs = resolveDirs(spec).join(', ');
  const cmds = getVerificationCmds(spec);
  const rules = ARCH_RULE_OPTIONS.filter((r) => spec.architectureRules.includes(r.id));
  const guardrails = GUARDRAIL_OPTIONS.filter((g) => spec.guardrails.includes(g.id));

  return `# CLAUDE.md — ${name}

## Mission & Context Budget
- **Project**: ${name} (${spec.archetype})
- **Problem Contract**: ${spec.coreProblem.trim() || 'Implement scoped features with strict contracts.'}
- **Pinned Stack**: ${stack}
- **Canonical Entities (Locked)**: ${entities}

## CLI Execution Protocol
1. **Targeted Reads Only**: Inspect only files in \`${dirs}\` directly related to the current task. Avoid scanning unrelated directories or lockfiles.
2. **Plan Before Editing**: State touched files, exported contracts, and edge cases in <= 5 bullets before modifying code.
3. **Checkpoint Verification Loop**: After every coherent slice, run:
   - \`${cmds.typecheck}\`
   - \`${cmds.test}\`
   - \`${cmds.build}\`
4. **Zero Silent Failures**: Fix root causes; never mute errors with \`any\`, \`@ts-ignore\`, or empty \`catch\` blocks.

## Architecture & Entity Lock
${rules.map((r) => `- **${r.label}**: ${r.detail}`).join('\n') || '- Maintain modular files under 150 lines with explicit interfaces.'}

## Anti-Slop Guardrails
${guardrails.map((g) => `- **${g.label}**: ${g.detail}`).join('\n') || '- No TODOs, no placeholder data, no unapproved dependencies.'}
- Refer to \`AGENTS.md\` for full directory boundaries and visual token standards.
`;
}

export function buildGeminiMd(spec: ProjectSpec): string {
  const name = spec.projectName.trim() || 'Untitled Project';
  const stack = spec.techStack.join(', ') || 'TypeScript';
  const entities = spec.entities.length > 0 ? spec.entities : ['PrimaryRecord', 'AuditEntry'];
  const dirs = resolveDirs(spec);
  const cmds = getVerificationCmds(spec);
  const guardrails = GUARDRAIL_OPTIONS.filter((g) => spec.guardrails.includes(g.id));
  const repoContext = spec.repoSource
    ? `- **Audited Repository**: ${spec.repoSource.fullName} (branch \`${spec.repoSource.defaultBranch}\`, manifest \`${spec.repoSource.manifestFound}\`)`
    : `- **Workspace Type**: ${spec.archetype}`;

  return `# GEMINI.md — ${name}

## Workspace Grounding
${repoContext}
- **Objective**: ${spec.coreProblem.trim() || 'Deliver production-grade code matching exact type contracts.'}
- **Dependency Lock**: Strictly limit imports to \`${stack}\`. Do not add packages unless explicitly requested.
- **Primary Directories**: ${dirs.map((d) => `\`${d}\``).join(', ')}

## Design-Token & Output Discipline
- **Aesthetic Mode**: \`${spec.aesthetic}\` — adhere to semantic spacing, sharp hairline borders, and WCAG AA contrast.
- **No Slop Aesthetics**: Avoid glowing neon gradients, unrequested animations, dummy filler copy, or bloated boilerplate components.
- **Domain Entities**: Reuse exact identifiers: ${entities.map((e) => `\`${e}\``).join(', ')}.

## Guardrails & Safety Checks
${guardrails.map((g) => `- **${g.label}**: ${g.detail}`).join('\n') || '- Enforce strict typing, explicit error boundaries, and deterministic fallbacks.'}

## Deterministic Verification Commands
Run these exact commands before declaring completion:
\`\`\`bash
${cmds.typecheck}
${cmds.test}
${cmds.build}
\`\`\`
- Report changed file paths and command exit outcomes concisely.
`;
}
