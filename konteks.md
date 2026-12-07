# MASTER ORCHESTRATOR PROMPT: Saring Slop (Anti-Slop Context & Architecture Compiler)

## 1. ROLE & ORCHESTRATION DIRECTIVE
You are the Lead Principal Architect & Orchestrator. Build a production-ready, hackathon-winning web application called **SaringSlop** — an interactive context and architecture compiler that prevents "AI Slop" in vibe coding by generating structured agent instruction files (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/project.mdc`, `GEMINI.md`, and phased `PROMPTS.md`).

Decompose this build into parallel/sequential specialized sub-agents:
- **Agent 1 (Architect & Core Engine):** Project scaffolding, TypeScript interfaces, Deterministic Template Compiler, Slop Linter scoring engine, and Token Estimator.
- **Agent 2 (GitHub & AI Integration):** GitHub Public Repo Auditor (REST API fetcher for tree + `package.json`/manifest parsing) and BYOK AI Enhancer (Gemini API & OpenRouter client-side/edge route).
- **Agent 3 (Frontend & Design System):** Minimalist dark-mode developer UI, multi-step Guided Context Extractor, Split-Screen Live Markdown Preview, and JSZip client-side exporter.
- **Agent 4 (QA & Build Verifier):** Strict TypeScript check, ESLint, production build verification (`npm run build`), and `README.md` with one-click Vercel deploy badge.

---

## 2. TECH STACK & STRICT CONSTRAINTS
- **Framework:** Next.js (App Router, TypeScript strict mode)
- **Styling & UI:** Tailwind CSS + Shadcn UI components + Lucide React icons
- **Packaging:** `jszip` + `file-saver` (100% client-side `.zip` generation)
- **Typography & Theme:** Dark-mode-first developer aesthetic (`#09090B` background, `#18181B` surface, `#8B5CF6` electric violet primary accent, `JetBrains Mono` for code/markdown preview, `Plus Jakarta Sans` for UI).
- **ANTI-SLOP MANDATE:**
  - NO generic gradient blobs, NO placeholder `// TODO` comments, NO dummy Lorem Ipsum text, NO unrequested external SaaS dependencies (no database required; use `localStorage` for saving drafts/presets).
  - Every component must be modular (< 150 lines per file), fully typed (`no any`), and handle loading/error states gracefully.
  - The app MUST work 100% out-of-the-box without an API key via the **Deterministic Compiler Mode**, while seamlessly upgrading output when a user provides a Gemini or OpenRouter API key (BYOK).

---

## 3. CORE FEATURES & FUNCTIONAL SPECIFICATIONS

### Feature A: Dual Input Modes (Tab Switcher)
1. **Mode 1: Guided Context Wizard (From Scratch)**
   - **Step 1 (Project & Stack):** App name, one-line core problem, app archetype (`Web SaaS`, `CLI / DevTool`, `API / Backend`, `Mobile App`), and stack checkboxes (`Next.js`, `Python/FastAPI`, `TypeScript`, `Tailwind`, `PostgreSQL/Prisma`, `Docker`, etc.).
   - **Step 2 (Design & Architecture Taste):** UI aesthetic preset (`Minimalist Dark`, `Linear-like Precision`, `Brutalist Utility`, `Clean Docs`) + architecture rules (`Modular <150 lines`, `Strict Types`, `Test-First`, `No External UI Bloat`).
   - **Step 3 (Anti-Slop Guardrails):** Toggleable strict rules (e.g., *Ban placeholder comments*, *Enforce error boundaries*, *Lock dependency versions*, *Require explicit folder tree*).
   - **Step 4 (Data Entities & Scope):** Quick comma-separated core models/entities (e.g., `User, Project, AuditLog`) to prevent schema hallucination.

2. **Mode 2: Audit Existing GitHub Repo**
   - Input field for any public GitHub URL (e.g., `https://github.com/owner/repo`).
   - Fetch repository metadata, root directory tree, and `package.json` (or `requirements.txt` / `pyproject.toml` / `Cargo.toml`) via GitHub Public REST API (`api.github.com`).
   - Automatically detect installed frameworks, libraries, test runners, and folder structure, then populate the compiler state to generate a tailored `AGENTS.md` for that exact codebase.

### Feature B: Smart Context Compiler & AI Enhancer
- **Deterministic Compiler (`src/lib/compiler.ts`):** Pure TypeScript engine that instantaneously compiles user inputs into rich, well-structured Markdown files:
  - `AGENTS.md`: Universal standard (Overview, Tech Stack, Directory Structure, Coding Standards, Commands, Anti-Slop Forbidden Patterns).
  - `CLAUDE.md` & `GEMINI.md`: Tailored agent behavior, tool usage rules, and workflow checkpoints.
  - `.cursor/rules/architecture.mdc`: Frontmatter-formatted Cursor rule file (`description`, `globs`, `alwaysApply`).
  - `PROMPTS.md`: 4 sequential, context-bounded execution prompts (Phase 1: Scaffold & Schema $\rightarrow$ Phase 2: Core Logic $\rightarrow$ Phase 3: UI & Integration $\rightarrow$ Phase 4: Audit & Polish).
- **BYOK AI Enhancement (`src/app/api/enhance/route.ts`):** Optional button *"Enhance with AI"* where users can enter their own Gemini API Key or OpenRouter API Key (stored only in browser `localStorage`) to expand folder architecture, edge cases, and database contracts using `gemini-2.5-flash` or OpenRouter models.

### Feature C: Real-Time "Slop Linter" & Token Counter
- **Slop Linter (`src/lib/linter.ts`):** Live analyzer that scans user descriptions for vague buzzwords (*"modern"*, *"user-friendly"*, *"clean"*, *"fast"*, *"nice UI"*) and calculates a **Context Readiness Score (0–100)** across 3 metrics: *Specificity*, *Guardrail Coverage*, and *UI Precision*, displaying actionable warnings to fix ambiguity.
- **Token Estimator (`src/lib/tokens.ts`):** Real-time token count badge (e.g., `~640 tokens • Optimal for context window`) with visual warning if `AGENTS.md` becomes bloated (> 2,500 tokens).

### Feature D: Split-Screen Live Preview & One-Click Export
- **Left Pane:** Wizard / GitHub Repo Auditor + Slop Linter diagnostics.
- **Right Pane:** Tabbed Markdown editor/previewer (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `architecture.mdc`, `PROMPTS.md`) with syntax-styled monospace view, **Copy File** button, and **"Download Agent Kit (.zip)"** button powered by `JSZip`.

---

## 4. TARGET DIRECTORY STRUCTURE
```text
src/
├── app/
│   ├── api/
│   │   ├── enhance/route.ts      # Optional BYOK Gemini/OpenRouter enhancement endpoint
│   │   └── github/route.ts       # GitHub API proxy/fetcher for repo tree & manifest
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Main split-screen workspace
├── components/
│   ├── wizard/
│   │   ├── WizardForm.tsx        # 4-step Guided Context Extractor
│   │   └── RepoAuditor.tsx       # GitHub URL input & dependency detector
│   ├── preview/
│   │   ├── OutputTabs.tsx        # Multi-file live preview + copy/zip actions
│   │   └── QualityPanel.tsx      # Slop Linter score + Token Counter badge
│   └── SettingsModal.tsx         # BYOK API Key modal (Gemini / OpenRouter)
├── lib/
│   ├── compiler.ts               # Deterministic multi-file Markdown generator
│   ├── githubParser.ts           # Parses package.json / manifests into stack rules
│   ├── linter.ts                 # Vague-word detector & specificity scorer
│   ├── tokens.ts                 # Lightweight BPE-approx token counter
│   └── zipExporter.ts            # JSZip bundle builder
└── types/
    └── spec.ts                   # Strict TypeScript interfaces
```

### 5. EXECUTION & VERIFICATION PLAN

- Initialize Next.js 15+ (App Router, TypeScript, Tailwind) and install lucide-react and jszip.

- Implement src/types/spec.ts and core engines (compiler.ts, linter.ts, tokens.ts, zipExporter.ts) first.

- Build GitHub Repo Auditor (githubParser.ts + API route) and BYOK AI Enhancer (enhance/route.ts).

- Assemble the split-screen dark UI in page.tsx with preset templates (e.g., "Load Example: SaaS MVP", "Load Example: Security CLI") so judges can test with one click.

- Write a comprehensive README.md explaining the problem, architecture, local setup, and a vercel.com/new/clone button.

- Run npx tsc --noEmit and npm run build to guarantee zero TypeScript or build errors before concluding.

Ini *master prompt* yang sudah dirancang khusus untuk **multi-agent orchestrator** di Antigravity CLI—lengkap dengan pemisahan peran *sub-agent*, *guardrails* anti-*AI slop*, dan spesifikasi fitur yang bisa langsung dieksekusi sampai *build* siap *deploy*.

Kamu tinggal *copy-paste* blok di bawah ini ke *prompt* utama Antigravity CLI kamu di folder proyek kosong:

```markdown
# MASTER ORCHESTRATOR PROMPT: AgentSpec (Anti-Slop Context & Architecture Compiler)

## 1. ROLE & ORCHESTRATION DIRECTIVE
You are the Lead Principal Architect & Orchestrator. Build a production-ready, hackathon-winning web application called **AgentSpec** — an interactive context and architecture compiler that prevents "AI Slop" in vibe coding by generating structured agent instruction files (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/project.mdc`, `GEMINI.md`, and phased `PROMPTS.md`).

