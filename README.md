<div align="center">
  <img src="./public/logo.svg" alt="SaringSlop Logo" width="64" height="64" />
  <h1>SaringSlop</h1>
  <p>Stop feeding vague prompts to your coding agent.</p>
</div>

**SaringSlop** is a context and architecture compiler for AI-assisted coding. Instead of letting Cursor, Claude Code, or Gemini guess your folder structure, hallucinate database models, or dump `// TODO` stubs everywhere, SaringSlop turns your project idea—or an existing GitHub repo—into a tight, ready-to-use set of instruction files.

It works 100% locally and deterministically out of the box (no API key needed), with an optional Bring-Your-Own-Key (BYOK) mode if you want Gemini or OpenRouter to flesh out extra edge cases.

## What it generates

One click exports a `.zip` bundle containing:

- `AGENTS.md` — Project overview, stack commands, folder tree, core entities, and forbidden patterns.
- `CLAUDE.md` — Workflow checkpoints and verification rules tailored for Claude Code.
- `GEMINI.md` — Workspace grounding and design-token rules for Gemini / Antigravity.
- `.cursor/rules/architecture.mdc` — Frontmatter-ready Cursor rules (`description`, `globs`, `alwaysApply`).
- `PROMPTS.md` — 4 sequential build prompts (Scaffold → Core Logic → UI → Audit) so your agent doesn't try to one-shot everything into a mess.

## Why bother?

Most "AI slop" happens before a single line of code is written. When a prompt says *"build a modern, clean, fast dashboard"*, the coding agent has to guess what that means—and usually defaults to generic gradients, bloated components, and inconsistent types.

SaringSlop catches those vague buzzwords in real time, scores your context readiness, keeps an eye on your token budget (`AGENTS.md` bloat warning at >2,500 tokens), and gives you one-click fixes before you hand the spec over to an agent.

## Features

- **4-Step Context Wizard** — Define your stack, UI taste, strict guardrails (e.g., `< 150` lines per file, no `any`, ban placeholders), and core data entities.
- **GitHub Repo Auditor** — Paste any public `owner/repo` URL to inspect its directory tree and manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `Cargo.toml`, `go.mod`) and generate tailored rules for an existing codebase.
- **Live Slop Linter** — Flags ambiguous words (*modern*, *clean*, *fast*, *seamless*, etc.) and structural gaps, with one-click replacements.
- **Token Estimator** — Keeps your instruction files lean so they don't eat up your agent's context window.
- **Optional BYOK AI Enhance** — Plug in your own Gemini or OpenRouter key (stored only in your browser's `localStorage`) to expand edge cases and schema contracts.
- **Local Drafts & Presets** — Save specs in `localStorage` or test immediately with built-in presets.

## Running locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No `.env` file or database setup required.

### Useful scripts

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm run build       # production build
```

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-username%2Fsaring-slop)

## License

[MIT](./LICENSE)
