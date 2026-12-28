// Katalog aplikasi (/app): semua yang bisa dibaca dan didengar.
// "buku" = volume e-book, "kilas" = bacaan gratis satu menit. Menambah volume baru: tambah satu isi di `bukuApp`.
import { figures, portrait, type Figure } from "./figures";
import { getProduct } from "./data";
import { lamaPotong, paragraf, type Potong } from "./suara";

export type FotoKarya = { src: string; ket: string; kredit: string; lisensi: string };
export type Karya = {
  slug: string;
  jenis: "buku" | "kilas";
  judul: string;
  anak: string; // subjudul
  tokoh: string;
  tahun: string;
  bidang: string;
  sampul: string;
  potret: string;
  tin: string; // warna lembut untuk kartu dan pemutar, diambil dari suasana fotonya
  kait: string;
  prolog: string[];
  foto: FotoKarya[];
  tautBaca: string;
};
/** Satu bab yang bisa diputar. `antre` kosong = masih terkunci. */
export type Episode = { id: string; label: string; judul: string; gambar: string; antre: Potong[]; detik?: number };
/** Lama satu bab dalam detik: pasti kalau sudah direkam, perkiraan kalau memakai suara perangkat. */
export const lamaEpisode = (e: Episode) => e.detik ?? e.antre.reduce((s, x) => s + lamaPotong(x), 0);

const V1 = "/buku/vol01";
const foto = (berkas: string, ket: string, kredit: string, lisensi: string): FotoKarya => ({ src: `${V1}/${berkas}.webp`, ket, kredit, lisensi });

const bukuApp: (Omit<Karya, "jenis" | "judul" | "anak" | "tokoh" | "bidang" | "tautBaca"> & { gambarBab: Record<string, string> })[] = [
  {
    slug: "think-different-steve-jobs",
    tahun: "1955–2011",
    sampul: `${V1}/sampul.webp`,
    potret: portrait("steve-jobs"),
    tin: "#e9d3d0",
    kait: "Dipecat dari perusahaannya sendiri, lalu pulang dan mengubah dunia.",
    prolog: [
      "Mei 1985. Steve Jobs berusia tiga puluh tahun saat ia disingkirkan dari Apple, perusahaan yang ia dirikan sendiri.",
      "Sebelas tahun kemudian, Apple yang hampir bangkrut memanggilnya pulang. Orang yang pernah dibuang itu lalu memperkenalkan iMac, iPod, dan iPhone.",
      "Ia bukan insinyur terbaik, juga bukan orang suci. Kisah ini tidak mengajakmu memujanya, tetapi mempelajari cara berpikirnya.",
    ],
    foto: [
      foto("jobs-macintosh", "Steve Jobs dan Macintosh, 1984", "Bernard Gotfryd, Library of Congress", "Domain publik"),
      foto("garasi", "Garasi keluarga Jobs di Los Altos", "Mathieu Thouvenin", "CC BY-SA 2.0"),
      foto("apple-1", "Apple I, komputer pertama mereka", "Ed Uthman", "CC BY-SA 2.0"),
      foto("imac", "iMac G3, penanda ia kembali", "David Klein, Unsplash", "Lisensi Unsplash"),
      foto("iphone", "Memperkenalkan iPhone, 9 Januari 2007", "Blake Patterson", "CC BY 2.0"),
      foto("ipad", "Memperkenalkan iPad, 27 Januari 2010", "Matt Buchanan", "CC BY 2.0"),
    ],
    gambarBab: {
      "babak-1": `${V1}/garasi.webp`, "babak-2": `${V1}/apple-1.webp`, "babak-3": `${V1}/jobs-macintosh.webp`,
      "babak-4": `${V1}/macintosh.webp`, "babak-5": `${V1}/next.webp`, "babak-6": `${V1}/imac.webp`,
      "babak-7": `${V1}/iphone.webp`, "babak-8": `${V1}/ipad.webp`, "bagian-aksi": `${V1}/catatan.webp`,
    },
  },
];

/** Kredit foto yang tampil di aplikasi tetapi tidak ada di galeri halaman buku. */
export const kreditLain: FotoKarya[] = [
  foto("sampul", "Sampul: Steve Jobs memegang iPhone 4, 2010. Latar diganti putih", "Matthew Yohe", "CC BY-SA 3.0"),
  foto("macintosh", "Macintosh 128K di museum Apple Park", "David Klein, Unsplash", "Lisensi Unsplash"),
  foto("next", "NeXTcube di Computer History Museum", "Michael Hicks", "CC BY 2.0"),
  foto("catatan", "Buku catatan di atas meja", "David Stewart, homegets.com", "CC BY 2.0"),
];

const TIN: Record<string, string> = {
  kartini: "#dcdfe2", "marie-curie": "#d3ddd6", "abraham-lincoln": "#e7e0b4",
  "nikola-tesla": "#dbd9e6", "florence-nightingale": "#eed8c9", "leonardo-da-vinci": "#f3dcbb",
};

const dariKilas = (f: Figure): Karya => ({
  slug: f.slug, jenis: "kilas", judul: f.name, anak: f.hook, tokoh: f.name, tahun: f.years, bidang: f.field,
  sampul: portrait(f.slug), potret: portrait(f.slug), tin: TIN[f.slug] ?? "#e2e0da", kait: f.hook, prolog: f.story.slice(0, 2),
  foto: [], tautBaca: `/kilas/${f.slug}`,
});

export const karya: Karya[] = [
  ...bukuApp.map(({ gambarBab: _, ...b }): Karya => {
    const p = getProduct(b.slug)!;
    return { ...b, jenis: "buku", judul: p.title, anak: p.subtitle, tokoh: p.figure, bidang: p.category, tautBaca: `/baca/${b.slug}` };
  }),
  // Tokoh yang sudah punya buku cukup muncul lewat bukunya.
  ...figures.filter((f) => !f.product).map(dariKilas),
];

export const getKarya = (slug: string) => karya.find((k) => k.slug === slug);
export const gambarBab = (slug: string, bab: string) => bukuApp.find((b) => b.slug === slug)?.gambarBab[bab] ?? getKarya(slug)!.sampul;
export const bidang = [...new Set(karya.map((k) => k.bidang))];

/** Kilas punya tiga bagian pendek: kisah, pola pikir, aksi. */
export function episodeKilas(slug: string): Episode[] {
  const f = figures.find((x) => x.slug === slug);
  if (!f) return [];
  const buat = (id: string, label: string, judul: string, isi: string[]): Episode => ({
    id, label, judul, gambar: portrait(slug),
    antre: [{ kunci: `${id}-j:0`, teks: judul, bahasa: "id", jeda: 600, judul: true }, ...isi.flatMap((t, i) => paragraf(`${id}-${i}`, t))],
  });
  return [
    buat("kisah", "Kisahnya", f.name, f.story),
    buat("pola", "Pola pikirnya", f.mindset.title, [f.mindset.body]),
    buat("aksi", "Aksimu", "Coba minggu ini", f.actions),
  ];
}

/** Pencarian: cocokkan setiap kata ke judul, tokoh, bidang, dan kalimat pembukanya. */
export function cariKarya(kata: string, bid = ""): Karya[] {
  const rapi = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f.]/g, "");
  const potong = rapi(kata).split(/\s+/).filter(Boolean);
  return karya.filter((k) => {
    const isi = rapi([k.judul, k.anak, k.tokoh, k.bidang, k.kait, k.tahun].join(" "));
    return (!bid || k.bidang === bid) && potong.every((p) => isi.includes(p));
  });
}
