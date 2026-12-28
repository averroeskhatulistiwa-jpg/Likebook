import "server-only";
import { createDecipheriv, createHash, createHmac, timingSafeEqual } from "node:crypto";
import { gunzipSync } from "node:zlib";
import thinkDifferent from "@/content/buku/think-different-steve-jobs.json";
import prologThinkDifferent from "@/content/buku/think-different-steve-jobs.prolog.json";
import type { Bab, Buku } from "./buku";

// Naskah di repo dalam keadaan terkunci. Kuncinya hanya ada di server:
//   BOOK_KEY          : pembuka naskah (64 huruf hex)
//   BOOK_ACCESS_CODES : kode akses pembaca, pisahkan dengan koma
const terkunci: Record<string, typeof thinkDifferent> = {
  "think-different-steve-jobs": thinkDifferent,
};

// Prolog gratis untuk semua orang, jadi disimpan terbuka dan menggantikan Prolog di naskah terkunci.
// Halaman 1 (sampul) tetap dari naskah terkunci.
const prolog: Record<string, Pick<Bab, "id" | "judul" | "menit" | "isi">> = {
  "think-different-steve-jobs": prologThinkDifferent as Pick<Bab, "id" | "judul" | "menit" | "isi">,
};

const siap = new Map<string, Buku>();
const SETAHUN = 60 * 60 * 24 * 365;

export const punyaBuku = (slug: string) => Object.hasOwn(terkunci, slug);

function kunci(): Buffer | null {
  const k = Buffer.from(process.env.BOOK_KEY ?? "", "hex");
  return k.length === 32 ? k : null;
}

export function bukaBuku(slug: string): Buku | null {
  const ada = siap.get(slug);
  if (ada) return ada;
  const k = kunci();
  if (!k || !punyaBuku(slug)) return null;
  const e = terkunci[slug];
  const d = createDecipheriv("aes-256-gcm", k, Buffer.from(e.iv, "base64"), { authTagLength: 16 });
  d.setAAD(Buffer.from(slug));
  d.setAuthTag(Buffer.from(e.tag, "base64"));
  const isi = Buffer.concat([d.update(Buffer.from(e.data, "base64")), d.final()]);
  const buku = pasangProlog({ ...JSON.parse(gunzipSync(isi).toString("utf8")), lengkap: true } as Buku);
  siap.set(slug, buku);
  return buku;
}

function pasangProlog(b: Buku): Buku {
  const baru = prolog[b.slug];
  if (!baru) return b;
  return {
    ...b,
    versi: sidik(b.versi + JSON.stringify(baru)).toString("hex").slice(0, 10), // berubah = unduhan pembaca ikut diperbarui
    bab: b.bab.map((x) => (x.id === baru.id ? { ...x, ...baru, isi: [x.isi[0], ...baru.isi] } : x)),
    kredit: [...baru.isi.flatMap((h) => (h.foto ? [{ ket: h.foto.ket, kredit: h.foto.kredit, lisensi: h.foto.lisensi }] : [])), ...b.kredit],
  };
}

/** Versi cuplikan: hanya bab pertama (Prolog) yang berisi teks, sisanya judul saja. */
export function cuplikan(b: Buku): Buku {
  return { ...b, lengkap: false, bab: b.bab.map((x, i) => (i === 0 ? x : { ...x, isi: [] })) };
}

// ---- Lisensi: cookie bertanda tangan, tidak bisa dipalsukan tanpa BOOK_KEY ----
export const namaCookie = (slug: string) => `lb_lisensi_${slug}`;
export const umurCookie = SETAHUN;

const sidik = (s: string) => createHash("sha256").update(s).digest();
const sama = (a: string, b: string) => timingSafeEqual(sidik(a), sidik(b));

function tanda(pesan: string) {
  const k = kunci();
  return k ? createHmac("sha256", k).update(`lisensi:${pesan}`).digest("base64url") : null;
}

/** Panggil ini juga dari webhook pembayaran nanti, setelah status "lunas" dikonfirmasi. */
export function buatLisensi(slug: string): string | null {
  const pesan = `${slug}.${Math.floor(Date.now() / 1000) + SETAHUN}`;
  const t = tanda(pesan);
  return t && `${pesan}.${t}`;
}

export function cekLisensi(slug: string, nilai?: string): boolean {
  const [s, habis, t] = (nilai ?? "").split(".");
  if (s !== slug || !t || !(Number(habis) > Date.now() / 1000)) return false;
  const benar = tanda(`${s}.${habis}`);
  return !!benar && sama(benar, t);
}

export function cekKode(kode: string): boolean {
  const rapi = kode.trim().toUpperCase();
  const daftar = (process.env.BOOK_ACCESS_CODES ?? "").split(",").map((k) => k.trim().toUpperCase()).filter(Boolean);
  return rapi.length > 0 && daftar.some((k) => sama(k, rapi));
}