Decompose this build into parallel/sequential specialized sub-agents:
- **Agent 1 (Architect & Core Engine):** Project scaffolding, TypeScript interfaces, Deterministic Template Compiler, Slop Linter scoring engine, and Token Estimator.
- **Agent 2 (GitHub & AI Integration):** GitHub Public Repo Auditor (REST API fetcher for tree + `package.json`/manifest parsing) and BYOK AI Enhancer (Gemini API & OpenRouter client-side/edge route).
- **Agent 3 (Frontend & Design System):** Minimalist dark-mode developer UI, multi-step Guided Context Extractor, Split-Screen Live Markdown Preview, and JSZip client-side exporter.
- **Agent 4 (QA & Build Verifier):** Strict TypeScript check, ESLint, production build verification (`npm run build`), and `README.md` with one-click Vercel deploy badge.

---

## 2. TECH STACK & STRICT CONSTRAINTS
- **Framework:** Next.js (App Router, TypeScript strict mode)
- **Styling & UI:** Tailwind CSS + Shadcn UI components + Lucide React icons
- **Packaging:** `jszip` + `file-saver` (100% client-side `.zip` generation)
- **Typography & Theme:** Dark-mode-first developer aesthetic (`#09090B` background, `#18181B` surface, `#8B5CF6` electric violet primary accent, `JetBrains Mono` for code/markdown preview, `Plus Jakarta Sans` for UI).
- **ANTI-SLOP MANDATE:**
  - NO generic gradient blobs, NO placeholder `// TODO` comments, NO dummy Lorem Ipsum text, NO unrequested external SaaS dependencies (no database required; use `localStorage` for saving drafts/presets).
  - Every component must be modular (< 150 lines per file), fully typed (`no any`), and handle loading/error states gracefully.
  - The app MUST work 100% out-of-the-box without an API key via the **Deterministic Compiler Mode**, while seamlessly upgrading output when a user provides a Gemini or OpenRouter API key (BYOK).

