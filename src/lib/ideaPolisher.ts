import type { ArchitectureRuleId, GuardrailId, Locale, ProjectSpec, ProjectType } from '@/types/spec';
import { BUZZWORD_RULES } from '@/lib/buzzwords';

export interface IdeaPolishOutcome {
  spec: ProjectSpec;
  notes: string[];
  detectedTags: string[];
}

export const SAMPLE_IDEAS: Record<Locale, Array<{ title: string; text: string }>> = {
  id: [
    { title: 'Kasir Kedai Kopi', text: 'Aplikasi web kasir kedai kopi pake Next.js sama SQLite buat catet pesanan, stok biji kopi, dan laporan harian yang keren dan gampang dipakai.' },
    { title: 'Catatan Lokal Offline', text: 'Aplikasi desktop lokal self-hosted untuk catatan markdown dan bookmark kerjaan yang cepat banget tanpa cloud.' },
    { title: 'Bot Telegram Keuangan', text: 'Bot Telegram pakai Python buat catat uang masuk keluar harian, kategori belanja, dan rekap bulanan yang simpel dan rapi.' },
  ],
  en: [
    { title: 'Coffee Shop POS', text: 'A modern coffee shop POS web app using Next.js and SQLite to record orders, track bean stock, and export daily reports with a nice UI.' },
    { title: 'Local Markdown Vault', text: 'A local-first desktop markdown notes and bookmark workspace running on localhost that is fast, clean, and user-friendly.' },
    { title: 'Booking & Schedule SaaS', text: 'A multi-user SaaS booking platform with Supabase for salons to manage services, customer schedules, and reminders.' },
  ],
};

const STACK_MATCHERS: Array<[RegExp, string]> = [
  [/\bnext(?:\.?js)?\b/i, 'Next.js'], [/\breact\b/i, 'React'], [/\b(typescript|ts)\b/i, 'TypeScript'],
  [/\btailwind\b/i, 'Tailwind CSS'], [/\b(vue|nuxt)\b/i, 'Vue / Nuxt'], [/\bsvelte(?:kit)?\b/i, 'SvelteKit'],
  [/\b(python|fastapi)\b/i, 'Python / FastAPI'], [/\b(laravel|php)\b/i, 'Laravel / PHP'], [/\bnode(?:\.?js)?\b/i, 'Node.js'],
  [/\b(postgres(?:ql)?|prisma)\b/i, 'PostgreSQL / Prisma'], [/\b(sqlite|turso)\b/i, 'SQLite / Turso'],
  [/\bsupabase\b/i, 'Supabase'], [/\b(flutter|expo|react native)\b/i, 'Flutter / Expo'],
  [/\bdocker\b/i, 'Docker'], [/\brust\b/i, 'Rust'], [/\b(golang|go)\b/i, 'Go'],
];

const STARTER_STACK: Record<ProjectType, string[]> = {
  'Web App': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'SQLite / Turso'],
  'Web SaaS': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL / Prisma'],
  'Landing Page': ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
  'Mobile App': ['Flutter / Expo', 'TypeScript', 'Supabase'],
  'Desktop / Local Tool': ['Next.js', 'TypeScript', 'Tailwind CSS', 'SQLite / Turso'],
  'API / Backend': ['Python / FastAPI', 'PostgreSQL / Prisma', 'Docker'],
  'CLI / Script': ['TypeScript', 'Node.js'],
  'Browser Extension / Bot': ['TypeScript', 'Node.js', 'Tailwind CSS'],
};

const DOMAIN_PRESETS: Array<{ re: RegExp; entities: string[]; name: string; tag: string }> = [
  { re: /\b(kasir|pos|kopi|kedai|cafe|resto|menu)\b/i, entities: ['Menu', 'Order', 'StockItem', 'DailyReport'], name: 'KopiKasir', tag: 'POS & Inventory' },
  { re: /\b(toko|e-?commerce|jualan|katalog|shop|store|produk)\b/i, entities: ['Product', 'Customer', 'Order', 'Payment'], name: 'TokoOrder', tag: 'Commerce' },
  { re: /\b(booking|jadwal|reservasi|appointment|klinik|salon)\b/i, entities: ['Service', 'Customer', 'Booking', 'Schedule'], name: 'JadwalDesk', tag: 'Booking' },
  { re: /\b(keuangan|uang|finance|invoice|kas|budget|dompet|expense)\b/i, entities: ['Account', 'Transaction', 'Category', 'MonthlyReport'], name: 'KasLedger', tag: 'Finance' },
  { re: /\b(note|notes|catatan|task|todo|bookmark|markdown|vault)\b/i, entities: ['Workspace', 'NoteItem', 'Tag', 'Revision'], name: 'NoteVault', tag: 'Notes & Tasks' },
];

