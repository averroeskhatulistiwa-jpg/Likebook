// Alat bersama untuk semua fitur "Dengar": memecah kalimat, menyusun naskah suara, dan memilih suara perangkat.
import type { Bab } from "./buku";

/** `jeda`: hening (ms) sesudah potongan ini, supaya terdengar seperti orang bercerita, bukan membaca daftar. */
export type Potong = { kunci: string; teks: string; bahasa: "id" | "en"; jeda?: number; judul?: boolean };

/** Pecah paragraf jadi kalimat. Dipakai untuk teks di layar DAN suara, supaya sorotannya selalu pas. */
export function kalimat(teks: string): string[] {
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) return [teks];
  return Array.from(new Intl.Segmenter("id", { granularity: "sentence" }).segment(teks), (s) => s.segment);
}

/** Satu paragraf jadi beberapa kalimat, dengan hening sebentar di ujungnya. */
export function paragraf(id: string, teks: string): Potong[] {
  const k = kalimat(teks);
  return k.map((isi, j) => ({ kunci: `${id}:${j}`, teks: isi, bahasa: "id", jeda: j === k.length - 1 ? 450 : 120 }));
}

export function naskahSuara(bab: Bab): Potong[] {
  return bab.isi.flatMap((h) => {
    const p: Potong[] = [{ kunci: `${h.n}-j:0`, teks: h.judul, bahasa: "id", jeda: 600, judul: true }];
    if (h.pembuka) p.push(...paragraf(`${h.n}-b`, h.pembuka));
    h.blok.forEach((b, i) => {
      const id = `${h.n}-${i}`;
      if (b.t === "p") p.push(...paragraf(id, b.isi));
      if (b.t === "sub") p.push({ kunci: `${id}:0`, teks: b.isi, bahasa: "id", jeda: 600, judul: true });
      // Kutipan yang punya terjemahan dibacakan terjemahannya saja, sama seperti rekaman narator.
      if (b.t === "kutip") p.push(b.arti ? { kunci: `${id}:1`, teks: b.arti, bahasa: "id", jeda: 600 } : { kunci: `${id}:0`, teks: b.isi, bahasa: "en", jeda: 600 });
      if (b.t === "ol") b.isi.forEach((k, j) => p.push({ kunci: `${id}:${j}`, teks: k, bahasa: "id", jeda: 400 }));
      if (b.t === "waktu") b.isi.forEach(([a, k], j) => p.push({ kunci: `${id}:${j}`, teks: `${a}. ${k}`, bahasa: "id", jeda: 400 }));
    });
    return p;
  });
}

/** Perkiraan lama (detik) sebuah potongan dibacakan pada kecepatan normal: sekitar 14 huruf per detik. */
export const lamaPotong = (p: Potong) => p.teks.length / 14 + (p.jeda ?? 0) / 1000 + 0.15;

export async function daftarSuara(): Promise<SpeechSynthesisVoice[]> {
  const s = window.speechSynthesis;
  if (s.getVoices().length) return s.getVoices();
  await new Promise<void>((ok) => {
    s.addEventListener("voiceschanged", () => ok(), { once: true });
    setTimeout(ok, 1500);
  });
  return s.getVoices();
}

// Suara yang paling alami biasanya memakai kata-kata ini di namanya.
const ALAMI = /natural|neural|enhanced|premium|siri|google/i;

export function pilihSuara(suara: SpeechSynthesisVoice[], bahasa: "id" | "en") {
  const cocok = suara
    .filter((v) => new RegExp(bahasa === "id" ? "^(id|in)\\b" : "^en\\b", "i").test(v.lang.replace("_", "-")))
    .filter((v) => navigator.onLine || v.localService); // offline: hanya suara yang tertanam di perangkat
  return cocok.find((v) => ALAMI.test(v.name)) ?? cocok.find((v) => v.localService) ?? cocok[0];
}