---

## 3. CORE FEATURES & FUNCTIONAL SPECIFICATIONS

### Feature A: Dual Input Modes (Tab Switcher)
1. **Mode 1: Guided Context Wizard (From Scratch)**
   - **Step 1 (Project & Stack):** App name, one-line core problem, app archetype (`Web SaaS`, `CLI / DevTool`, `API / Backend`, `Mobile App`), and stack checkboxes (`Next.js`, `Python/FastAPI`, `TypeScript`, `Tailwind`, `PostgreSQL/Prisma`, `Docker`, etc.).
   - **Step 2 (Design & Architecture Taste):** UI aesthetic preset (`Minimalist Dark`, `Linear-like Precision`, `Brutalist Utility`, `Clean Docs`) + architecture rules (`Modular <150 lines`, `Strict Types`, `Test-First`, `No External UI Bloat`).
   - **Step 3 (Anti-Slop Guardrails):** Toggleable strict rules (e.g., *Ban placeholder comments*, *Enforce error boundaries*, *Lock dependency versions*, *Require explicit folder tree*).
   - **Step 4 (Data Entities & Scope):** Quick comma-separated core models/entities (e.g., `User, Project, AuditLog`) to prevent schema hallucination.

2. **Mode 2: Audit Existing GitHub Repo**
   - Input field for any public GitHub URL (e.g., `https://github.com/owner/repo`).
   - Fetch repository metadata, root directory tree, and `package.json` (or `requirements.txt` / `pyproject.toml` / `Cargo.toml`) via GitHub Public REST API (`api.github.com`).
   - Automatically detect installed frameworks, libraries, test runners, and folder structure, then populate the compiler state to generate a tailored `AGENTS.md` for that exact codebase.

