/**
 * Konfigurasi & Direktori Dokter RSUD Bangil — MedSchedule AI
 * 100% stateless: seluruh pengaturan dan riwayat disimpan di localStorage browser.
 */

export const APP_CONFIG = {
  appName: 'MedSchedule AI — RSUD Bangil',
  appSubtitle: 'Portal Jadwal Dokter Poliklinik & Asisten AI',
  serviceHotline: '0822-3260-4700',

  storageKeys: {
    chatHistory: 'rsud_bangil_medschedule_history_v1',
    settings: 'rsud_bangil_medschedule_settings_v1',
    sessionId: 'rsud_bangil_medschedule_session_v1',
    theme: 'rsud_bangil_medschedule_theme_v1',
  },

  defaults: {
    theme: 'light', // 'light' | 'dark'
    openRouterEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
    openRouterModel: 'google/gemma-4-26b-a4b-it:free',
    openRouterApiKey: '',
    requestTimeoutMs: 28000,
  },

  // Kategori filter direktori dokter RSUD Bangil
  clinicCategories: [
    'Semua',
    'Penyakit Dalam & Paru',
    'Bedah & Orthopedi',
    'Ibu & Anak',
    'Gigi & Mulut',
    'Saraf & Jiwa',
    'Mata, THT & Kulit',
    'Umum & Penunjang',
  ],

  // Data lengkap jadwal praktik dokter poliklinik RSUD Bangil (Senin, November 2026)
  doctorsDirectory: [
    { clinic: 'Klinik Jantung', doctor: 'dr. David Rubiyaktho, Sp.JP (K)', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/jantung.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik IPD 1', doctor: 'dr. Cicilia Diah P., Sp.PD-FINASIM', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/ipd-1-cicilia.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik IPD 1', doctor: 'dr. Tonny, Sp.PD', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/ipd-1-tonny.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik IPD 2', doctor: 'dr. Budi Santoso, Sp.PD-FINASIM', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/ipd-2.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Paru', doctor: 'dr. Aisyah R. Retnowulan, Sp.P', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/paru.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Asma', doctor: 'dr. Novita Maulidiyah, Sp.P', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/asma.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik VCT & CST', doctor: 'dr. Cameleia Diah S., Sp.PD', hours: '08.00 - 13.00 WIB', category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/vct-cst.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },

    { clinic: 'Klinik Bedah', doctor: 'dr. Albert Linardy, Sp.B, FINACS', hours: '08.00 - 13.00 WIB', category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/bedah.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Onkologi', doctor: 'dr. Bambang Praseno A., Sp.B.Subsp.Onk (K)', hours: '08.00 - 10.00 WIB', category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/onkologi.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Urologi', doctor: 'dr. Hamid Hunaif Dhofi A., M.Biomed, Sp.U', hours: '09.00 - 13.00 WIB', category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/urologi.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Orthopedi 1', doctor: 'dr. Arianto Prabowo, Sp.OT', hours: '08.00 - 13.00 WIB', category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/orthopedi-1.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Orthopedi 2', doctor: 'dr. Satria Wira Sakti, Sp.OT', hours: '08.00 - 13.00 WIB', category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/orthopedi-2.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },

    { clinic: 'Klinik Obgyn', doctor: 'Dr. dr. Novida Ariani, Sp.OG, M.Kes', hours: '08.00 - 13.00 WIB', category: 'Ibu & Anak', photo: 'assets/img/doctors/obgyn.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Anak', doctor: 'dr. Trijuni Andiharti D., Sp.A', hours: '08.00 - 12.00 WIB', category: 'Ibu & Anak', photo: 'assets/img/doctors/anak.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },

    { clinic: 'Klinik Gigi Konservasi', doctor: 'drg. Suryadi Wijaya, Sp.KG', hours: '08.00 - 13.00 WIB', category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-konservasi.jpg', poster: 'assets/img/posters/jadwal-2.jpg' },
    { clinic: 'Klinik Gigi Penyakit Mulut', doctor: 'drg. Herlambang Devianto, Sp.PM', hours: '08.00 - 13.00 WIB', category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-penyakit-mulut.jpg', poster: 'assets/img/posters/jadwal-2.jpg' },
    { clinic: 'Klinik Gigi Orthodontik', doctor: 'drg. Fery Anita, Sp.ORT', hours: '08.00 - 13.00 WIB', category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-orthodontik.jpg', poster: 'assets/img/posters/jadwal-2.jpg' },
    { clinic: 'Klinik Gigi Bedah Mulut', doctor: 'drg. Sergio Santoso, Sp.BM', hours: '08.00 - 13.00 WIB', category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-bedah-mulut.jpg', poster: 'assets/img/posters/jadwal-2.jpg' },

    { clinic: 'Klinik Saraf', doctor: 'dr. Azis Abdullah, Sp.N', hours: '08.00 - 10.00 WIB', category: 'Saraf & Jiwa', photo: 'assets/img/doctors/saraf-azis.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Saraf', doctor: 'dr. Yahya, Sp.N', hours: '09.00 - 11.00 WIB', category: 'Saraf & Jiwa', photo: 'assets/img/doctors/saraf-yahya.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Saraf', doctor: 'dr. Laksitarini Wu Mei H., Sp.N', hours: '10.00 - 13.00 WIB', category: 'Saraf & Jiwa', photo: 'assets/img/doctors/saraf-laksitarini.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Psikiatri', doctor: 'dr. Rini Nahdarina, Sp.KJ', hours: '08.00 - 13.00 WIB', category: 'Saraf & Jiwa', photo: 'assets/img/doctors/psikiatri.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Psikologi', doctor: 'Yulis Rahmawati, M.Si., M.Psi., Psikolog', hours: '08.00 - 13.00 WIB', category: 'Saraf & Jiwa', photo: 'assets/img/doctors/psikologi.jpg', poster: 'assets/img/posters/jadwal-2.jpg' },

    { clinic: 'Klinik Mata', doctor: 'dr. Tutuk Wibowo C., Sp.M', hours: '08.00 - 17.00 WIB', category: 'Mata, THT & Kulit', photo: 'assets/img/doctors/mata.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik THT-KL', doctor: 'dr. Olvi Nancy M., Sp.THT-KL', hours: '08.00 - 13.00 WIB', category: 'Mata, THT & Kulit', photo: 'assets/img/doctors/tht-kl.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },
    { clinic: 'Klinik Kulit Kelamin', doctor: 'dr. Buih Armatiwi, Sp.KK', hours: '08.00 - 13.00 WIB', category: 'Mata, THT & Kulit', photo: 'assets/img/doctors/kulit-kelamin.jpg', poster: 'assets/img/posters/jadwal-1.jpg' },

    { clinic: 'Klinik GCU & Umum', doctor: 'dr. Putri Wahyunillah', hours: '08.00 - 13.00 WIB', category: 'Umum & Penunjang', photo: 'assets/img/doctors/gcu-umum.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Vaksin Internasional', doctor: 'dr. Putri Wahyunillah', hours: '08.00 - 13.00 WIB', category: 'Umum & Penunjang', photo: 'assets/img/doctors/vaksin-internasional.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Komplementer', doctor: 'dr. Darmi Sapto Kurniawati', hours: '08.00 - 13.00 WIB', category: 'Umum & Penunjang', photo: 'assets/img/doctors/komplementer.jpg', poster: 'assets/img/posters/jadwal-3.jpg' },
    { clinic: 'Klinik Gizi', doctor: 'Dwi Ayu Anggraini, S.Gz, Dietisien', hours: '08.00 - 13.00 WIB', category: 'Umum & Penunjang', photo: 'assets/img/doctors/gizi.jpg', poster: 'assets/img/posters/jadwal-2.jpg' },
  ],

  quickPrompts: [
    'Jadwal praktik dokter Klinik Jantung RSUD Bangil jam berapa?',
    'Siapa saja dokter Klinik Saraf yang praktik hari ini?',
    'Jadwal Klinik Gigi Spesialis di RSUD Bangil?',
    'Bagaimana prosedur pengajuan tukar shift atau cuti dokter?',
  ],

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

DATA JADWAL PRAKTIK HARIAN DOKTER POLIKLINIK RSUD BANGIL:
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
4. Jika pertanyaan berada di luar cakupan RSUD Bangil / jadwal dokter, tolak dengan sopan dan arahkan kembali ke layanan RSUD Bangil.`,
};
