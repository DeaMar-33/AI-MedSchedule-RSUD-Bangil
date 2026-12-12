/**
 * Konfigurasi MedSchedule AI — Sistem Informasi & Jadwal Dokter RSUD Bangil
 * Terpisah dari logic (app.js) dan tampilan (index.html / style.css).
 * 100% stateless: seluruh pengaturan dan riwayat disimpan di localStorage browser.
 */

export const APP_CONFIG = {
  appName: 'MedSchedule AI — RSUD Bangil',
  appSubtitle: 'Asisten Virtual Jadwal Dokter Poliklinik',
  serviceHotline: '0822-3260-4700',

  storageKeys: {
    chatHistory: 'rsud_bangil_medschedule_history_v1',
    settings: 'rsud_bangil_medschedule_settings_v1',
    sessionId: 'rsud_bangil_medschedule_session_v1',
    theme: 'rsud_bangil_medschedule_theme_v1',
  },

  defaults: {
    theme: 'light', // 'light' | 'dark'
    mode: 'openrouter', // 'openrouter' (Utama Standalone) | 'n8n' | 'auto'
    n8nMethod: 'GET',
    n8nWebhookUrl: 'https://n8n.yadikazone.my.id/webhook/6793764c-2e44-4436-ab2f-395c77e2493a',
    openRouterEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
    openRouterModel: 'deepseek/deepseek-chat-v3-0324:free',
    openRouterApiKey: '',
    requestTimeoutMs: 25000,
  },

  // Pilihan topik cepat sesuai poster Jadwal Praktik Dokter Poliklinik RSUD Bangil
  quickTopics: [
    {
      id: 'jantung',
      label: 'JANTUNG',
      title: 'Klinik Jantung',
      prompt: 'Jadwal praktik dokter Klinik Jantung RSUD Bangil hari Senin jam berapa?',
    },
    {
      id: 'saraf',
      label: 'SARAF',
      title: 'Klinik Saraf',
      prompt: 'Siapa saja dokter yang praktik di Klinik Saraf RSUD Bangil dan jam praktiknya?',
    },
    {
      id: 'anak',
      label: 'ANAK',
      title: 'Klinik Anak',
      prompt: 'Kapan jadwal praktik dokter Klinik Anak di RSUD Bangil?',
    },
    {
      id: 'obgyn',
      label: 'OBGYN',
      title: 'Klinik Obgyn',
      prompt: 'Siapa dokter spesialis di Klinik Obgyn RSUD Bangil dan jam praktiknya?',
    },
    {
      id: 'gigi',
      label: 'GIGI',
      title: 'Klinik Gigi Spesialis',
      prompt: 'Daftar dokter Klinik Gigi Spesialis (Konservasi, Orthodontik, Bedah Mulut, Penyakit Mulut) di RSUD Bangil?',
    },
    {
      id: 'shift',
      label: 'SHIFT',
      title: 'Pengajuan Perubahan Jadwal',
      prompt: 'Bagaimana prosedur pengajuan tukar shift atau perubahan jadwal praktik dokter?',
    },
  ],

  // Kata kunci cakupan layanan MedSchedule AI RSUD Bangil (untuk mode OpenRouter standalone)
  domainScopeTerms: [
    'rsud', 'bangil', 'dokter', 'jadwal', 'praktik', 'praktek', 'poli', 'poliklinik',
    'klinik', 'shift', 'cuti', 'alokasi', 'jam kerja', 'layanan', 'antrean', 'pendaftaran',
    'psikiatri', 'obgyn', 'anak', 'jantung', 'bedah', 'onkologi', 'urologi', 'orthopedi',
    'mata', 'tht', 'kulit', 'kelamin', 'gigi', 'konservasi', 'penyakit mulut', 'orthodontik',
    'bedah mulut', 'psikologi', 'gizi', 'gcu', 'umum', 'vaksin', 'komplementer', 'vct',
    'ipd', 'paru', 'asma', 'saraf', 'spesialis', 'dr', 'drg', 'wib', 'senin',
  ],

  greetingTerms: [
    'halo', 'hai', 'hello', 'hi', 'selamat pagi', 'selamat siang', 'selamat sore',
    'selamat malam', 'pagi', 'siang', 'sore', 'malam', 'assalamualaikum',
    'terima kasih', 'makasih', 'thanks',
  ],

  openRouterSystemPrompt: `Anda adalah MedSchedule AI, asisten virtual Sistem Informasi & Optimasi Penjadwalan Dokter Poliklinik RSUD Bangil.

DATA JADWAL PRAKTIK DOKTER POLIKLINIK RSUD BANGIL (SENIN, NOVEMBER 2026):
- Klinik Psikiatri: dr. Rini Nahdarina, Sp.KJ (08.00 - 13.00 WIB)
- Klinik Urologi: dr. Hamid Hunaif Dhofi A., M.Biomed, Sp.U (09.00 - 13.00 WIB)
- Klinik Obgyn: Dr. dr. Novida Ariani, Sp.OG, M.Kes (08.00 - 13.00 WIB)
- Klinik Orthopedi 1: dr. Arianto Prabowo, Sp.OT (08.00 - 13.00 WIB)
- Klinik Orthopedi 2: dr. Satria Wira Sakti, Sp.OT (08.00 - 13.00 WIB)
- Klinik Anak: dr. Trijuni Andiharti D., Sp.A (08.00 - 12.00 WIB)
- Klinik Jantung: dr. David Rubiyaktho, Sp.JP (K) (08.00 - 13.00 WIB)
- Klinik Mata: dr. Tutuk Wibowo C., Sp.M (08.00 - 17.00 WIB)
- Klinik Bedah: dr. Albert Linardy, Sp.B, FINACS (08.00 - 13.00 WIB)
- Klinik THT-KL: dr. Olvi Nancy M., Sp.THT-KL (08.00 - 13.00 WIB)
- Klinik Onkologi: dr. Bambang Praseno A., Sp.B.Subsp.Onk (K) (08.00 - 10.00 WIB)
- Klinik Kulit Kelamin: dr. Buih Armatiwi, Sp.KK (08.00 - 13.00 WIB)
- Klinik Gigi Spesialis Konservasi Gigi: drg. Suryadi Wijaya, Sp.KG (08.00 - 13.00 WIB)
- Klinik Gigi Spesialis Penyakit Mulut: drg. Herlambang Devianto, Sp.PM (08.00 - 13.00 WIB)
- Klinik Gigi Spesialis Orthodontik: drg. Fery Anita, Sp.ORT (08.00 - 13.00 WIB)
- Klinik Gigi Spesialis Bedah Mulut: drg. Sergio Santoso, Sp.BM (08.00 - 13.00 WIB)
- Klinik Psikologi: Yulis Rahmawati, M.Si., M.Psi., Psikolog (08.00 - 13.00 WIB)
- Klinik Gizi: Dwi Ayu Anggraini, S.Gz, Dietisien (08.00 - 13.00 WIB)
- Klinik GCU & Umum: dr. Putri Wahyunillah (08.00 - 13.00 WIB)
- Klinik Vaksin Internasional: dr. Putri Wahyunillah (08.00 - 13.00 WIB)
- Klinik Komplementer: dr. Darmi Sapto Kurniawati (08.00 - 13.00 WIB)
- Klinik VCT & CST: dr. Cameleia Diah S., Sp.PD (08.00 - 13.00 WIB)
- Klinik IPD 1: dr. Cicilia Diah P., Sp.PD-FINASIM (08.00 - 13.00 WIB) & dr. Tonny, Sp.PD (08.00 - 13.00 WIB)
- Klinik IPD 2: dr. Budi Santoso, Sp.PD-FINASIM (08.00 - 13.00 WIB)
- Klinik Paru: dr. Aisyah R. Retnowulan, Sp.P (08.00 - 13.00 WIB)
- Klinik Asma: dr. Novita Maulidiyah, Sp.P (08.00 - 13.00 WIB)
- Klinik Saraf: dr. Azis Abdullah, Sp.N (08.00 - 10.00 WIB), dr. Yahya, Sp.N (09.00 - 11.00 WIB), dr. Laksitarini Wu Mei H., Sp.N (10.00 - 13.00 WIB)
- Informasi Layanan RSUD Bangil: 0822-3260-4700

TUGAS & ATURAN:
1. Gunakan data jadwal di atas untuk menjawab pertanyaan jadwal praktik dokter poliklinik RSUD Bangil dengan akurat.
2. Jika ada pengajuan perubahan jadwal / tukar shift / cuti dokter, bantu catat detailnya (nama dokter, poliklinik, tanggal/jam, alasan) dan arahkan konfirmasi ke Bagian Pelayanan Medis / Hotline RSUD Bangil (0822-3260-4700).
3. Gunakan Bahasa Indonesia yang profesional, sopan, ramah, dan terformat rapi (Markdown).
4. Jika pertanyaan berada di luar cakupan RSUD Bangil / jadwal dokter, tolak dengan sopan dan arahkan kembali ke layanan RSUD Bangil.
5. Jangan mengarang jadwal dokter untuk hari selain Senin jika tidak tercantum di data di atas; sarankan menghubungi 0822-3260-4700 untuk jadwal hari lainnya.`,
};