### Feature B: Smart Context Compiler & AI Enhancer
- **Deterministic Compiler (`src/lib/compiler.ts`):** Pure TypeScript engine that instantaneously compiles user inputs into rich, well-structured Markdown files:
  - `AGENTS.md`: Universal standard (Overview, Tech Stack, Directory Structure, Coding Standards, Commands, Anti-Slop Forbidden Patterns).
  - `CLAUDE.md` & `GEMINI.md`: Tailored agent behavior, tool usage rules, and workflow checkpoints.
  - `.cursor/rules/architecture.mdc`: Frontmatter-formatted Cursor rule file (`description`, `globs`, `alwaysApply`).
  - `PROMPTS.md`: 4 sequential, context-bounded execution prompts (Phase 1: Scaffold & Schema $\rightarrow$ Phase 2: Core Logic $\rightarrow$ Phase 3: UI & Integration $\rightarrow$ Phase 4: Audit & Polish).
- **BYOK AI Enhancement (`src/app/api/enhance/route.ts`):** Optional button *"Enhance with AI"* where users can enter their own Gemini API Key or OpenRouter API Key (stored only in browser `localStorage`) to expand folder architecture, edge cases, and database contracts using `gemini-2.5-flash` or OpenRouter models.

### Feature C: Real-Time "Slop Linter" & Token Counter
- **Slop Linter (`src/lib/linter.ts`):** Live analyzer that scans user descriptions for vague buzzwords (*"modern"*, *"user-friendly"*, *"clean"*, *"fast"*, *"nice UI"*) and calculates a **Context Readiness Score (0–100)** across 3 metrics: *Specificity*, *Guardrail Coverage*, and *UI Precision*, displaying actionable warnings to fix ambiguity.
- **Token Estimator (`src/lib/tokens.ts`):** Real-time token count badge (e.g., `~640 tokens • Optimal for context window`) with visual warning if `AGENTS.md` becomes bloated (> 2,500 tokens).

### Feature D: Split-Screen Live Preview & One-Click Export
- **Left Pane:** Wizard / GitHub Repo Auditor + Slop Linter diagnostics.
- **Right Pane:** Tabbed Markdown editor/previewer (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `architecture.mdc`, `PROMPTS.md`) with syntax-styled monospace view, **Copy File** button, and **"Download Agent Kit (.zip)"** button powered by `JSZip`.

---

## 4. TARGET DIRECTORY STRUCTURE
```text
src/
├── app/
│   ├── api/
│   │   ├── enhance/route.ts      # Optional BYOK Gemini/OpenRouter enhancement endpoint
│   │   └── github/route.ts       # GitHub API proxy/fetcher for repo tree & manifest
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Main split-screen workspace
├── components/
│   ├── wizard/
│   │   ├── WizardForm.tsx        # 4-step Guided Context Extractor
│   │   └── RepoAuditor.tsx       # GitHub URL input & dependency detector
│   ├── preview/
│   │   ├── OutputTabs.tsx        # Multi-file live preview + copy/zip actions
│   │   └── QualityPanel.tsx      # Slop Linter score + Token Counter badge
│   └── SettingsModal.tsx         # BYOK API Key modal (Gemini / OpenRouter)
├── lib/
│   ├── compiler.ts               # Deterministic multi-file Markdown generator
│   ├── githubParser.ts           # Parses package.json / manifests into stack rules
│   ├── linter.ts                 # Vague-word detector & specificity scorer
│   ├── tokens.ts                 # Lightweight BPE-approx token counter
│   └── zipExporter.ts            # JSZip bundle builder
└── types/
    └── spec.ts                   # Strict TypeScript interfaces

```

---

## 5. EXECUTION & VERIFICATION PLAN

1. Initialize Next.js 15+ (App Router, TypeScript, Tailwind) and install `lucide-react` and `jszip`.
2. Implement `src/types/spec.ts` and core engines (`compiler.ts`, `linter.ts`, `tokens.ts`, `zipExporter.ts`) first.
3. Build GitHub Repo Auditor (`githubParser.ts` + API route) and BYOK AI Enhancer (`enhance/route.ts`).
4. Assemble the split-screen dark UI in `page.tsx` with preset templates (e.g., *"Load Example: SaaS MVP"*, *"Load Example: Security CLI"*) so judges can test with one click.
5. Write a comprehensive `README.md` explaining the problem, architecture, local setup, and a `vercel.com/new/clone` button.
6. Run `npx tsc --noEmit` and `npm run build` to guarantee zero TypeScript or build errors before concluding.

```
