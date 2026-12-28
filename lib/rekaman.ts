// Rekaman narator. Kosong = aplikasi memakai suara perangkat.
// Cara memasang satu bab: daftarkan di sini, lalu jalankan
//   node scripts/pasang-rekaman.mjs <folder berisi mp3 + json> prolog
// Skrip itu menyalin berkasnya, mencocokkan tiap kalimat suara dengan kalimat di layar baca, dan memeriksa `detik`.
// Isi JSON: { "detik": 312.4, "kalimat": [[0, "Kalimat pertama.", "2-0:0"], [4.2, "Kalimat kedua.", "2-0:1"]] }
// HANYA untuk bab gratis. Repo dan folder public bisa dibuka siapa saja, jadi bab berbayar butuh penyimpanan berlisensi.
// Suaranya buatan AI dan pendengar harus tahu itu, jadi keterangan di LayarPemutar.tsx jangan dihapus.
/** Tiap kalimat: detik mulai, teks yang diucapkan, dan kunci kalimatnya di layar baca (kosong kalau tidak ada di buku). */
export type Waktu = { detik: number; kalimat: [number, string, string?][] };
export type Rekaman = { mp3: string; waktu: string; detik: number };

const V1 = "/audio/think-different-steve-jobs";
export const rekaman: Record<string, Record<string, Rekaman>> = {
  "think-different-steve-jobs": {
    prolog: { mp3: `${V1}/prolog.mp3`, waktu: `${V1}/prolog.json`, detik: 288.04 },
  },
};

const siap = new Map<string, Waktu>();
export async function ambilWaktu(r: Rekaman): Promise<Waktu> {
  const ada = siap.get(r.waktu);
  if (ada) return ada;
  const jawab = await fetch(r.waktu);
  if (!jawab.ok) throw new Error(r.waktu);
  const w = (await jawab.json()) as Waktu;
  siap.set(r.waktu, w);
  return w;
}

export const cariKalimat = (mulai: number[], detik: number) => Math.max(0, mulai.findLastIndex((m) => m <= detik + 0.05));
