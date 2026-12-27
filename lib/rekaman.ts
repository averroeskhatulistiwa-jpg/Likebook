// Rekaman narator. Kosong = aplikasi memakai suara perangkat.
// Cara memasang satu bab: taruh MP3 + JSON waktunya di public/audio/<slug>/, lalu daftarkan di sini.
// Isi JSON: { "detik": 312.4, "kalimat": [[0, "Kalimat pertama."], [4.2, "Kalimat kedua."]] }
// HANYA untuk bab gratis. Repo dan folder public bisa dibuka siapa saja, jadi bab berbayar butuh penyimpanan berlisensi.
export type Waktu = { detik: number; kalimat: [number, string][] };
export type Rekaman = { mp3: string; waktu: string };

export const rekaman: Record<string, Record<string, Rekaman>> = {};
