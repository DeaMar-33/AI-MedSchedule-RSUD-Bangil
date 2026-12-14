# MedSchedule AI — RSUD Bangil

## Penjelasan Aplikasi

**MedSchedule AI — RSUD Bangil** adalah aplikasi web statis yang mengintegrasikan portal direktori jadwal dokter poliklinik RSUD Bangil dengan asisten virtual berbasis Kecerdasan Buatan (AI). Aplikasi ini dibuat untuk mengatasi masalah informasi jadwal praktik dokter yang sering tersebar di berbagai poster atau gambar sehingga sulit dicari secara cepat oleh pasien maupun petugas layanan.

Secara teknis, aplikasi ini berjalan **100% statis tanpa koneksi database eksternal** (tanpa MySQL, PostgreSQL, atau SQLite). Data 30 dokter poliklinik bersumber dari satu konfigurasi terpusat di [`assets/js/config.js`](assets/js/config.js), sedangkan riwayat percakapan, pengaturan, akun admin, dan daftar pengajuan perubahan shift disimpan secara lokal di `localStorage` browser. Permintaan AI dikirim melalui Netlify Serverless Function ([`netlify/functions/chat.mjs`](netlify/functions/chat.mjs)) ke **OpenRouter API**, dengan mekanisme fallback langsung dari browser jika dijalankan pada server statis lokal.

**Batasan Aplikasi:**
- Jadwal berlaku setiap hari; poster jadwal hanya contoh (`assets/img/posters/`). Data jadwal dokter bersifat statis dan belum terhubung langsung dengan sistem SIMRS atau antrean resmi RSUD Bangil.
- Autentikasi admin masih berbasis browser (`localStorage` dengan SHA-256 + *salt*) dan cocok untuk demo UAS, bukan untuk sistem produksi rumah sakit. Pemindahan sesi ke cookie `HttpOnly` dan login *server-side* penuh dicatat sebagai pengembangan lanjutan.

---

## Manfaat

1. **Bagi Pasien & Pengunjung RSUD Bangil:** Memudahkan pencarian jadwal praktik dokter spesialis berdasarkan nama dokter, poliklinik, kategori layanan, hari praktik, serta berkonsultasi cepat melalui asisten AI berbahasa Indonesia.
2. **Bagi Bagian Pelayanan Medis / Admin Jadwal:** Menyediakan pencatatan **Pengajuan Perubahan Shift Dokter** secara terstruktur yang dapat langsung diekspor ke format Markdown (`.md`) bersama riwayat konsultasi.
3. **Bagi Pengembang & Pembelajaran Integrasi AI:** Menjadi referensi implementasi arsitektur *stateless AI web app* yang menerapkan *single source of truth* untuk *system prompt*, *scope guard* dua lapis (client & server), *rate limiting*, dan *model fallback* otomatis.

---

## Fitur Utama

- **Direktori 30 Dokter Poliklinik RSUD Bangil:** Pencarian cepat berdasarkan nama/klinik, filter 7 kategori spesialisasi, tampilan hari praktik & masa berlaku jadwal, serta modal profil dokter dengan foto asli.
- **Asisten Virtual MedSchedule AI (OpenRouter):** Menjawab pertanyaan jadwal praktik dokter menggunakan konteks *system prompt* yang dibangun otomatis dari `doctorsDirectory`, dilengkapi batas input 1.000 karakter dan *scope guard* medis.
- **Pengajuan Perubahan Shift Dokter:** Form pencatatan tukar shift/cuti (nama dokter, poliklinik, tanggal asal, tanggal/jam pengganti, alasan) yang tersimpan di `localStorage`, dapat dihapus, dan ikut terekspor ke file `.md`.
- **Setup Awal & Autentikasi Admin:** Halaman [`login.html`](login.html) mendukung pembuatan akun admin pertama di browser (*hashed* SHA-256 + *salt*) tanpa kredensial *hardcoded* di kode sumber.
- **Mode Terang & Mode Gelap + Ekspor Markdown:** Antarmuka medis datar (*flat*) dengan toggle Light/Dark Mode serta ekspor riwayat chat & pengajuan shift ke `.md`.

---

## Teknologi AI

Aplikasi ini menggunakan **OpenRouter Chat Completions API** melalui [`netlify/functions/chat.mjs`](netlify/functions/chat.mjs) dengan daftar model gratis cepat (`FAST_FREE_MODELS`):

1. `google/gemma-4-26b-a4b-it:free` *(model default, `temperature: 0.3`, `max_tokens: 700`)*
2. `nvidia/nemotron-3.5-lightning:free` *(fallback 1)*
3. `openrouter/free` *(fallback 2)*

**Alasan Pemilihan & Mekanisme Fallback:** Model-model pada `FAST_FREE_MODELS` dipilih karena gratis (*free tier*) dan memiliki latensi rendah sehingga aman dari batas timeout 8,5 detik pada serverless function Netlify. Jika model utama gagal, timeout, atau mengembalikan respons kosong, server otomatis mencoba model berikutnya dalam daftar hingga mendapatkan jawaban yang valid.

> **Catatan Arsip Workflow n8n:** File [`workflow/medschedule-rsud-bangil-n8n.json`](workflow/medschedule-rsud-bangil-n8n.json) disimpan hanya sebagai **arsip** eksperimen workflow n8n dan **tidak** dipanggil oleh aplikasi web aktif saat ini.

---

## Arsitektur & Alur Kerja (Workflow)

