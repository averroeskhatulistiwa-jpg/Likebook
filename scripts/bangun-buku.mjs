// Mengubah naskah Markdown jadi data buku TERKUNCI (AES-256-GCM) untuk aplikasi baca.
// Naskah asli jangan pernah masuk repo (repo ini publik), cukup hasil kuncinya.
//
//   BOOK_KEY=<64 huruf hex> node scripts/bangun-buku.mjs /lokasi/naskah.md
//   BOOK_KEY kosong? buat dengan: openssl rand -hex 32
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const SLUG = "think-different-steve-jobs";
const JUMLAH_HALAMAN = 76;

const BAB = [
  { id: "prolog", label: "Prolog", judul: "Saat Dunia Menganggapnya Selesai", dari: 1, sampai: 5 },
  { id: "babak-1", label: "Babak 1", judul: "Benih", dari: 6, sampai: 13 },
  { id: "babak-2", label: "Babak 2", judul: "Lahirnya Apple", dari: 14, sampai: 23 },
  { id: "babak-3", label: "Babak 3", judul: "Puncak & Retak", dari: 24, sampai: 30 },
  { id: "babak-4", label: "Babak 4", judul: "Jatuh", dari: 31, sampai: 36 },
  { id: "babak-5", label: "Babak 5", judul: "Masa Sunyi", dari: 37, sampai: 43 },
  { id: "babak-6", label: "Babak 6", judul: "Kembali & Beres-Beres", dari: 44, sampai: 51 },
  { id: "babak-7", label: "Babak 7", judul: "Klimaks", dari: 52, sampai: 62 },
  { id: "babak-8", label: "Babak 8", judul: "Warisan & Refleksi", dari: 63, sampai: 69 },
  { id: "bagian-aksi", label: "Bagian Aksi", judul: "Giliranmu", dari: 70, sampai: 76 },
];

const F = (berkas, w, h, ket, kredit, lisensi) => ({ src: `/buku/vol01/${berkas}.webp`, w, h, ket, kredit, lisensi });
const FOTO = {
  1: F("F01", 1400, 1355, "Steve Jobs memegang iPhone 4, WWDC 2010", "Matthew Yohe / Wikimedia Commons", "CC BY-SA 3.0"),
  6: F("F02", 1400, 933, "Garasi rumah keluarga Jobs di Crist Drive, Los Altos (foto 2007)", "Mathieu Thouvenin / Wikimedia Commons", "CC BY-SA 2.0"),
  14: F("F03", 1400, 850, "Komputer Apple I di museum", "Ed Uthman / Wikimedia Commons", "CC BY-SA 2.0"),
  24: F("F04", 1087, 1600, "Steve Jobs dan Macintosh, Januari 1984", "Bernard Gotfryd / Library of Congress", "Domain publik"),
  31: F("F05", 1297, 1600, "Steve Jobs, Januari 1984", "Bernard Gotfryd / Library of Congress", "Domain publik"),
  37: F("F06", 1400, 933, "NeXTcube (1990), Computer History Museum", "Michael Hicks / Wikimedia Commons", "CC BY 2.0"),
  44: F("F07", 1400, 1379, "Steve Jobs di panggung WWDC 2007", "Acaben (crop oleh Kyro) / Wikimedia Commons", "CC BY-SA 2.0"),
  52: F("F08", 1400, 1264, "iMac G3", "Felix Winkelnkemper / Wikimedia Commons", "CC BY 2.0"),
  54: F("F09", 187, 296, "iPod generasi pertama", "Aaron Logan (Lightmatter) / Wikimedia Commons", "CC BY 2.5"),
  59: F("F10", 1400, 937, "Steve Jobs memperkenalkan iPhone, Macworld 9 Januari 2007", "Blake Patterson / Wikimedia Commons", "CC BY 2.0"),
  63: F("F11b", 1400, 935, "Steve Jobs dengan iPad, 27 Januari 2010", "Matt Buchanan / Wikimedia Commons", "CC BY 2.0"),
};

