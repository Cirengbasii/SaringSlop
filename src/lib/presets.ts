import type { ArchitectureRuleId, GuardrailId, PresetTemplate, ProjectSpec } from '@/types/spec';

export const STACK_OPTIONS: string[] = [
  'Next.js', 'React', 'TypeScript', 'Tailwind CSS',
  'Vue / Nuxt', 'SvelteKit', 'Python / FastAPI', 'Laravel / PHP',
  'Node.js', 'PostgreSQL / Prisma', 'SQLite / Turso', 'Supabase',
  'Flutter / Expo', 'Docker', 'Rust', 'Go',
];

export const ARCH_RULE_OPTIONS: { id: ArchitectureRuleId; label: string; labelId: string; detail: string; detailId: string }[] = [
  { id: 'modular-150', label: 'Modular Files (<150 LOC)', labelId: 'File Ringkas (<150 Baris)', detail: 'Split components and services under 150 lines per file.', detailId: 'Pecah file komponen dan logika agar maksimal 150 baris per file.' },
  { id: 'strict-types', label: 'Strict Type Contracts', labelId: 'Tipe Data Ketat', detail: 'Enforce strict compiler checks with explicit I/O interfaces.', detailId: 'Wajibkan tipe input/output eksplisit agar bug terdeteksi lebih awal.' },
  { id: 'test-first', label: 'Verification & Test-First', labelId: 'Tes Otomatis Wajib', detail: 'Pair core domain modules with deterministic unit test assertions.', detailId: 'Sertakan unit test pada logika inti sebelum fitur dianggap selesai.' },
  { id: 'no-ui-bloat', label: 'Zero UI Bloat', labelId: 'Anti UI Ramai / Norak', detail: 'Use fixed design tokens and avoid decorative gradients or animation noise.', detailId: 'Pakai jarak & warna konsisten tanpa gradasi neon atau animasi berlebihan.' },
  { id: 'explicit-errors', label: 'Explicit Error Taxonomy', labelId: 'Pesan Error Jelas', detail: 'Return typed error codes and actionable messages instead of silent catches.', detailId: 'Tampilkan kode dan pesan error yang jelas, jangan telan error diam-diam.' },
  { id: 'immutable-state', label: 'Immutable State Flow', labelId: 'Alur Data Stabil', detail: 'Keep pure transformations deterministic without hidden in-place mutations.', detailId: 'Hindari perubahan data acak di tempat agar hasil fungsi selalu konsisten.' },
];

export const GUARDRAIL_OPTIONS: { id: GuardrailId; label: string; labelId: string; detail: string; detailId: string }[] = [
  { id: 'ban-placeholders', label: 'Ban Placeholders & Stubs', labelId: 'Larang Kode Setengah Jadi', detail: 'Forbid unimplemented stub markers, dummy filler copy, or mock shortcuts.', detailId: 'Dilarang meninggalkan komentar stub, teks dummy, atau fungsi kosong.' },
  { id: 'enforce-error-boundaries', label: 'Enforce Error Boundaries', labelId: 'Tangani Gagal & Offline', detail: 'Handle network, validation, and runtime failures with explicit UI or API fallbacks.', detailId: 'Sediakan tampilan aman saat jaringan gagal, input salah, atau crash.' },
  { id: 'lock-dep-versions', label: 'Lock Dependency Scope', labelId: 'Kunci Daftar Library', detail: 'Do not install unapproved packages or rewrite lockfiles without justification.', detailId: 'AI dilarang instal library tambahan di luar stack tanpa izin pengguna.' },
  { id: 'explicit-folder-tree', label: 'Strict Folder Boundaries', labelId: 'Batas Folder Ketat', detail: 'Keep domain logic, schemas, and presentation isolated in defined directories.', detailId: 'Pisahkan file UI, logika bisnis, dan tipe data ke folder masing-masing.' },
  { id: 'no-any-casts', label: 'Zero Unchecked `any`', labelId: 'Tanpa Bypass Tipe `any`', detail: 'Prohibit unchecked type casts and compiler ignore suppressions across the codebase.', detailId: 'Larang penggunaan `any` atau komentar pengabaian compiler.' },
  { id: 'deterministic-fallbacks', label: 'Deterministic Fallbacks', labelId: 'Cadangan Saat API Gagal', detail: 'Ensure offline or external-API failures degrade gracefully with predictable output.', detailId: 'Pastikan fitur tetap memberi keluaran aman saat layanan luar sedang mati.' },
];

