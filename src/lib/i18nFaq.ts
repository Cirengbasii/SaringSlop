import type { Locale } from '@/types/spec';
import { FAQ_EN } from '@/lib/i18nFaqEn';

export type FaqCategory = 'all' | 'local' | 'files' | 'providers' | 'beginner';

export interface FaqEntry {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  question: string;
  answer: string;
}

export interface FaqCopyBundle {
  title: string;
  subtitle: string;
  stepsTitle: string;
  quickSteps: Array<{ step: string; title: string; desc: string; tone: string }>;
  categories: Array<{ id: FaqCategory; label: string }>;
  items: FaqEntry[];
}

const FAQ_ID: FaqCopyBundle = {
  title: 'FAQ & Panduan Pemula',
  subtitle: 'Penjelasan santai tentang apa itu SaringSlop, fungsi tiap fitur, dan cara pakainya di komputermu.',
  stepsTitle: 'Cara Pakai dalam 3 Langkah Singkat',
  quickSteps: [
    { step: '01', title: 'Tulis Ide / Scan Folder', desc: 'Ketik ide santai di Sulap Ide Mentah, isi 4 langkah proyek, atau scan folder proyek yang sudah ada di PC kamu.', tone: 'bg-[#FFF1EB]' },
    { step: '02', title: 'Saring Kata Rancu', desc: 'Klik tombol Perbaiki di Pemeriksa Kata Rancu supaya AI tidak menebak-nebak desain atau membuat kode setengah jadi.', tone: 'bg-[#FEF9C3]' },
    { step: '03', title: 'Pasang ke Proyekmu', desc: 'Klik Pasang ke Folder (langsung masuk ke direktori proyek lokal!) atau Unduh .zip, lalu buka proyek di Cursor / Claude / Gemini.', tone: 'bg-[#E8FBF6]' },
  ],
  categories: [
    { id: 'all', label: 'Semua' },
    { id: 'local', label: 'Kenapa Lokal?' },
    { id: 'files', label: 'Fungsi 8 File' },
    { id: 'providers', label: '9Router & AI' },
    { id: 'beginner', label: 'Tips Pemula' },
  ],
  items: [
    {
      id: 'what-is',
      category: 'local',
      question: 'Sebenarnya SaringSlop itu aplikasi apa? Bedanya sama web biasa apa?',
      answer: 'SaringSlop adalah Local-First Self-Hosted Studio—mirip seperti OpenClaw, Hermes, atau 9Router. Tampilannya memang dibuka lewat browser (localhost:3000), tapi mesinnya jalan 100% di komputermu sendiri. Karena jalan lokal, SaringSlop bisa langsung scan folder proyek di harddisk kamu dan menulis file aturan AI tanpa upload kode ke cloud atau bikin akun.',
    },
    {
      id: 'what-is-slop',
      category: 'beginner',
      question: 'Apa itu "AI Slop" dan kenapa hasil vibe coding sering berantakan?',
      answer: 'AI Slop adalah kode atau tampilan generik yang asal jadi—misalnya penuh warna ungu neon pasaran, file membengkak 800 baris, komentar yang belum selesai, atau tabel database ngarang. Itu terjadi karena prompt awal terlalu samar (seperti "bikin web modern, keren, cepat"). SaringSlop mengubah ide mentah jadi aturan teknis yang tegas sebelum AI mulai ngoding.',
    },
    {
      id: 'file-diff',
      category: 'files',
      question: 'Apa beda 8 file yang dihasilkan SaringSlop?',
      answer: 'Masing-masing tool coding AI membaca file berbeda otomatis saat kamu buka proyek: AGENTS.md (standar umum Codex/OpenCode/Cursor), CLAUDE.md (Claude Code CLI), GEMINI.md (Gemini CLI & Antigravity), .cursor/rules/architecture.mdc (Cursor IDE), .windsurfrules (Windsurf), dan .github/copilot-instructions.md (VS Code Copilot). PROMPTS.md berisi 4 prompt bertahap siap copy-paste, dan TASKLIST.md adalah checklist progres kerja AI.',
    },
    {
      id: 'how-to-apply',
      category: 'files',
      question: 'Setelah file selesai dibuat, cara memakainya gimana?',
      answer: 'Paling gampang: buka menu Folder Lokal di sidebar, masukkan path folder proyek kamu (misal D:\\proyek-kasir), lalu klik Pasang ke Folder. Semua file otomatis ditaruh di tempat yang benar. Setelah itu buka folder tersebut di Cursor / Antigravity / Claude Code, lalu copy-paste Fase 1 dari PROMPTS.md ke chat AI kamu.',
    },
    {
      id: 'need-api-key',
      category: 'providers',
      question: 'Apakah wajib punya API key berbayar supaya SaringSlop bisa dipakai?',
      answer: 'Tidak wajib sama sekali! Mesin kompilasi utama, Pemeriksa Kata Rancu, Sulap Ide Mentah, Scan Folder Lokal, dan ekspor .zip bekerja 100% offline & gratis tanpa API key. Koneksi AI hanya fitur tambahan kalau kamu mau memperdalam edge-case proyekmu.',
    },
    {
      id: 'connect-9router',
      category: 'providers',
      question: 'Bagaimana cara menyambungkan SaringSlop ke 9Router atau Ollama lokal?',
      answer: 'Jalankan 9Router di komputermu (default di http://localhost:20128/v1) atau Ollama (http://localhost:11434/v1). Buka menu Setup 9Router / AI di pojok kiri bawah, pilih 9Router, lalu klik "Tes Koneksi & Ambil Model". Daftar model/combo dari 9Router langsung muncul dan bisa diklik tanpa repot.',
    },
    {
      id: 'token-limit',
      category: 'beginner',
      question: 'Kenapa ada peringatan "Ukuran Memori AI (Token)" kalau lebih dari 2.500 token?',
      answer: 'File aturan seperti AGENTS.md dibaca ulang oleh AI di hampir setiap percakapan. Kalau kepanjangan (>2.500 token), AI justru cepat lupa instruksi penting dan boros kuota token. SaringSlop menjaga file aturanmu tetap padat, ringkas, dan fokus.',
    },
    {
      id: 'idea-polisher',
      category: 'beginner',
      question: 'Saya masih pemula dan bingung istilah teknis—mulai dari fitur mana dulu?',
      answer: 'Mulai dari menu "Sulap Ide Mentah"! Cukup ketik bahasa sehari-hari seperti "mau bikin web catatan keuangan warung" lalu klik Sulap Jadi Spesifikasi. SaringSlop otomatis memilihkan jenis proyek, stack yang cocok, contoh tabel data, dan membersihkan kata rancu.',
    },
  ],
};

export function getFaqBundle(locale: Locale): FaqCopyBundle {
  return locale === 'id' ? FAQ_ID : FAQ_EN;
}
