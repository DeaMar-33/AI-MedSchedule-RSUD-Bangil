/**
 * Konfigurasi & Direktori Dokter RSUD Bangil — MedSchedule AI
 * 100% stateless: seluruh pengaturan dan riwayat disimpan di localStorage browser.
 */

const DEFAULT_PRACTICE_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DEFAULT_VALID_UNTIL = null;

const DOCTORS_DIRECTORY = [
  { clinic: 'Klinik Jantung', doctor: 'dr. David Rubiyaktho, Sp.JP (K)', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/jantung.jpg' },
  { clinic: 'Klinik IPD 1', doctor: 'dr. Cicilia Diah P., Sp.PD-FINASIM', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/ipd-1-cicilia.jpg' },
  { clinic: 'Klinik IPD 1', doctor: 'dr. Tonny, Sp.PD', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/ipd-1-tonny.jpg' },
  { clinic: 'Klinik IPD 2', doctor: 'dr. Budi Santoso, Sp.PD-FINASIM', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/ipd-2.jpg' },
  { clinic: 'Klinik Paru', doctor: 'dr. Aisyah R. Retnowulan, Sp.P', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/paru.jpg' },
  { clinic: 'Klinik Asma', doctor: 'dr. Novita Maulidiyah, Sp.P', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/asma.jpg' },
  { clinic: 'Klinik VCT & CST', doctor: 'dr. Cameleia Diah S., Sp.PD', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Penyakit Dalam & Paru', photo: 'assets/img/doctors/vct-cst.jpg' },

  { clinic: 'Klinik Bedah', doctor: 'dr. Albert Linardy, Sp.B, FINACS', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/bedah.jpg' },
  { clinic: 'Klinik Onkologi', doctor: 'dr. Bambang Praseno A., Sp.B.Subsp.Onk (K)', hours: '08.00 - 10.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/onkologi.jpg' },
  { clinic: 'Klinik Urologi', doctor: 'dr. Hamid Hunaif Dhofi A., M.Biomed, Sp.U', hours: '09.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/urologi.jpg' },
  { clinic: 'Klinik Orthopedi 1', doctor: 'dr. Arianto Prabowo, Sp.OT', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/orthopedi-1.jpg' },
  { clinic: 'Klinik Orthopedi 2', doctor: 'dr. Satria Wira Sakti, Sp.OT', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Bedah & Orthopedi', photo: 'assets/img/doctors/orthopedi-2.jpg' },

  { clinic: 'Klinik Obgyn', doctor: 'Dr. dr. Novida Ariani, Sp.OG, M.Kes', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Ibu & Anak', photo: 'assets/img/doctors/obgyn.jpg' },
  { clinic: 'Klinik Anak', doctor: 'dr. Trijuni Andiharti D., Sp.A', hours: '08.00 - 12.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Ibu & Anak', photo: 'assets/img/doctors/anak.jpg' },

  { clinic: 'Klinik Gigi Konservasi', doctor: 'drg. Suryadi Wijaya, Sp.KG', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-konservasi.jpg' },
  { clinic: 'Klinik Gigi Penyakit Mulut', doctor: 'drg. Herlambang Devianto, Sp.PM', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-penyakit-mulut.jpg' },
  { clinic: 'Klinik Gigi Orthodontik', doctor: 'drg. Fery Anita, Sp.ORT', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-orthodontik.jpg' },
  { clinic: 'Klinik Gigi Bedah Mulut', doctor: 'drg. Sergio Santoso, Sp.BM', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Gigi & Mulut', photo: 'assets/img/doctors/gigi-bedah-mulut.jpg' },

  { clinic: 'Klinik Saraf', doctor: 'dr. Azis Abdullah, Sp.N', hours: '08.00 - 10.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Saraf & Jiwa', photo: 'assets/img/doctors/saraf-azis.jpg' },
  { clinic: 'Klinik Saraf', doctor: 'dr. Yahya, Sp.N', hours: '09.00 - 11.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Saraf & Jiwa', photo: 'assets/img/doctors/saraf-yahya.jpg' },
  { clinic: 'Klinik Saraf', doctor: 'dr. Laksitarini Wu Mei H., Sp.N', hours: '10.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Saraf & Jiwa', photo: 'assets/img/doctors/saraf-laksitarini.jpg' },
  { clinic: 'Klinik Psikiatri', doctor: 'dr. Rini Nahdarina, Sp.KJ', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Saraf & Jiwa', photo: 'assets/img/doctors/psikiatri.jpg' },
  { clinic: 'Klinik Psikologi', doctor: 'Yulis Rahmawati, M.Si., M.Psi., Psikolog', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Saraf & Jiwa', photo: 'assets/img/doctors/psikologi.jpg' },

  { clinic: 'Klinik Mata', doctor: 'dr. Tutuk Wibowo C., Sp.M', hours: '08.00 - 17.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Mata, THT & Kulit', photo: 'assets/img/doctors/mata.jpg' },
  { clinic: 'Klinik THT-KL', doctor: 'dr. Olvi Nancy M., Sp.THT-KL', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Mata, THT & Kulit', photo: 'assets/img/doctors/tht-kl.jpg' },
  { clinic: 'Klinik Kulit Kelamin', doctor: 'dr. Buih Armatiwi, Sp.KK', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Mata, THT & Kulit', photo: 'assets/img/doctors/kulit-kelamin.jpg' },

  { clinic: 'Klinik GCU & Umum', doctor: 'dr. Putri Wahyunillah', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Umum & Penunjang', photo: 'assets/img/doctors/gcu-umum.jpg' },
  { clinic: 'Klinik Vaksin Internasional', doctor: 'dr. Putri Wahyunillah', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Umum & Penunjang', photo: 'assets/img/doctors/vaksin-internasional.jpg' },
  { clinic: 'Klinik Komplementer', doctor: 'dr. Darmi Sapto Kurniawati', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Umum & Penunjang', photo: 'assets/img/doctors/komplementer.jpg' },
  { clinic: 'Klinik Gizi', doctor: 'Dwi Ayu Anggraini, S.Gz, Dietisien', hours: '08.00 - 13.00 WIB', days: DEFAULT_PRACTICE_DAYS, berlaku_sampai: DEFAULT_VALID_UNTIL, category: 'Umum & Penunjang', photo: 'assets/img/doctors/gizi.jpg' },
];

const SERVICE_HOTLINE = '0822-3260-4700';

/**
 * Menyusun system prompt AI secara programatik dari satu sumber data (doctorsDirectory)
 */
export function buildSchedulePrompt(doctors = DOCTORS_DIRECTORY, hotline = SERVICE_HOTLINE) {
  const byClinic = new Map();
  for (const item of doctors) {
    if (!byClinic.has(item.clinic)) byClinic.set(item.clinic, []);
    const daysText = Array.isArray(item.days) && item.days.length > 0
      ? (item.days.length === 7 ? ', Setiap Hari' : `, ${item.days.join('-')}`)
      : '';
    byClinic.get(item.clinic).push(`${item.doctor} (${item.hours}${daysText})`);
  }

  const scheduleLines = [];
  for (const [clinic, entries] of byClinic.entries()) {
    scheduleLines.push(`- ${clinic}: ${entries.join(' & ')}`);
  }

  return [
    'Anda adalah MedSchedule AI, asisten virtual Sistem Informasi & Optimasi Penjadwalan Dokter Poliklinik RSUD Bangil.',
    '',
    'DATA JADWAL PRAKTIK HARIAN DOKTER POLIKLINIK RSUD BANGIL:',
    ...scheduleLines,
    `- Informasi Layanan RSUD Bangil: ${hotline}`,
    '',
    'TUGAS & ATURAN:',
    '1. Gunakan data jadwal di atas untuk menjawab pertanyaan jadwal praktik dokter poliklinik RSUD Bangil dengan akurat.',
    `2. Jika ada pengajuan perubahan jadwal / tukar shift / cuti dokter, bantu catat detailnya (nama dokter, poliklinik, tanggal/jam, alasan), arahkan pengguna ke form Pengajuan Perubahan Shift di portal, dan konfirmasi ke Bagian Pelayanan Medis / Hotline RSUD Bangil (${hotline}).`,
    '3. Gunakan Bahasa Indonesia yang profesional, sopan, ramah, dan terformat rapi (Markdown).',
    '4. Jika pertanyaan berada di luar cakupan RSUD Bangil / jadwal dokter, tolak dengan sopan dan arahkan kembali ke layanan RSUD Bangil.',
  ].join('\n');
}

export const APP_CONFIG = {
  appName: 'MedSchedule AI — RSUD Bangil',
  appSubtitle: 'Portal Jadwal Dokter Poliklinik & Asisten AI',
  serviceHotline: SERVICE_HOTLINE,

  storageKeys: {
    chatHistory: 'rsud_bangil_medschedule_history_v1',
    settings: 'rsud_bangil_medschedule_settings_v1',
    sessionId: 'rsud_bangil_medschedule_session_v1',
    theme: 'rsud_bangil_medschedule_theme_v1',
    shiftRequests: 'rsud_bangil_shift_requests_v1',
  },

  defaults: {
    theme: 'light', // 'light' | 'dark'
    openRouterEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
    openRouterModel: 'google/gemma-4-26b-a4b-it:free',
    openRouterApiKey: '',
    requestTimeoutMs: 28000,
  },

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

  doctorsDirectory: DOCTORS_DIRECTORY,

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
    'ipd', 'paru', 'asma', 'saraf', 'spesialis', 'dr', 'drg', 'wib', 'senin', 'selasa',
    'rabu', 'kamis', 'jumat',
  ],

  greetingTerms: [
    'halo', 'hai', 'hello', 'hi', 'selamat pagi', 'selamat siang', 'selamat sore',
    'selamat malam', 'pagi', 'siang', 'sore', 'malam', 'assalamualaikum',
    'terima kasih', 'makasih', 'thanks',
  ],

  openRouterSystemPrompt: buildSchedulePrompt(DOCTORS_DIRECTORY, SERVICE_HOTLINE),
};