export const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    id: 'web-pos',
    label: 'Coffee Shop POS',
    labelId: 'Kasir Kedai Kopi',
    badge: 'Web App',
    description: 'Coffee shop POS & bean inventory web app with daily CSV sales reports.',
    descriptionId: 'Aplikasi web kasir & stok biji kopi dengan rekap laporan penjualan CSV harian.',
    spec: {
      projectName: 'KopiKasir',
      coreProblem: 'Baristas record coffee orders, track roasted bean inventory in grams, calculate cash/QRIS totals with tax, and export end-of-day CSV sales reports in under 200ms per transaction.',
      archetype: 'Web App',
      techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'SQLite / Turso'],
      aesthetic: 'Linear-like Precision',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'no-ui-bloat', 'explicit-errors'],
      guardrails: ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'no-any-casts'],
      entities: ['MenuItem', 'Order', 'OrderLine', 'StockItem', 'DailyReport'],
      directoryHints: ['src/app', 'src/components', 'src/lib/pos', 'src/types', 'prisma'],
    },
  },
  {
    id: 'local-studio',
    label: 'Local Note Vault',
    labelId: 'Catatan Lokal Offline',
    badge: 'Local Tool',
    description: 'Local-first self-hosted markdown notes & bookmark manager running on localhost.',
    descriptionId: 'Aplikasi catatan markdown & bookmark pribadi lokal di localhost tanpa cloud.',
    spec: {
      projectName: 'NoteVault Local',
      coreProblem: 'Solo builders organize local markdown notes and web bookmarks on localhost with instant full-text search, bidirectional tags, and filesystem sync with zero cloud telemetry.',
      archetype: 'Desktop / Local Tool',
      techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'SQLite / Turso'],
      aesthetic: 'Minimalist Dark',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'explicit-errors', 'immutable-state'],
      guardrails: ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'deterministic-fallbacks'],
      entities: ['VaultFolder', 'NoteDocument', 'Bookmark', 'Tag', 'SearchIndex'],
      directoryHints: ['src/app', 'src/components', 'src/lib/vault', 'src/types', 'data'],
    },
  },
  {
    id: 'saas-mvp',
    label: 'SaaS MVP',
    labelId: 'SaaS B2B Invoice',
    badge: 'Web SaaS',
    description: 'B2B invoice reconciliation workspace with strict ledger matching and audit trail.',
    descriptionId: 'Workspace rekonsiliasi invoice B2B dengan pencocokan mutasi bank dan log audit.',
    spec: {
      projectName: 'LedgerFlow',
      coreProblem: 'B2B finance teams reconcile CSV bank statements against issued invoices with deterministic tolerance rules, duplicate detection, and exportable month-end audit logs under 200ms per 5,000-row batch.',
      archetype: 'Web SaaS',
      techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL / Prisma'],
      aesthetic: 'Linear-like Precision',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'no-ui-bloat', 'explicit-errors'],
      guardrails: ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'no-any-casts'],
      entities: ['Workspace', 'Invoice', 'BankTransaction', 'ReconciliationMatch', 'AuditEntry'],
      directoryHints: ['src/app', 'src/components', 'src/lib/reconciler', 'src/types', 'prisma'],
    },
  },
  {
    id: 'fastapi-service',
    label: 'FastAPI Service',
    labelId: 'API Webhook FastAPI',
    badge: 'API / Backend',
    description: 'Idempotent webhook ingestion service with HMAC verification and dead-letter replay.',
    descriptionId: 'Layanan backend webhook idempoten dengan verifikasi HMAC dan antrean retry.',
    spec: {
      projectName: 'PulseQueue',
      coreProblem: 'Payment platforms ingest third-party webhooks with HMAC-SHA256 signature verification, 24-hour idempotency keys, exponential backoff retries, and manual dead-letter queue replay endpoints.',
      archetype: 'API / Backend',
      techStack: ['Python / FastAPI', 'PostgreSQL / Prisma', 'Docker'],
      aesthetic: 'Clean Docs',
      architectureRules: ['modular-150', 'strict-types', 'test-first', 'explicit-errors', 'immutable-state'],
      guardrails: ['ban-placeholders', 'enforce-error-boundaries', 'lock-dep-versions', 'explicit-folder-tree', 'deterministic-fallbacks'],
      entities: ['WebhookEndpoint', 'DeliveryEvent', 'IdempotencyKey', 'RetryAttempt', 'DeadLetterRecord'],
      directoryHints: ['app/api', 'app/services', 'app/models', 'app/workers', 'tests'],
    },
  },
  {
    id: 'slop-demo',
    label: 'Slop Demo',
    labelId: 'Demo Prompt Kabur',
    badge: 'Linter Demo',
    description: 'Intentionally vague bilingual prompt to test SaringSlop warnings and 1-click fixes.',
    descriptionId: 'Prompt contoh yang sengaja kabur (ID + EN) untuk tes Slop Linter & perbaikan 1-klik.',
    spec: {
      projectName: 'NovaApp',
      coreProblem: 'Bikin aplikasi web modern, keren, bagus, cepat, dan mudah digunakan dengan nice UI',
      archetype: 'Web App',
      techStack: ['Next.js', 'Tailwind CSS'],
      aesthetic: 'Minimalist Dark',
      architectureRules: ['strict-types'],
      guardrails: ['ban-placeholders'],
      entities: ['User'],
      directoryHints: [],
    },
  },
];

export const DEFAULT_SPEC: ProjectSpec = PRESET_TEMPLATES[0].spec;
