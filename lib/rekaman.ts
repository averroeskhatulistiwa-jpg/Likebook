// Rekaman narator. Kosong = aplikasi memakai suara perangkat.
// Cara memasang satu bab: taruh MP3 + JSON waktunya di public/audio/<slug>/, lalu daftarkan di sini.
// Isi JSON: { "detik": 312.4, "kalimat": [[0, "Kalimat pertama."], [4.2, "Kalimat kedua."]] }
// HANYA untuk bab gratis. Repo dan folder public bisa dibuka siapa saja, jadi bab berbayar butuh penyimpanan berlisensi.
// Suaranya buatan AI. Lisensi alatnya mewajibkan keterangan yang jelas, jadi tulisan di LayarPemutar.tsx jangan dihapus.
export type Waktu = { detik: number; kalimat: [number, string][] };
/** `judul` diisi kalau judul bab di rekaman berbeda dari judul di layar baca. */
export type Rekaman = { mp3: string; waktu: string; detik: number; judul?: string };

const V1 = "/audio/think-different-steve-jobs";
export const rekaman: Record<string, Record<string, Rekaman>> = {
  "think-different-steve-jobs": {
    prolog: { mp3: `${V1}/prolog.mp3`, waktu: `${V1}/prolog.json`, detik: 353.61, judul: "Dipecat dari Rumah Sendiri" },
  },
};
