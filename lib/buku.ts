// Bentuk data isi e-book (dipakai server & layar baca). Isinya sendiri terkunci di content/buku.

export type Foto = { src: string; w: number; h: number; ket: string; kredit: string; lisensi: string };

export type Blok =
  | { t: "p"; isi: string }
  | { t: "ol"; isi: string[] }
  | { t: "kutip"; isi: string; dari: string }
  | { t: "waktu"; isi: [string, string][] }
  | { t: "peta"; isi: string[] }
  | { t: "kotak"; kolom: string[]; baris: string[] };

export type Halaman = {
  n: number;
  judul: string;
  jenis: string; // IL ilustrasi, IS isi, IN insight, JA jeda aksi, QT kutipan, TL garis waktu, JD jeda visual
  menit?: number;
  sumber?: string;
  foto?: Foto;
  blok: Blok[];
};

export type Bab = {
  id: string;
  label: string;
  judul: string;
  dari: number;
  sampai: number;
  menit: number;
  isi: Halaman[]; // kosong kalau bab masih terkunci
};

export type Buku = {
  slug: string;
  judul: string;
  subjudul: string;
  tokoh: string;
  halaman: number;
  versi: string;
  lengkap: boolean; // false = cuplikan gratis (bab pertama saja)
  bab: Bab[];
  kredit: Pick<Foto, "ket" | "kredit" | "lisensi">[];
};

/** Semua berkas gambar di dalam buku, untuk diunduh bersama teksnya. */
export function fotoBuku(b: Buku): string[] {
  return b.bab.flatMap((x) => x.isi.flatMap((h) => (h.foto ? [h.foto.src] : [])));
}
