"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ambilBuku, bukuTersimpan } from "@/lib/baca";
import { catatDengar, jejakDengar } from "@/lib/dengar";
import { episodeKilas, gambarBab, getKarya, type Episode, type Karya } from "@/lib/karya";
import { rekaman, type Waktu } from "@/lib/rekaman";
import { daftarSuara, lamaPotong, naskahSuara, pilihSuara, type Potong } from "@/lib/suara";

/** kunci = bab berikutnya belum terbuka, tamat = semua bab sudah selesai. */
export type Status = "diam" | "muat" | "main" | "jeda" | "kunci" | "tamat";
export type Tidur = "mati" | 15 | 30 | "bab";

type Keadaan = {
  karya: Karya | null;
  episode: Episode[];
  ke: number;
  status: Status;
  baris: Potong[];
  mulai: number[]; // detik mulai tiap kalimat
  total: number;
  i: number; // kalimat yang sedang dibacakan
  direkam: boolean; // false = suara perangkat, waktunya perkiraan
};
type Kendali = Keadaan & {
  pesan: string;
  laju: number;
  tidur: Tidur;
  penuh: boolean;
  siapkan: (slug: string) => Promise<Episode[]>;
  putar: (slug: string, ke?: number) => void;
  mainJeda: () => void;
  lompat: (detik: number) => void;
  geser: (detik: number) => void;
  pindahBab: (ke: number) => void;
  setLaju: (n: number) => void;
  setTidur: (t: Tidur) => void;
  setPenuh: (b: boolean) => void;
  tutup: () => void;
};

const awal: Keadaan = { karya: null, episode: [], ke: 0, status: "diam", baris: [], mulai: [], total: 0, i: 0, direkam: false };
const Konteks = createContext<Kendali | null>(null);
const KonteksDetik = createContext(0); // dipisah: berubah 4 kali per detik, jadi hanya bilah waktu yang ikut digambar ulang

export function usePemutar() {
  const c = useContext(Konteks);
  if (!c) throw new Error("usePemutar harus di dalam PemutarProvider");
  return c;
}
export const useDetik = () => useContext(KonteksDetik);

async function muatEpisode(k: Karya): Promise<Episode[]> {
  if (k.jenis === "kilas") return episodeKilas(k.slug);
  const buku = (!navigator.onLine && (await bukuTersimpan(k.slug).catch(() => null))) || (await ambilBuku(k.slug));
  return buku.bab.map((b) => {
    const r = rekaman[k.slug]?.[b.id];
    return { id: b.id, label: b.label, judul: r?.judul ?? b.judul, gambar: gambarBab(k.slug, b.id), antre: naskahSuara(b), detik: r?.detik };
  });
}

const cariKalimat = (mulai: number[], detik: number) => Math.max(0, mulai.findLastIndex((m) => m <= detik + 0.05));

