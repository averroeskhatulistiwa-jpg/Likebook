"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { fotoBuku, type Buku } from "./buku";

// ---- Unduhan: disimpan di Cache Storage browser, dibaca lagi tanpa internet ----
// Nama & alamat ini juga dipakai public/sw.js. Ubah dua-duanya kalau mau ganti.
const namaCache = (slug: string) => `lb-buku-${slug}`;
const alamatIsi = (slug: string) => `/api/buku/${slug}`;
const KABAR = "lb-unduhan";

export type Unduhan = { bait: number; lengkap: boolean; versi: string };

const bisaSimpan = () => typeof window !== "undefined" && "caches" in window;

export async function bukuTersimpan(slug: string): Promise<Buku | null> {
  if (!bisaSimpan() || !(await caches.has(namaCache(slug)))) return null;
  const r = await (await caches.open(namaCache(slug))).match(alamatIsi(slug));
  return r ? ((await r.json()) as Buku) : null;
}

export async function infoUnduhan(slug: string): Promise<Unduhan | null> {
  const buku = await bukuTersimpan(slug);
  if (!buku) return null;
  const c = await caches.open(namaCache(slug));
  let bait = 0;
  for (const k of await c.keys()) bait += (await (await c.match(k))!.blob()).size;
  return { bait, lengkap: buku.lengkap, versi: buku.versi };
}

export async function ambilBuku(slug: string): Promise<Buku> {
  const r = await fetch(alamatIsi(slug), { cache: "no-store" });
  if (!r.ok) throw new Error(((await r.json().catch(() => null)) as { pesan?: string } | null)?.pesan ?? "Buku gagal dimuat.");
  return (await r.json()) as Buku;
}

/** Unduh teks, foto, dan halaman aplikasinya. Isi buku ditulis TERAKHIR, jadi unduhan setengah jalan tidak dianggap jadi. */
export async function unduhBuku(slug: string, sampul: string, maju: (persen: number) => void): Promise<Buku> {
  if (!bisaSimpan() || !("serviceWorker" in navigator)) throw new Error("Browser ini belum mendukung baca offline.");
  maju(4);
  const [buku] = await Promise.all([ambilBuku(slug), siapkanAplikasi(slug)]);
  const c = await caches.open(namaCache(slug));
  const berkas = [sampul, ...fotoBuku(buku)];
  let selesai = 0;
  maju(20);
  await Promise.all(berkas.map(async (u) => {
    await c.add(u);
    maju(20 + Math.round((++selesai / berkas.length) * 78));
  }));
  await simpanIsi(slug, buku);
  // Minta browser tidak menghapus unduhan saat memori penuh.
  await navigator.storage?.persist?.().catch(() => false);
  maju(100);
  window.dispatchEvent(new Event(KABAR));
  return buku;
}

async function simpanIsi(slug: string, buku: Buku) {
  const c = await caches.open(namaCache(slug));
  await c.put(alamatIsi(slug), new Response(JSON.stringify(buku), { headers: { "Content-Type": "application/json" } }));
}

/** Unduhan lama ikut diperbarui kalau ada revisi, atau kalau cuplikan sudah jadi versi lengkap. */
export async function segarkanUnduhan(lama: Buku): Promise<Buku> {
  const baru = await ambilBuku(lama.slug);
  if (baru.versi === lama.versi && baru.lengkap === lama.lengkap) return lama;
  if (lama.lengkap && !baru.lengkap) return lama; // lisensi di browser habis: unduhan tetap milik pembaca
  const c = await caches.open(namaCache(lama.slug));
  await c.addAll(fotoBuku(baru));
  await simpanIsi(lama.slug, baru);
  window.dispatchEvent(new Event(KABAR));
  return baru;
}

export async function hapusUnduhan(slug: string) {
  await caches.delete(namaCache(slug));
  window.dispatchEvent(new Event(KABAR));
}