const bersih = (s) =>
  s.replace(/\\([_*.#\-[\]()>])/g, "$1").replace(/\s+/g, " ").replace("se-jujur mungkin", "sejujur mungkin").trim();

function bacaHalaman(n, judul, isi) {
  const hal = { n, judul: bersih(judul), jenis: "", blok: [] };
  let daftar = null;
  for (const mentah of isi.split("\n")) {
    const b = mentah.trim();
    if (!b) continue;
    const poin = b.match(/^\d+\.\s+(.*)$/);
    if (poin) {
      if (!daftar) hal.blok.push((daftar = { t: "ol", isi: [] }));
      daftar.isi.push(bersih(poin[1]));
      continue;
    }
    daftar = null;
    const meta = b.match(/^\*((?:PROLOG|BABAK|BAGIAN)[^*]*)\*(?:\s*·\s*(\d+) MENIT)?$/);
    if (meta) {
      hal.jenis = meta[1].split("·").pop().trim();
      if (meta[2]) hal.menit = Number(meta[2]);
      continue;
    }
    if (b.startsWith("**Visual:**") || b.startsWith("Catatanku:")) continue; // catatan desain & garis isian versi cetak
    const sumber = b.match(/^\*Sumber: (.*)\*$/);
    if (sumber) { hal.sumber = bersih(sumber[1]); continue; }
    if (b.startsWith(">")) {
      const [kata, ...dari] = bersih(b.slice(1)).split(" — ");
      hal.blok.push({ t: "kutip", isi: kata, dari: dari.join(" — ") });
      continue;
    }
    hal.blok.push({ t: "p", isi: bersih(b) });
  }

  // Halaman dengan bentuk khusus
  if (hal.jenis === "TL") {
    hal.blok = [{ t: "waktu", isi: hal.blok.map((x) => { const [k, ...v] = x.isi.split(" · "); return [k, v.join(" · ")]; }) }];
  }
  if (hal.jenis === "PETA") {
    const baris = hal.blok.filter((x) => /^\d /.test(x.isi));
    hal.blok = [
      { t: "peta", isi: baris.map((x) => x.isi.replace(/^\d /, "").replace(/^[^:]+: /, "")) },
      ...hal.blok.filter((x) => !baris.includes(x)),
    ];
  }
  if (n === 48) hal.blok.splice(1, 1, { t: "kotak", kolom: ["Konsumen", "Profesional"], baris: ["Desktop", "Portabel"] });
  if (FOTO[n]) hal.foto = FOTO[n];
  return hal;
}

const [, , berkas] = process.argv;
const kunci = Buffer.from(process.env.BOOK_KEY ?? "", "hex");
if (!berkas || kunci.length !== 32) {
  console.error("Pakai: BOOK_KEY=<64 huruf hex> node scripts/bangun-buku.mjs naskah.md");
  process.exit(1);
}

const naskah = readFileSync(berkas, "utf8");
const potong = naskah.split(/^#### Hal\. (\d+) · (.+)$/m).slice(1);
const halaman = [];
for (let i = 0; i < potong.length; i += 3) {
  halaman.push(bacaHalaman(Number(potong[i]), potong[i + 1], potong[i + 2].split(/^## /m)[0]));
}

// Penjaga urutan: berhenti kalau ada halaman hilang, dobel, tertukar, atau kosong.
const salah = [];
if (halaman.length !== JUMLAH_HALAMAN) salah.push(`jumlah halaman ${halaman.length}, seharusnya ${JUMLAH_HALAMAN}`);
halaman.forEach((h, i) => {
  if (h.n !== i + 1) salah.push(`posisi ${i + 1} berisi hal. ${h.n}`);
  if (!h.jenis) salah.push(`hal. ${h.n} tanpa jenis`);
  if (!h.blok.length && h.jenis !== "JD") salah.push(`hal. ${h.n} kosong`);
  if (h.jenis === "JA" && !h.blok.some((b) => b.t === "ol")) salah.push(`hal. ${h.n} Jeda Aksi tanpa langkah`);
});
BAB.forEach((b, i) => { if (b.dari !== (i ? BAB[i - 1].sampai + 1 : 1)) salah.push(`${b.label} tidak menyambung`); });
if (salah.length) { console.error("Urutan bermasalah:\n- " + salah.join("\n- ")); process.exit(1); }

const kata = (h) => JSON.stringify(h.blok).split(/\s+/).length;
const buku = {
  slug: SLUG,
  judul: "Think Different",
  subjudul: "Rahasia Pola Pikir Sang Revolusioner, Steve Jobs",
  tokoh: "Steve Jobs",
  halaman: JUMLAH_HALAMAN,
  bab: BAB.map((b) => {
    const isi = halaman.filter((h) => h.n >= b.dari && h.n <= b.sampai);
    return { ...b, menit: Math.max(1, Math.round(isi.reduce((s, h) => s + kata(h), 0) / 180)), isi };
  }),
  kredit: Object.values(FOTO).map(({ ket, kredit, lisensi }) => ({ ket, kredit, lisensi })),
};
buku.versi = createHash("sha256").update(JSON.stringify(buku)).digest("hex").slice(0, 10);

const iv = randomBytes(12);
const c = createCipheriv("aes-256-gcm", kunci, iv);
c.setAAD(Buffer.from(SLUG));
const data = Buffer.concat([c.update(gzipSync(JSON.stringify(buku))), c.final()]);
const keluar = new URL(`../content/buku/${SLUG}.json`, import.meta.url);
writeFileSync(keluar, JSON.stringify({ versi: buku.versi, iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), data: data.toString("base64") }) + "\n");
if (process.env.LIHAT) writeFileSync(process.env.LIHAT, JSON.stringify(buku, null, 1));
console.log(`OK: ${halaman.length} halaman berurutan, ${BAB.length} bab, versi ${buku.versi}`);
