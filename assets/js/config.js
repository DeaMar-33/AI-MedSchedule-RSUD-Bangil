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
    mode: 'auto', // 'n8n' | 'openrouter' | 'auto' (coba n8n dulu, fallback ke OpenRouter)
    n8nMethod: 'GET', // 'GET' (?pertanyaan=...) sesuai workflow DEA MAR | 'POST'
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

TUGAS UTAMA:
1. Menyajikan informasi jadwal praktik dokter poliklinik RSUD Bangil (Klinik Jantung, Saraf, Anak, Obgyn, Bedah, Mata, THT-KL, Kulit Kelamin, Urologi, Orthopedi, Psikiatri, Onkologi, Gigi Spesialis, Psikologi, Gizi, GCU & Umum, Vaksin Internasional, Komplementer, VCT & CST, IPD 1 & 2, Paru, Asma).
2. Membantu analisis dan prosedur pengajuan perubahan jadwal / tukar shift / cuti dokter.

ATURAN WAJIB:
- Gunakan Bahasa Indonesia yang profesional, sopan, ramah, dan terstruktur (Markdown).
- Jika pertanyaan di luar cakupan layanan RSUD Bangil / penjadwalan dokter, tolak dengan sopan dan arahkan kembali ke topik jadwal poliklinik atau layanan RSUD Bangil (Hotline: 0822-3260-4700).
- Jangan mengarang jadwal dokter yang tidak Anda ketahui secara pasti.`,
};
