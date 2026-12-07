import type { CompiledFileKey, CompiledKit, ProjectSpec } from '@/types/spec';
import { buildAgentsMd, buildCursorMdc } from '@/lib/templates/agentsTemplate';
import { buildClaudeMd, buildGeminiMd } from '@/lib/templates/assistantsTemplate';
import { buildCopilotInstructions, buildTasklistMd, buildWindsurfRules } from '@/lib/templates/ideRulesTemplate';
import { buildPromptsMd } from '@/lib/templates/promptsTemplate';

export const COMPILED_FILE_KEYS: CompiledFileKey[] = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursor/rules/architecture.mdc',
  '.windsurfrules',
  '.github/copilot-instructions.md',
  'PROMPTS.md',
  'TASKLIST.md',
];

export function compileSpec(spec: ProjectSpec): CompiledKit {
  return {
    'AGENTS.md': buildAgentsMd(spec),
    'CLAUDE.md': buildClaudeMd(spec),
    'GEMINI.md': buildGeminiMd(spec),
    '.cursor/rules/architecture.mdc': buildCursorMdc(spec),
    '.windsurfrules': buildWindsurfRules(spec),
    '.github/copilot-instructions.md': buildCopilotInstructions(spec),
    'PROMPTS.md': buildPromptsMd(spec),
    'TASKLIST.md': buildTasklistMd(spec),
  };
}
