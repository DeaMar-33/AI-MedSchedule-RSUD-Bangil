# MedSchedule AI — RSUD Bangil

Aplikasi web **MedSchedule AI — RSUD Bangil** adalah asisten virtual berbasis Artificial Intelligence untuk menyajikan informasi jadwal praktik dokter poliklinik RSUD Bangil secara *real-time* serta membantu pengajuan perubahan jadwal/shift dokter.

Aplikasi ini bersifat **statis / stateless tanpa database eksternal** (tidak menggunakan MySQL, PostgreSQL, atau SQLite). Seluruh riwayat percakapan, `sessionId`, tema, dan pengaturan endpoint disimpan secara lokal di `localStorage` browser.

---

## Fitur Utama

- **Desain UI Simple Flat Modern Kedokteran (Light & Dark Mode):** Antarmuka medis datar (*flat*) yang bersih bernuansa *Medical Blue & Clinical Teal*, tanpa gradasi atau bayangan berlebih, serta dilengkapi toggle **Mode Gelap / Mode Terang** yang tersimpan di `localStorage`.
- **Integrasi Langsung Workflow n8n (`DEA MAR`):** Mendukung metode **`GET` (`?pertanyaan=...`)** sesuai parameter `{{ $json.query.pertanyaan }}` pada node `AI RSUD BANGIL`, maupun metode `POST` dan **OpenRouter API (Standalone / Auto Fallback)**.
- **Pilihan Cepat Poliklinik RSUD Bangil:** Tombol pintas untuk Klinik **Jantung**, **Saraf**, **Anak**, **Obgyn**, **Gigi Spesialis**, dan **Pengajuan Perubahan Shift**.
- **Indikator Status Koneksi & Uji Koneksi:** Memantau status Webhook n8n secara langsung beserta pesan error yang jelas untuk masalah CORS, HTTP 404, atau respons kosong.
- **Tampilan Jawaban Markdown & Manajemen Riwayat:** Mendukung format Markdown aman (anti-XSS), tombol **Ekspor** ke `.md`, dan **Hapus Chat**.

---

## Arsitektur & Alur Kerja (Workflow)

```mermaid
flowchart TD
    A["Pengguna / Frontend Web (index.html + app.js)"] -->|"GET ?pertanyaan=... (atau POST)"| B{"Mode Backend AI"}
    B -->|"Mode n8n / Auto"| C["n8n Webhook (GET /webhook/6793764c-...)"]
    C --> D["AI RSUD BANGIL (AI Agent)"]
    D <-->|"Query Jadwal"| E["dea-airtable (Jadwal Dokter)"]
    D <-->|"LLM"| F["DeepSeek Chat Model (deepseek-chat)"]
    D --> G["Ensure Non-Empty Output"]
    G --> H["Respond to Webhook { output }"]
    B -->|"Mode OpenRouter / Fallback"| I["Scope Guard RSUD Bangil + OpenRouter API"]
    I --> H
    H --> J["Render Markdown & Simpan ke localStorage"]
```

---

## Perbaikan Workflow n8n (`DEA MAR (Fixed).json`)

Dari pemeriksaan file [`workflow/DEA MAR.json`](workflow/DEA%20MAR.json), dilakukan perbaikan pada [`workflow/DEA MAR (Fixed).json`](workflow/DEA%20MAR%20(Fixed).json):
1. **Model LLM:** Mengubah `"model": "deepseek-flash"` menjadi `"deepseek-chat"` agar kompatibel dengan DeepSeek API dan tidak menghasilkan output kosong.
2. **CORS & Aktivasi:** Menambahkan `allowedOrigins: "*"` pada node `Webhook` dan mengaktifkan workflow (`active: true`).
3. **Fallback Output Kosong:** Menambahkan node Code **`Ensure Non-Empty Output`** sebelum `Respond to Webhook` agar respons `{ "output": "..." }` tidak pernah kosong.

---

## Struktur Folder Proyek

```text
UAS-AI-MedSchedule-RSUD-Bangil/
├── index.html                          # Halaman utama aplikasi web
├── README.md                           # Dokumentasi proyek
├── assets/
│   ├── css/
│   │   └── style.css                   # Styling Clinical Bento (Light & Dark Mode)
│   └── js/
│       ├── config.js                   # Konfigurasi endpoint, poliklinik, & scope
│       └── app.js                      # Logic chat, GET/POST n8n, Markdown, & localStorage
└── workflow/
    ├── DEA MAR.json                    # File export workflow n8n asli
    └── DEA MAR (Fixed).json            # File export workflow n8n yang sudah diperbaiki
```

---

## Panduan Menjalankan di Server Lokal

> Jalankan melalui server HTTP lokal (bukan `file://`) karena menggunakan ES Modules.

### 1. Menggunakan PHP Built-in Server
```bash
php -S localhost:8000
```
Buka browser ke `http://localhost:8000`.

### 2. Menggunakan VS Code Live Server / XAMPP
- **Live Server:** Klik kanan `index.html` → **Open with Live Server**.
- **XAMPP:** Salin folder `UAS-AI-MedSchedule-RSUD-Bangil` ke `C:\xampp\htdocs\`, nyalakan Apache, lalu buka `http://localhost/UAS-AI-MedSchedule-RSUD-Bangil/`.

---

## Panduan Push ke GitHub & Deploy ke Netlify

### 1. Push ke GitHub
Jalankan di terminal dari dalam folder `UAS-AI-MedSchedule-RSUD-Bangil`:
```bash
git init
git add .
git commit -m "feat: MedSchedule AI RSUD Bangil (Simple Flat Medical + n8n & OpenRouter)"
git branch -M main
git remote add origin https://github.com/<username-anda>/UAS-AI-MedSchedule-RSUD-Bangil.git
git push -u origin main
```

### 2. Deploy ke Netlify
1. Login ke [Netlify](https://app.netlify.com/) → **Add new site** → **Import an existing project** → pilih **GitHub**.
2. Pilih repository `UAS-AI-MedSchedule-RSUD-Bangil`.
3. Biarkan **Build command** kosong, dan isi **Publish directory** dengan `.` (titik), lalu klik **Deploy site**.
4. Setelah online di Netlify, buka tombol **Pengaturan**:
   - Pilih mode **OpenRouter API (Standalone)** atau **Auto**, masukkan OpenRouter API Key Anda (`localStorage`), dan gunakan model gratis seperti `deepseek/deepseek-chat-v3-0324:free` atau `google/gemini-2.0-flash-exp:free`.

---

## Screenshot & Video Demo

### Screenshot Antarmuka
> *Placeholder: Tambahkan screenshot tampilan utama dan hasil percakapan jadwal dokter.*

![Screenshot Utama](docs/screenshot-utama.png)

### Video Demo
- Link Video Demo: `[Tambahkan Link Video Demo di Sini]`
