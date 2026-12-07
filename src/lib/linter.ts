import type { ArchitectureRuleId, GuardrailId, LintCategory, LintReport, LintWarning, Locale, ProjectSpec, ProjectType } from '@/types/spec';
import { BUZZWORD_RULES } from '@/lib/buzzwords';

const clamp = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const DEFAULT_STACK_BY_TYPE: Record<ProjectType, string[]> = {
  'Web App': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'SQLite / Turso'],
  'Web SaaS': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL / Prisma'],
  'Landing Page': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
  'Mobile App': ['Flutter / Expo', 'TypeScript', 'Supabase'],
  'Desktop / Local Tool': ['Next.js', 'TypeScript', 'Tailwind CSS', 'SQLite / Turso'],
  'API / Backend': ['Python / FastAPI', 'PostgreSQL / Prisma', 'Docker'],
  'CLI / Script': ['TypeScript', 'Node.js'],
  'Browser Extension / Bot': ['TypeScript', 'Node.js', 'Tailwind CSS'],
};

export function lintSpec(spec: ProjectSpec, locale: Locale = 'en'): LintReport {
  const isId = locale === 'id';
  const warnings: LintWarning[] = [];
  const combined = `${spec.projectName} ${spec.coreProblem}`;
  const penalty: Record<LintCategory, number> = { specificity: 0, guardrails: 0, 'ui-precision': 0 };

  for (const rule of BUZZWORD_RULES) {
    const match = combined.match(rule.pattern);
    if (!match) continue;
    const replacement = isId ? rule.replacementId : rule.replacementEn;
    warnings.push({
      id: rule.id,
      term: match[0],
      category: rule.category,
      message: isId ? rule.messageId : rule.messageEn,
      suggestion: isId ? `Ganti "${match[0]}" menjadi "${replacement}".` : `Replace "${match[0]}" with "${replacement}".`,
      autoReplace: { target: match[0], replacement },
    });
    penalty[rule.category] += rule.category === 'specificity' ? 10 : 12;
  }

  const addGap = (id: string, term: string, category: LintCategory, cost: number, msgId: string, msgEn: string, sugId: string, sugEn: string) => {
    penalty[category] += cost;
    warnings.push({ id, term, category, message: isId ? msgId : msgEn, suggestion: isId ? sugId : sugEn });
  };

  if (spec.coreProblem.trim().length < 35) {
    addGap('short-problem', isId ? 'Deskripsi Singkat (<35 kar)' : 'Core Problem (<35 chars)', 'specificity', 25,
      'Deskripsi proyek terlalu pendek sehingga AI mudah mengarang fitur sendiri.',
      'Problem statement is too brief to bound inputs, outputs, and acceptance criteria.',
      'Sebutkan pengguna target, data input/output utama, dan batas ukuran yang jelas.',
      'State the target user, deterministic input/output contract, and measurable constraint.');
  }
  if (spec.techStack.length === 0) {
    addGap('missing-stack', isId ? 'Tech Stack Kosong' : 'Empty Tech Stack', 'specificity', 25,
      'Belum ada teknologi dipilih; AI bisa menginstal framework yang saling bentrok.',
      'No pinned tech stack lets agents hallucinate conflicting libraries.',
      'Pilih minimal 2 teknologi utama (misal Next.js + TypeScript atau FastAPI).',
      'Select at least 2 core runtime and framework technologies.');
  }
  if (spec.entities.length < 2) {
    addGap('missing-entities', isId ? `Entitas Data (${spec.entities.length}/2 min)` : `Domain Entities (${spec.entities.length}/2 min)`, 'specificity', 15,
      'Nama data inti kurang dari 2 sehingga penamaan tabel & tipe rawan beda antar file.',
      'Fewer than 2 named entities leads to invented schema fields across files.',
      'Tambahkan minimal 2–4 nama data utama (contoh: MenuItem, Order, DailyReport).',
      'Define at least 2-4 core domain models (e.g. Workspace, Task, AuditLog).');
  }
  if (spec.guardrails.length < 3) {
    addGap('missing-guardrails', isId ? `Pagar Anti-Slop (${spec.guardrails.length}/3 min)` : `Guardrails (${spec.guardrails.length}/3 min)`, 'guardrails', (3 - spec.guardrails.length) * 20,
      'Aturan pagar anti-slop terlalu sedikit; AI masih bisa meninggalkan kode setengah jadi.',
      'Insufficient anti-slop guardrails leave placeholders and unchecked casts unblocked.',
      'Aktifkan minimal 3 pagar seperti larangan kode dummy dan kunci daftar library.',
      'Enable at least 3 guardrails including placeholder bans and strict typing.');
  }
  if (spec.architectureRules.length < 2) {
    addGap('missing-arch-rules', isId ? `Aturan Kode (${spec.architectureRules.length}/2 min)` : `Architecture Rules (${spec.architectureRules.length}/2 min)`, 'ui-precision', (2 - spec.architectureRules.length) * 20,
      'Aturan arsitektur masih kurang sehingga AI mudah membuat satu file raksasa.',
      'Too few architecture rules allow monolithic files and inconsistent UI structure.',
      'Aktifkan batas ukuran file (<150 baris) dan kontrak tipe data ketat.',
      'Enable modular file limits (<150 LOC) and strict type contracts.');
  }

  const specificityScore = clamp(100 - penalty.specificity);
  const guardrailScore = clamp(100 - penalty.guardrails);
  const uiPrecisionScore = clamp(100 - penalty['ui-precision']);
  const overallScore = Math.round(specificityScore * 0.45 + guardrailScore * 0.3 + uiPrecisionScore * 0.25);
  return { overallScore, specificityScore, guardrailScore, uiPrecisionScore, warnings };
}

export function applyWarningFix(spec: ProjectSpec, warning: LintWarning): ProjectSpec {
  if (warning.autoReplace) {
    const regex = new RegExp(`\\b${escapeRegExp(warning.autoReplace.target)}\\b`, 'i');
    const nextProblem = spec.coreProblem.replace(regex, warning.autoReplace.replacement);
    const nextName = nextProblem === spec.coreProblem ? spec.projectName.replace(regex, warning.autoReplace.replacement) : spec.projectName;
    return { ...spec, projectName: nextName, coreProblem: nextProblem };
  }
  if (warning.id === 'short-problem') {
    const suffix = 'Validates structured inputs with strict schemas, enforces typed error states, and completes core operations within sub-200ms p95 latency.';
    const base = spec.coreProblem.trim();
    return { ...spec, coreProblem: base ? `${base.replace(/\.?$/, '.')} ${suffix}` : suffix };
  }
  if (warning.id === 'missing-stack') {
    return { ...spec, techStack: DEFAULT_STACK_BY_TYPE[spec.archetype] };
  }
  if (warning.id === 'missing-entities') {
    return { ...spec, entities: Array.from(new Set([...spec.entities, 'Workspace', 'RecordItem', 'AuditLog'])).slice(0, 4) };
  }
  if (warning.id === 'missing-guardrails') {
    const core: GuardrailId[] = ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'no-any-casts'];
    return { ...spec, guardrails: Array.from(new Set([...spec.guardrails, ...core])) };
  }
  if (warning.id === 'missing-arch-rules') {
    const core: ArchitectureRuleId[] = ['modular-150', 'strict-types', 'explicit-errors'];
    return { ...spec, architectureRules: Array.from(new Set([...spec.architectureRules, ...core])) };
  }
  return spec;
}