function inferProjectType(lower: string): ProjectType {
  if (/\b(bot|telegram|discord|ekstensi|chrome|extension)\b/.test(lower)) return 'Browser Extension / Bot';
  if (/\b(landing|profil|portofolio|portfolio|blog|company profile)\b/.test(lower)) return 'Landing Page';
  if (/\b(hp|android|ios|mobile|flutter|expo)\b/.test(lower)) return 'Mobile App';
  if (/\b(local|lokal|desktop|self-hosted|openclaw|localhost)\b/.test(lower)) return 'Desktop / Local Tool';
  if (/\b(api|backend|webhook|server|rest)\b/.test(lower)) return 'API / Backend';
  if (/\b(cli|script|terminal|scraper|otomatis)\b/.test(lower)) return 'CLI / Script';
  if (/\b(saas|langganan|multi-user|subscription|tenant)\b/.test(lower)) return 'Web SaaS';
  return 'Web App';
}

function extractExplicitName(raw: string): string | null {
  const named = raw.match(/(?:bernama|namanya|named|called)\s+["']?([A-Za-z][A-Za-z0-9\s-]{1,24})["']?/i);
  if (named) {
    return named[1].trim().split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  }
  const pascal = raw.match(/\b([A-Z][a-z]+[A-Z][A-Za-z0-9]+)\b/);
  return pascal ? pascal[1] : null;
}

export function polishRawIdea(rawIdea: string, current: ProjectSpec, locale: Locale): IdeaPolishOutcome {
  const isId = locale === 'id';
  const trimmed = rawIdea.trim();
  if (!trimmed) {
    return {
      spec: current,
      notes: [isId ? 'Tulis ide aplikasi terlebih dahulu untuk dipoles.' : 'Enter an app idea first to polish it.'],
      detectedTags: [],
    };
  }

  const lower = trimmed.toLowerCase();
  const archetype = inferProjectType(lower);
  const matchedStack = STACK_MATCHERS.filter(([re]) => re.test(trimmed)).map(([, label]) => label);
  const techStack = matchedStack.length > 0 ? Array.from(new Set(matchedStack)) : STARTER_STACK[archetype];
  const domain = DOMAIN_PRESETS.find((d) => d.re.test(lower));
  const entities = domain ? domain.entities : ['User', 'Workspace', 'RecordItem', 'AuditLog'];
  const projectName = extractExplicitName(trimmed) || domain?.name || `${archetype.replace(/[^A-Za-z]/g, '').slice(0, 10)}Studio`;

  let cleaned = trimmed;
  let cleanedCount = 0;
  for (const rule of BUZZWORD_RULES) {
    const globalRe = new RegExp(rule.pattern.source, 'gi');
    if (globalRe.test(cleaned)) {
      cleanedCount += 1;
      cleaned = cleaned.replace(globalRe, isId ? rule.replacementId : rule.replacementEn);
    }
  }

  const boundary = isId
    ? `Validasi skema input ketat untuk entitas (${entities.join(', ')}), penanganan error eksplisit, dan respon aksi di bawah 200ms.`
    : `Enforce strict schema validation for (${entities.join(', ')}), explicit typed error states, and sub-200ms p95 action latency.`;
  const coreProblem = `${cleaned.replace(/[.!?]+$/, '')}. ${boundary}`;

  const architectureRules: ArchitectureRuleId[] = Array.from(new Set<ArchitectureRuleId>([...current.architectureRules, 'modular-150', 'strict-types', 'test-first', 'explicit-errors']));
  const guardrails: GuardrailId[] = Array.from(new Set<GuardrailId>([...current.guardrails, 'ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'no-any-casts']));

  const notes: string[] = [
    isId ? `Tipe proyek terdeteksi: ${archetype} (${domain?.tag ?? 'Umum'}).` : `Detected project type: ${archetype} (${domain?.tag ?? 'General'}).`,
    matchedStack.length > 0
      ? (isId ? `Stack terdeteksi dari teks: ${techStack.join(', ')}.` : `Detected stack from text: ${techStack.join(', ')}.`)
      : (isId ? `Stack pemula disarankan: ${techStack.join(', ')}.` : `Applied starter stack: ${techStack.join(', ')}.`),
    cleanedCount > 0
      ? (isId ? `${cleanedCount} kata kabur diganti menjadi syarat teknis terukur.` : `Replaced ${cleanedCount} vague buzzword(s) with measurable constraints.`)
      : (isId ? 'Batasan validasi, latensi, dan pagar anti-slop ditambahkan.' : 'Appended schema validation, latency budget, and anti-slop guardrails.'),
  ];

  const detectedTags = [archetype, domain?.tag ?? 'Custom Domain', ...techStack.slice(0, 3)];
  return {
    spec: { ...current, projectName, coreProblem, archetype, techStack, entities, architectureRules, guardrails, directoryHints: [] },
    notes,
    detectedTags,
  };
}
