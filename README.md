<div align="center">
  
<img src="./public/logo.svg" alt="SaringSlop Logo" width="88" height="88" />
      <h1>SaringSlop</h1>
      
  <br /><br />

  <p>
    <img src="https://img.shields.io/badge/Local--First-127.0.0.1%3A3000-0F766E?style=for-the-badge&logo=gnubash&logoColor=white" alt="Local First" />
    <img src="https://img.shields.io/badge/9Router-localhost%3A20128-8B5CF6?style=for-the-badge" alt="9Router Support" />
    <img src="https://img.shields.io/badge/Bilingual-ID%20%7C%20EN-D2F159?style=for-the-badge&labelColor=18191C" alt="Indonesian & English" />
    <img src="https://img.shields.io/badge/License-MIT-18191C?style=for-the-badge" alt="MIT License" />
  </p>

  <h3>Local-First Self-Hosted Studio untuk Menyaring "AI Slop" Sebelum Mulai Ngoding</h3>
  <p><em>Jalan 100% di komputermu sendiri (mirip OpenClaw, Hermes, &amp; 9Router) — tanpa login, tanpa upload kode ke cloud, ramah pemula, dan siap pakai dalam hitungan detik.</em></p>
</div>

---

## Apa itu SaringSlop?

Kalau kamu sering pakai **Cursor, Claude Code, Antigravity, Windsurf, atau GitHub Copilot**, pasti pernah ngalamin hasil *vibe coding* yang ujung-ujungnya berantakan: warna neon pasaran, file bengkak ratusan baris, komentar yang belum selesai, atau AI ngarang struktur tabel sendiri.

Biasanya biang keroknya sederhana: **instruksi awalnya masih rancu** (*"bikin web modern, keren, cepat, dan mudah digunakan"*).

**SaringSlop** adalah **Local-First Self-Hosted Web Studio** yang jalan di komputermu (`http://127.0.0.1:3000`). Tampilannya lewat browser, tapi mesinnya jalan langsung di laptop/PC kamu sehingga bisa:

- Menangkap kata-kata rancu (Bahasa Indonesia & Inggris) lalu memperbaikinya jadi aturan jelas.
- **Scan folder proyek langsung di harddisk kamu** (`D:\proyek-ku` atau `~/projects/app`) tanpa upload ke mana-mana.
- **Menulis 8 file instruksi AI langsung ke folder proyekmu** dengan satu klik, atau ekspor jadi `.zip`.
- Tersambung opsional ke **9Router lokal (`localhost:20128/v1`)**, **Ollama**, **Gemini**, **OpenRouter**, **Claude**, **OpenAI**, **Groq / DeepSeek**.

<p align="center">
  <img src="./public/docs/workflow-diagram.svg" alt="SaringSlop Workflow" width="100%" />
</p>

---

## Fitur Utama

| Fitur | Kegunaan untuk Pemula & Developer |
| --- | --- |
| **Switch Bahasa `ID` / `EN`** | Semua menu, label, aturan, dan panduan bisa diganti langsung antara Bahasa Indonesia santai dan English. |
| **Sulap Ide Mentah *(Idea Polisher)*** | Bingung istilah teknis? Ketik ide pakai bahasa sehari-hari (misal: *"web kasir kedai kopi pake Next.js"*), otomatis diubah jadi spesifikasi rapi + rekomendasi tabel data. |
| **8 Jenis Proyek Lengkap** | Mendukung **Web App**, **Web SaaS**, **Landing Page**, **Aplikasi HP (Mobile)**, **Tool Lokal / Self-Hosted**, **API / Backend**, **CLI / Script**, dan **Ekstensi Browser / Bot**. |
| **Scan & Pasang ke Folder Lokal** | Baca struktur & manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `composer.json`) langsung dari folder PC kamu, lalu pasang file hasilnya langsung ke folder tersebut. |
| **Cek Repo GitHub Publik** | Tempel URL repo GitHub publik (`owner/repo`) untuk langsung membuatkan aturan koding sesuai kode yang sudah ada. |
| **Pemeriksa Kata Rancu *(ID + EN)*** | Mendeteksi 28 kata ambigu (*modern, clean, fast, keren, bagus, canggih, simpel, mudah digunakan*, dll.) + tombol **Perbaiki** sekali klik. |
| **8 File Instruksi AI Sekaligus** | Menghasilkan `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/architecture.mdc`, `.windsurfrules`, `.github/copilot-instructions.md`, `PROMPTS.md` (4 tahap), dan `TASKLIST.md`. |
| **FAQ & Panduan Pemula di Dalam App** | Penjelasan fungsi tiap file dan langkah pakai langsung dari menu **FAQ & Panduan**. |

