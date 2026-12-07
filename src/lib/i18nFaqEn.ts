import type { FaqCopyBundle } from '@/lib/i18nFaq';

export const FAQ_EN: FaqCopyBundle = {
  title: 'FAQ & Beginner Guide',
  subtitle: 'Plain-English answers on what SaringSlop is, why it runs locally, and how to use every feature.',
  stepsTitle: 'Get Started in 3 Simple Steps',
  quickSteps: [
    { step: '01', title: 'Write Idea or Scan Folder', desc: 'Type a casual idea in Idea Polisher, fill out the 4-step builder, or scan an existing local folder on your machine.', tone: 'bg-[#FFF1EB]' },
    { step: '02', title: 'Filter Vague Words', desc: 'Click Fix on any flagged buzzword in Vague Word Checker so your coding agent never guesses layout or skips errors.', tone: 'bg-[#FEF9C3]' },
    { step: '03', title: 'Inject Into Your Project', desc: 'Click Write to Folder (directly into your local directory!) or Download .zip, then open the folder in Cursor, Claude Code, or Gemini.', tone: 'bg-[#E8FBF6]' },
  ],
  categories: [
    { id: 'all', label: 'All' },
    { id: 'local', label: 'Why Local?' },
    { id: 'files', label: '8 Output Files' },
    { id: 'providers', label: '9Router & AI' },
    { id: 'beginner', label: 'Beginner Tips' },
  ],
  items: [
    {
      id: 'what-is',
      category: 'local',
      question: 'What kind of tool is SaringSlop? Is it a cloud SaaS web app?',
      answer: 'No — SaringSlop is a Local-First Self-Hosted Web Studio, just like OpenClaw, Hermes, or 9Router. You use it through your browser on localhost:3000, while everything runs privately on your own machine. That lets it scan local folders and write instruction files straight to disk with zero cloud uploads or logins.',
    },
    {
      id: 'what-is-slop',
      category: 'beginner',
      question: 'What is "AI Slop" and why does vibe coding go off the rails?',
      answer: 'AI Slop happens when vague requests like "make a modern, clean, fast app" force coding agents to guess—resulting in bloated 800-line files, generic neon gradients, unfinished stubs, and invented database tables. SaringSlop turns rough ideas into explicit boundaries before code generation starts.',
    },
    {
      id: 'file-diff',
      category: 'files',
      question: 'What are the 8 generated files for?',
      answer: 'Different coding tools automatically read different rule files: AGENTS.md (universal standard), CLAUDE.md (Claude Code), GEMINI.md (Gemini CLI & Antigravity), .cursor/rules/architecture.mdc (Cursor), .windsurfrules (Windsurf), and .github/copilot-instructions.md (VS Code Copilot). PROMPTS.md gives you 4 phased copy-paste prompts, and TASKLIST.md tracks milestones.',
    },
    {
      id: 'how-to-apply',
      category: 'files',
      question: 'How do I actually use the generated files in my project?',
      answer: 'Open the Local Folder tab, enter your project path (e.g. D:\\my-shop or ~/projects/my-shop), and click Write to Folder. All files are placed automatically (including .cursor/rules/ and .github/). Then open your IDE and paste Phase 1 from PROMPTS.md.',
    },
    {
      id: 'need-api-key',
      category: 'providers',
      question: 'Do I need a paid API key to use SaringSlop?',
      answer: 'Not at all! The core compiler, Vague Word Checker, Idea Polisher, Local Folder Scanner, and .zip exporter work 100% offline for free. Connecting 9Router, Ollama, or cloud APIs is completely optional for extra AI polishing.',
    },
    {
      id: 'connect-9router',
      category: 'providers',
      question: 'How do I connect 9Router or local Ollama?',
      answer: 'Start 9Router locally (default http://localhost:20128/v1) or Ollama (http://localhost:11434/v1). Open Setup 9Router / AI in the bottom-left sidebar, select 9Router, and click "Test Connection & Fetch Models" to auto-load your available models and combos.',
    },
    {
      id: 'token-limit',
      category: 'beginner',
      question: 'Why does SaringSlop warn when AGENTS.md exceeds 2,500 tokens?',
      answer: 'Rule files are loaded into nearly every turn of an AI coding session. Bloated rules waste context window and cause models to ignore important constraints. Keeping AGENTS.md crisp and under ~1,800–2,500 tokens yields far more reliable code.',
    },
    {
      id: 'idea-polisher',
      category: 'beginner',
      question: 'I am new to coding terms — where should I start?',
      answer: 'Start in "Idea Polisher"! Just describe what you want in plain everyday words and click Polish Into Spec. SaringSlop picks the project type, suggests a practical tech stack and data tables, and cleans up ambiguous wording automatically.',
    },
  ],
};