```mermaid
flowchart TD
    A["Pengguna (index.html + app.js)"] -->|"Validasi <= 1000 char & Scope Guard Client"| B{"Lolos Scope?"}
    B -->|"Tidak"| C["Pesan Penolakan Sopan (scope-guard)"]
    B -->|"Ya"| D["POST /.netlify/functions/chat (+ Bearer Token)"]
    D --> E["Netlify Function: Auth + Rate Limit + Validasi + Scope Guard Server"]
    E -->|"Valid"| F["OpenRouter API (FAST_FREE_MODELS + Fallback)"]
    D -->|"404 di Server Lokal"| G["Fallback: OpenRouter Langsung dari Browser"]
    F --> H["Render Markdown Aman (Anti-XSS) & Simpan ke localStorage"]
    G --> H
```

---

## Struktur Folder Proyek

```text
UAS-AI-MedSchedule-RSUD-Bangil/
├── index.html                                  # Halaman utama portal & asisten AI
├── login.html                                  # Setup awal & login admin
├── netlify.toml                                # Konfigurasi publish & Netlify Functions
├── package.json                                # Script check & unit test (node:test)
├── .env.example                                # Contoh variabel lingkungan
├── README.md                                   # Dokumentasi proyek
├── assets/
│   ├── css/style.css                           # Styling tema medis (Light & Dark Mode)
│   ├── img/                                    # Logo RSUD Bangil & 30 foto dokter
│   └── js/
│       ├── config.js                           # Sumber tunggal data dokter & buildSchedulePrompt()
│       ├── auth.js                             # Layanan autentikasi & hashing SHA-256 + salt
│       └── app.js                              # Kontroler direktori, shift, chat AI, & ekspor
├── netlify/functions/
│   └── chat.mjs                                # Serverless proxy OpenRouter (auth, whitelist, rate limit)
├── tests/
│   ├── app.test.mjs                            # Unit test helper client & prompt builder
│   ├── auth.test.mjs                           # Unit test setup admin, login, & ganti password
│   └── chat.test.mjs                           # Unit test auth, whitelist model, validasi, & rate limit
└── workflow/
    └── medschedule-rsud-bangil-n8n.json        # Arsip export workflow n8n (tidak aktif di aplikasi)
```

---

## Panduan Menjalankan di Server Lokal

> Jalankan melalui server HTTP lokal (bukan `file://`) karena aplikasi menggunakan ES Modules (`<script type="module">`).

### 1. Menggunakan PHP Built-in Server atau Live Server
```bash
php -S localhost:8000
```
Atau klik kanan `index.html` di VS Code → **Open with Live Server**.

### 2. Langkah Pertama Setelah Dibuka
1. Buka `http://localhost:8000` (akan diarahkan ke `login.html`).
2. Pada kunjungan pertama, buat akun admin lokal Anda (username min. 3 karakter, password min. 6 karakter).
3. Jika menjalankan dengan Netlify Function, isi **Token Akses Server** sesuai `ADMIN_ACCESS_TOKEN`. Jika hanya menjalankan server statis lokal tanpa `netlify dev`, buka tombol **Pengaturan** setelah login untuk memasukkan OpenRouter API Key.

### 3. Menjalankan Pengujian (Opsional)
```bash
npm run check
npm test
```

---

## Panduan Push ke GitHub & Deploy ke Netlify

### 1. Push ke GitHub (Aman Tanpa `.env`)
Selalu pilih file secara spesifik dan periksa `git status` sebelum commit agar `.env` tidak pernah ikut terunggah:
```bash
git status
git add index.html login.html netlify.toml package.json README.md .env.example .gitignore assets/ netlify/ tests/ workflow/
git status
git commit -m "feat: lengkapi keamanan, pengajuan shift, pengujian, dan dokumentasi UAS"
git push -u origin main
```

### 2. Deploy ke Netlify
1. Hubungkan repository GitHub ke [Netlify](https://app.netlify.com/) dengan **Publish directory** `.` dan tanpa build command.
2. Pada **Site settings → Environment variables**, atur:
   - `OPENROUTER_API_KEY`: API key OpenRouter aktif Anda.
   - `OPENROUTER_MODEL`: `google/gemma-4-26b-a4b-it:free`
   - `ADMIN_ACCESS_TOKEN`: **Wajib, minimal 16 karakter.** Tanpa variabel ini, endpoint `/.netlify/functions/chat` akan menolak semua request (*fail-closed*, HTTP 503).

---

## Dokumentasi Antarmuka

Antarmuka aplikasi terdiri atas halaman setup/login admin (`login.html`), tab **Direktori Jadwal Dokter** (pencarian, filter kategori, kartu 30 dokter, modal profil dokter, dan form **Pengajuan Perubahan Shift**), serta tab **Tanya MedSchedule AI** (pertanyaan cepat, riwayat percakapan Markdown, ekspor `.md`, dan mode gelap/terang).

---

## Screenshot Aplikasi

Seluruh tangkapan layar dan video demo tersimpan di folder `screenshot&demo/`:

- **Login Admin (`login.html`):** `![Login Admin](screenshot&demo/register&login.png)`
- **Tampilan Awal Direktori Dokter (`index.html`):** `![Tampilan Awal](screenshot&demo/tampilan%20awal.png)`
- **Mode Terang & Mode Gelap:** `![Mode Terang](screenshot&demo/mode%20terang.png)` · `![Mode Gelap](screenshot&demo/mode-gelap.png)`
- **Pengaturan API OpenRouter & Ganti Password:** `![Pengaturan API](screenshot&demo/api%20open%20router.png)` · `![Ganti Password](screenshot&demo/ganti%20password.png)`
- **Uji Konsultasi MedSchedule AI & Scope Guard:** `![Uji Tanya AI](screenshot&demo/Tes1.png)` · `![Uji Out of Context](screenshot&demo/oot(OutOfContext).png)`

---

## Video Demo

- **File Lokal:** [`screenshot&demo/vidiodemo.mp4`](screenshot&demo/vidiodemo.mp4)