export function PemutarProvider({ children }: { children: ReactNode }) {
  const [k, setK] = useState<Keadaan>(awal);
  const [detik, setDetik] = useState(0);
  const [pesan, setPesan] = useState("");
  const [laju, setLajuState] = useState(1);
  const [tidur, setTidurState] = useState<Tidur>("mati");
  const [penuh, setPenuh] = useState(false);

  // Mesin suara berjalan di luar React, jadi keadaan terbarunya disimpan di ref.
  const kini = useRef<Keadaan>(awal);
  const posisi = useRef(0);
  const lajuRef = useRef(1);
  const tidurRef = useRef<{ mode: Tidur; sampai: number }>({ mode: "mati", sampai: 0 });
  const giliran = useRef(0); // naik setiap suara dihentikan, supaya antrean lama tidak ikut lanjut
  const mulaiUcap = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const simpanan = useRef(new Map<string, Promise<Episode[]>>());
  const waktuRekaman = useRef(new Map<string, Waktu>());

  const ubah = useCallback((isi: Partial<Keadaan>) => { kini.current = { ...kini.current, ...isi }; setK(kini.current); }, []);
  const keDetik = useCallback((d: number) => { posisi.current = d; setDetik(d); }, []);
  const catat = useCallback(() => {
    const s = kini.current;
    if (s.karya && s.baris.length) catatDengar(s.karya.slug, { ke: s.ke, detik: Math.floor(posisi.current), total: Math.round(s.total) });
  }, []);

  const diamkan = useCallback(() => {
    giliran.current++;
    window.speechSynthesis?.cancel();
    audio.current?.pause();
  }, []);

  const siapkan = useCallback((slug: string) => {
    const ada = simpanan.current.get(slug);
    if (ada) return ada;
    const janji = muatEpisode(getKarya(slug)!);
    simpanan.current.set(slug, janji);
    janji.catch(() => simpanan.current.delete(slug)); // gagal: boleh dicoba lagi
    return janji;
  }, []);

  // ---- Suara perangkat: satu kalimat, satu ucapan ----
  const ucapkan = useCallback(async (dari: number) => {
    diamkan();
    const nomor = giliran.current;
    const semua = await daftarSuara();
    if (nomor !== giliran.current) return;
    const id = pilihSuara(semua, "id");
    const en = pilihSuara(semua, "en");
    if (!id) {
      ubah({ status: "jeda" });
      setPesan("Perangkat ini belum punya suara Bahasa Indonesia. Tambahkan lewat pengaturan Text-to-speech, atau pilih Baca.");
      return;
    }
    const jalan = (i: number) => {
      if (nomor !== giliran.current) return;
      const { baris, mulai, total } = kini.current;
      const p = baris[i];
      if (!p) { keDetik(total); habis.current(); return; }
      if (p.bahasa === "en" && !en) return jalan(i + 1);
      ubah({ i, status: "main" });
      keDetik(mulai[i]);
      mulaiUcap.current = 0;
      catat();
      const u = new SpeechSynthesisUtterance(p.teks);
      u.voice = p.bahasa === "en" ? en! : id;
      u.lang = u.voice.lang;
      u.rate = lajuRef.current * (p.judul ? 0.92 : 0.98);
      u.onstart = () => { mulaiUcap.current = performance.now(); };
      u.onend = () => setTimeout(() => jalan(i + 1), (p.jeda ?? 0) / lajuRef.current);
      u.onerror = () => { if (nomor === giliran.current) { diamkan(); ubah({ status: "jeda" }); setPesan("Suara berhenti. Tekan putar untuk lanjut."); } };
      window.speechSynthesis.speak(u);
    };
    jalan(dari);
  }, [catat, diamkan, keDetik, ubah]);

  const bunyikan = useCallback((d: number) => {
    const { baris, mulai, total, direkam } = kini.current;
    if (!baris.length) return;
    setPesan("");
    const aman = Math.max(0, Math.min(d, total - 0.5));
    if (!direkam) { void ucapkan(cariKalimat(mulai, aman)); return; }
    const a = audio.current!;
    if (a.error) a.load(); // tadi gagal dimuat, coba lagi
    a.currentTime = aman;
    if (a.readyState < 1) { // berkas belum terbaca: pastikan posisinya tetap benar setelah siap
      const nomor = giliran.current;
      a.addEventListener("loadedmetadata", () => { if (nomor === giliran.current && Math.abs(a.currentTime - aman) > 1) a.currentTime = aman; }, { once: true });
    }
    a.playbackRate = lajuRef.current;
    a.play().then(() => ubah({ status: "main" }), () => ubah({ status: "jeda" }));
  }, [ubah, ucapkan]);

  // ---- Buka satu bab ----
  const bukaBab = useCallback(async (ke: number, d = 0) => {
    diamkan();
    const nomor = giliran.current;
    const { karya, episode } = kini.current;
    const e = episode[ke];
    if (!karya || !e) return;
    const rek = rekaman[karya.slug]?.[e.id];
    let baris = e.antre;
    let mulai: number[] = [];
    let total = 0;
    if (rek) {
      try {
        let w = waktuRekaman.current.get(rek.waktu);
        if (!w) {
          const r = await fetch(rek.waktu);
          if (!r.ok) throw new Error(rek.waktu);
          waktuRekaman.current.set(rek.waktu, (w = (await r.json()) as Waktu));
        }
        if (nomor !== giliran.current) return;
        baris = w.kalimat.map(([, teks], j) => ({ kunci: `r:${j}`, teks, bahasa: "id" }));
        mulai = w.kalimat.map(([m]) => m);
        total = w.detik;
      } catch {
        if (nomor === giliran.current) { ubah({ ke, status: "jeda" }); setPesan("Rekaman belum bisa dimuat. Cek internetmu lalu coba lagi."); }
        return;
      }
    } else {
      for (const p of baris) { mulai.push(total); total += lamaPotong(p); }
    }
    ubah({ ke, baris, mulai, total, i: 0, direkam: !!rek, status: baris.length ? "muat" : "kunci" });
    keDetik(0);
    setPesan("");
    if (!baris.length) return;
    if (rek && audio.current!.getAttribute("src") !== rek.mp3) audio.current!.src = rek.mp3;
    bunyikan(d);
  }, [bunyikan, diamkan, keDetik, ubah]);

  // Bab habis: berhenti kalau pewaktu tidur minta begitu, selain itu lanjut ke bab berikutnya.
  const habis = useRef(() => {});
  habis.current = () => {
    const { ke, episode } = kini.current;
    const berikut = episode[ke + 1];
    if (!berikut) { diamkan(); catat(); ubah({ status: "tamat" }); return; }
    if (tidurRef.current.mode === "bab") {
      tidurRef.current = { mode: "mati", sampai: 0 };
      setTidurState("mati");
      diamkan(); catat(); ubah({ status: "jeda" });
      return;
    }
    void bukaBab(ke + 1);
  };

  const putar = useCallback(async (slug: string, ke?: number) => {
    // Safari hanya mengizinkan suara yang dimulai langsung dari ketukan, jadi dibuka dulu dengan ucapan kosong.
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(""));
    if (!audio.current!.src) audio.current!.load(); // sama, untuk rekaman
    const karya = getKarya(slug)!;
    diamkan();
    const nomor = giliran.current;
    ubah({ ...awal, karya, status: "muat" });
    keDetik(0);
    setPesan("");
    setPenuh(true);
    try {
      const episode = await siapkan(slug);
      if (nomor !== giliran.current) return;
      const jejak = jejakDengar()[slug];
      const bab = jejak && episode[jejak.ke];
      // Jejak dari suara perangkat tidak cocok dengan waktu rekaman, jadi bab itu diputar dari awal.
      const cocok = !bab?.detik || Math.abs(jejak.total - bab.detik) < 2;
      const lanjut = !!bab?.antre.length && cocok && jejak.detik < jejak.total - 3 && (ke === undefined || ke === jejak.ke);
      ubah({ episode });
      await bukaBab(lanjut ? jejak.ke : ke ?? 0, lanjut ? jejak.detik : 0);
    } catch (e) {
      if (nomor !== giliran.current) return;
      ubah({ status: "jeda" });
      setPesan(e instanceof TypeError ? "Kamu sedang offline. Sambungkan internet dulu untuk mendengar." : (e as Error).message);
    }
  }, [bukaBab, diamkan, keDetik, siapkan, ubah]);

  const lompat = useCallback((d: number) => {
    const { mulai, total, baris, status } = kini.current;
    if (!baris.length) return;
    const aman = Math.max(0, Math.min(d, total - 0.5));
    ubah({ i: cariKalimat(mulai, aman) });
    keDetik(aman);
    if (status === "main") bunyikan(aman);
    else { if (status === "tamat") ubah({ status: "jeda" }); catat(); }
  }, [bunyikan, catat, keDetik, ubah]);
  const geser = useCallback((d: number) => lompat(posisi.current + d), [lompat]);

  const mainJeda = useCallback(() => {
    const { status, karya, baris } = kini.current;
    if (!karya) return;
    if (status === "main") { diamkan(); catat(); ubah({ status: "jeda" }); }
    else if (!baris.length && status !== "kunci") void putar(karya.slug);
    else if (status === "tamat") void bukaBab(0);
    else if (status === "jeda") bunyikan(posisi.current);
  }, [bukaBab, bunyikan, catat, diamkan, putar, ubah]);

  const pindahBab = useCallback((ke: number) => { if (ke >= 0 && ke < kini.current.episode.length) void bukaBab(ke); }, [bukaBab]);

  const setLaju = useCallback((n: number) => {
    lajuRef.current = n;
    setLajuState(n);
    if (audio.current) audio.current.playbackRate = n;
    if (kini.current.status === "main" && !kini.current.direkam) bunyikan(posisi.current);
  }, [bunyikan]);

  const setTidur = useCallback((t: Tidur) => {
    tidurRef.current = { mode: t, sampai: typeof t === "number" ? Date.now() + t * 60000 : 0 };
    setTidurState(t);
  }, []);

  const tutup = useCallback(() => { diamkan(); catat(); ubah(awal); setPenuh(false); }, [catat, diamkan, ubah]);

  // ---- Elemen audio untuk rekaman ----
  useEffect(() => {
    const a = (audio.current = new Audio());
    a.preload = "auto";
    const waktu = () => {
      if (a.paused) return;
      const i = cariKalimat(kini.current.mulai, a.currentTime);
      keDetik(a.currentTime);
      if (i !== kini.current.i) { ubah({ i }); catat(); }
    };
    const selesai = () => habis.current();
    const jeda = () => { if (kini.current.direkam && kini.current.status === "main" && !a.ended) ubah({ status: "jeda" }); };
    a.addEventListener("timeupdate", waktu);
    a.addEventListener("ended", selesai);
    const gagal = () => {
      if (!kini.current.direkam) return;
      ubah({ status: "jeda" });
      setPesan("Rekaman belum bisa dimuat. Cek internetmu lalu coba lagi.");
    };
    a.addEventListener("pause", jeda); // misalnya ada telepon masuk
    a.addEventListener("error", gagal);
    return () => {
      giliran.current++;
      window.speechSynthesis?.cancel();
      a.pause();
      a.removeEventListener("timeupdate", waktu); a.removeEventListener("ended", selesai); a.removeEventListener("pause", jeda); a.removeEventListener("error", gagal);
    };
  }, [catat, keDetik, ubah]);

  // ---- Jam: menggerakkan bilah waktu suara perangkat, dan pewaktu tidur ----
  useEffect(() => {
    if (k.status !== "main") return;
    const t = setInterval(() => {
      const s = kini.current;
      if (!s.direkam && mulaiUcap.current) {
        const lewat = ((performance.now() - mulaiUcap.current) / 1000) * lajuRef.current;
        keDetik(Math.min(s.mulai[s.i + 1] ?? s.total, s.mulai[s.i] + lewat));
      }
      const z = tidurRef.current;
      if (z.sampai && Date.now() >= z.sampai) {
        setTidur("mati");
        diamkan(); catat(); ubah({ status: "jeda" });
      }
    }, 250);
    return () => clearInterval(t);
  }, [k.status, catat, diamkan, keDetik, setTidur, ubah]);

  // ---- Tombol di layar kunci & earphone (berlaku untuk rekaman) ----
  const bab = k.episode[k.ke];
  useEffect(() => {
    if (!("mediaSession" in navigator) || !k.karya || !bab || !k.direkam) return;
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata({ title: bab.judul, artist: k.karya.judul, album: "likebook", artwork: [{ src: k.karya.sampul, type: "image/webp" }] });
    const aksi: [MediaSessionAction, () => void][] = [
      ["play", mainJeda], ["pause", mainJeda], ["seekbackward", () => geser(-15)], ["seekforward", () => geser(15)],
      ["previoustrack", () => pindahBab(k.ke - 1)], ["nexttrack", () => pindahBab(k.ke + 1)],
    ];
    for (const [a, f] of aksi) ms.setActionHandler(a, f);
    return () => { for (const [a] of aksi) ms.setActionHandler(a, null); ms.metadata = null; };
  }, [bab, geser, k.direkam, k.karya, k.ke, mainJeda, pindahBab]);

  const nilai = useMemo<Kendali>(() => ({
    ...k, pesan, laju, tidur, penuh, siapkan, putar, mainJeda, lompat, geser, pindahBab, setLaju, setTidur, setPenuh, tutup,
  }), [k, pesan, laju, tidur, penuh, siapkan, putar, mainJeda, lompat, geser, pindahBab, setLaju, setTidur, tutup]);

  return <Konteks.Provider value={nilai}><KonteksDetik.Provider value={detik}>{children}</KonteksDetik.Provider></Konteks.Provider>;
}