---

## Koneksi 9Router & Multi-Provider AI

Mesin utama SaringSlop bekerja **100% offline tanpa API key**. Kalau kamu ingin AI ikut memperkaya *edge cases* dan kontrak error, tinggal sambungkan ke proxy lokal atau provider favoritmu:

<p align="center">
  <img src="./public/docs/providers-strip.svg" alt="Supported Local and Cloud AI Providers" width="100%" />
</p>

### Cara Cepat Sambungkan ke 9Router Lokal
1. Jalankan **9Router** di komputermu (default di `http://localhost:20128/v1`):
   ```bash
   npm install -g 9router
   9router
   ```
2. Di SaringSlop, klik **Setup 9Router / AI** di pojok kiri bawah sidebar.
3. Pilih **9Router (Local Gateway)** lalu klik **Tes Koneksi & Ambil Model** — daftar model/combo aktif di 9Router kamu otomatis muncul dan tinggal diklik!

---

## Cara Menjalankan di Lokal (Seperti OpenClaw / 9Router)

Butuh **Node.js 18+**. Tidak butuh database, tidak butuh akun, tidak perlu `.env`.

```bash
git clone https://github.com/Cirengbasii/SaringSlop.git
cd SaringSlop
npm install
npm run studio
```

Atau di **Windows**, cukup klik dua kali file [`start-local.bat`](./start-local.bat) — browser otomatis terbuka ke **`http://127.0.0.1:3000`**.

> **Tips:** Kalau mau pakai mode produksi lokal yang lebih ringan setelah clone, jalankan `npm run build` sekali, lalu selanjutnya `npm run studio` akan otomatis memakai hasil build lokal!

### Perintah Tambahan

```bash
npm run dev         # Mode development lokal (127.0.0.1:3000)
npm run studio      # Launcher lokal SaringSlop (CLI banner + localhost)
npm run typecheck   # Cek TypeScript strict
npm run lint        # Cek ESLint
npm run build       # Build produksi lokal
```

---

## FAQ Singkat

<details>
<summary><strong>Ini web app cloud atau aplikasi lokal?</strong></summary>
<br />
Ini <strong>Local-First Self-Hosted Studio</strong> (konsep yang sama dengan OpenClaw, Hermes, atau 9Router). UI-nya dibuka di browser <code>127.0.0.1:3000</code>, tapi seluruh proses scan folder, kompilasi, dan penyimpanan draft berjalan lokal di komputermu.
</details>

<details>
<summary><strong>Apakah wajib punya API key berbayar?</strong></summary>
<br />
Tidak! Semua fitur utama (Wizard 4 langkah, Sulap Ide Mentah, Pemeriksa Kata Rancu, Scan & Pasang Folder Lokal, Audit GitHub, dan ekspor <code>.zip</code>) jalan 100% gratis tanpa API key.
</details>

<details>
<summary><strong>Setelah file dipasang ke folder proyek, langkah selanjutnya apa?</strong></summary>
<br />
Buka folder proyek kamu di Cursor, Claude Code, Windsurf, VS Code Copilot, atau Antigravity. IDE/Agent akan otomatis membaca file aturan (<code>AGENTS.md</code>, <code>CLAUDE.md</code>, <code>.cursor/rules/architecture.mdc</code>, dll.), lalu tinggal copy-paste <strong>Fase 1</strong> dari <code>PROMPTS.md</code> ke chat AI kamu.
</details>

---

## Lisensi

Open-source di bawah lisensi [MIT](./LICENSE). Bebas dipakai, dimodifikasi, dan dibagikan.