/** Pasang service worker lalu minta ia menyimpan halaman rak + layar baca. */
async function siapkanAplikasi(slug: string) {
  await navigator.serviceWorker.register("/sw.js");
  const { active } = await navigator.serviceWorker.ready;
  await new Promise<void>((ok, gagal) => {
    const saluran = new MessageChannel();
    const batas = setTimeout(() => gagal(new Error("Unduhan terlalu lama. Cek internetmu lalu coba lagi.")), 45000);
    saluran.port1.onmessage = (e) => {
      clearTimeout(batas);
      if (e.data?.ok) ok(); else gagal(new Error("Unduhan terputus. Cek internetmu lalu coba lagi."));
    };
    active!.postMessage({ jenis: "simpan-aplikasi", halaman: ["/perpustakaan", `/baca/${slug}`] }, [saluran.port2]);
  });
}

export function useUnduhan(slug: string) {
  const [info, setInfo] = useState<Unduhan | null | undefined>(undefined); // undefined = masih dicek
  const [persen, setPersen] = useState<number | null>(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let hidup = true;
    const cek = () => infoUnduhan(slug).catch(() => null).then((x) => hidup && setInfo(x));
    cek();
    window.addEventListener(KABAR, cek);
    return () => { hidup = false; window.removeEventListener(KABAR, cek); };
  }, [slug]);

  const unduh = useCallback(async (sampul: string) => {
    setGalat("");
    try {
      return await unduhBuku(slug, sampul, setPersen);
    } catch (e) {
      setGalat(e instanceof TypeError ? "Unduhan terputus. Cek internetmu lalu coba lagi." : (e as Error).message);
      return null;
    } finally {
      setPersen(null);
    }
  }, [slug]);

  return { info, persen, galat, unduh };
}

export function useOnline() {
  return useSyncExternalStore(
    (kabari) => {
      window.addEventListener("online", kabari);
      window.addEventListener("offline", kabari);
      return () => { window.removeEventListener("online", kabari); window.removeEventListener("offline", kabari); };
    },
    () => navigator.onLine,
    () => true,
  );
}

// ---- Jejak baca: posisi, titik, dan jurnal. Semua tersimpan di perangkat pembaca. ----
export type Titik = { id: string; n: number; isi: string; at: string };
export type JejakAksi = { langkah: number[]; catatan: string; selesai?: string };
export type Jejak = {
  posisi: { bab: number; id: string } | null;
  halaman: number; // halaman terjauh yang pernah dibaca
  titik: Titik[];
  benang: string; // kesimpulan pembaca dari titik-titiknya
  aksi: Record<number, JejakAksi>;
};
export type Selera = { tema: "terang" | "hangat" | "malam"; ukuran: number; spasi: number; rata: boolean; fokus: boolean; laju: number };

export const jejakKosong: Jejak = { posisi: null, halaman: 0, titik: [], benang: "", aksi: {} };
export const seleraAwal: Selera = { tema: "terang", ukuran: 19, spasi: 1.55, rata: true, fokus: false, laju: 1 };

export function bacaLokal<T extends object>(kunci: string, awal: T): T {
  try {
    return { ...awal, ...(JSON.parse(localStorage.getItem(kunci) ?? "{}") as Partial<T>) };
  } catch {
    return awal;
  }
}

export const kunciJejak = (slug: string) => `lb_jejak_${slug}`;

/** State yang otomatis tersimpan di perangkat. `siap` = data lama sudah dimuat. */
export function useLokal<T extends object>(kunci: string, awal: T) {
  const [nilai, setNilai] = useState<T>(awal);
  const [siap, setSiap] = useState(false);
  const awalRef = useRef(awal);

  useEffect(() => { setNilai(bacaLokal(kunci, awalRef.current)); setSiap(true); }, [kunci]);
  useEffect(() => {
    if (!siap) return;
    try { localStorage.setItem(kunci, JSON.stringify(nilai)); } catch {}
  }, [kunci, nilai, siap]);

  return [nilai, setNilai, siap] as const;
}
