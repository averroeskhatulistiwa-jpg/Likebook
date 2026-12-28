"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Bab } from "@/lib/buku";
import { ambilWaktu, cariKalimat, rekaman, type Rekaman, type Waktu } from "@/lib/rekaman";
import { daftarSuara, naskahSuara, pilihSuara, type Potong } from "@/lib/suara";

/**
 * Mode Dengar: kalimat yang dibacakan menyala, lalu lanjut sendiri ke bab berikutnya.
 * Bab yang sudah direkam memakai suara narator. Bab lain, atau saat offline, memakai suara perangkat.
 */
export function useDengar({ slug, bab, laju, mulaiDari, babHabis }: {
  slug: string; bab: Bab | undefined; laju: number; mulaiDari: () => string | null; babHabis: () => boolean;
}) {
  const [status, setStatus] = useState<"mati" | "main" | "jeda">("mati");
  const [pesan, setPesan] = useState("");
  const ke = useRef(0);
  const giliran = useRef(0); // naik setiap kali suara dihentikan, supaya antrean lama tidak ikut lanjut
  const lanjutBab = useRef(false);
  const terkini = useRef({ bab, laju, babHabis });
  terkini.current = { bab, laju, babHabis };
  const audio = useRef<HTMLAudioElement | null>(null);
  const waktu = useRef<Waktu | null>(null); // terisi = yang sedang diputar adalah rekaman
  const [direkam, setDirekam] = useState(false);
  const pakaiRekaman = useCallback((w: Waktu | null) => { waktu.current = w; setDirekam(!!w); }, []);

  const sorot = (kunci: string | null) => {
    document.querySelectorAll("[data-dibaca]").forEach((x) => x.removeAttribute("data-dibaca"));
    const el = kunci && document.querySelector<HTMLElement>(`[data-k="${kunci}"]`);
    if (!el) return;
    el.setAttribute("data-dibaca", "");
    const { top, bottom } = el.getBoundingClientRect();
    if (top < 90 || bottom > window.innerHeight * 0.62) {
      const halus = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - window.innerHeight * 0.3, behavior: halus ? "smooth" : "instant" });
    }
  };

  const hentikan = useCallback(() => {
    giliran.current++;
    window.speechSynthesis?.cancel();
    audio.current?.pause();
  }, []);

  const tamat = useCallback(() => {
    sorot(null);
    lanjutBab.current = true;
    if (!terkini.current.babHabis()) { lanjutBab.current = false; setStatus("mati"); }
  }, []);

  /** Suara perangkat, mulai dari kalimat ke-i. Hasilnya false kalau tidak jadi bersuara. */
  const ucap = useCallback(async (mulai: number) => {
    hentikan();
    const nomor = giliran.current;
    pakaiRekaman(null);
    const suara = await daftarSuara();
    if (nomor !== giliran.current) return false;
    const id = pilihSuara(suara, "id");
    const en = pilihSuara(suara, "en");
    if (!id) {
      setStatus("mati");
      setPesan("Perangkat ini belum punya suara Bahasa Indonesia. Tambahkan di pengaturan Text-to-speech HP kamu.");
      return false;
    }
    const antre = terkini.current.bab ? naskahSuara(terkini.current.bab) : [];
    const jalan = (i: number) => {
      if (nomor !== giliran.current) return;
      ke.current = i;
      const p = antre[i];
      if (!p) return tamat();
      if (p.bahasa === "en" && !en) return jalan(i + 1);
      const u = new SpeechSynthesisUtterance(p.teks);
      u.voice = p.bahasa === "en" ? en! : id;
      u.lang = u.voice.lang;
      u.rate = terkini.current.laju;
      u.onend = () => setTimeout(() => jalan(i + 1), p.jeda ?? 0);
      u.onerror = () => { if (nomor === giliran.current) { setStatus("jeda"); setPesan("Suara berhenti. Tekan putar untuk lanjut."); } };
      sorot(p.kunci);
      window.speechSynthesis.speak(u);
    };
    setPesan("");
    setStatus("main");
    jalan(Math.max(0, Math.min(mulai, antre.length - 1)));
    return true;
  }, [hentikan, pakaiRekaman, tamat]);

  /** Putar rekaman yang waktunya sudah dimuat, mulai dari kalimat ke-i. */
  const bunyikan = useCallback(async (i: number) => {
    const a = audio.current!;
    const nomor = giliran.current;
    const { kalimat } = waktu.current!;
    ke.current = Math.max(0, Math.min(i, kalimat.length - 1));
    const [detik, , kunci] = kalimat[ke.current];
    if (a.error) a.load(); // tadi terputus, muat lagi
    a.currentTime = detik;
    a.playbackRate = terkini.current.laju;
    setPesan("");
    setStatus("main");
    sorot(kunci ?? null);
    await a.play();
    if (nomor === giliran.current && a.currentTime < detik - 1) a.currentTime = detik; // berkas baru terbaca setelah diputar
  }, []);

  const putarRekaman = useCallback(async (r: Rekaman, antre: Potong[], dari: number) => {
    hentikan();
    const nomor = giliran.current;
    const a = audio.current!;
    if (a.getAttribute("src") !== r.mp3 || a.error) a.src = r.mp3;
    a.load(); // langsung di dalam ketukan, supaya Safari mengizinkan suaranya
    setStatus("main");
    try {
      const w = await ambilWaktu(r);
      if (nomor !== giliran.current) return;
      pakaiRekaman(w);
      // Kalimat yang tidak diucapkan narator dilewati ke kalimat berikutnya yang ada suaranya.
      const urutan = new Map(antre.map((p, i) => [p.kunci, i]));
      await bunyikan(w.kalimat.findIndex(([, , k]) => k !== undefined && (urutan.get(k) ?? -1) >= dari));
    } catch {
      if (nomor !== giliran.current) return;
      if (await ucap(dari)) setPesan("Suara narator belum bisa dimuat, jadi dibacakan suara perangkat dulu.");
    }
  }, [bunyikan, hentikan, pakaiRekaman, ucap]);

  const mainkan = useCallback((dari: string | null) => {
    const b = terkini.current.bab;
    const antre = b ? naskahSuara(b) : [];
    if (!b || !antre.length) { setPesan("Bab ini belum terbuka, jadi belum bisa didengar."); return; }
    const i = Math.max(0, antre.findIndex((p) => p.kunci.startsWith(`${dari}:`)));
    const r = rekaman[slug]?.[b.id];
    if (r && navigator.onLine) void putarRekaman(r, antre, i);
    else if ("speechSynthesis" in window) void ucap(i);
    else setPesan("Browser ini belum mendukung mode Dengar.");
  }, [putarRekaman, slug, ucap]);

  const mulai = useCallback(() => mainkan(mulaiDari()), [mainkan, mulaiDari]);
  const jeda = useCallback(() => { hentikan(); setStatus("jeda"); }, [hentikan]);
  const geser = useCallback((n: number) => {
    if (!waktu.current) { void ucap(ke.current + n); return; }
    bunyikan(ke.current + n).catch(() => setStatus("jeda"));
  }, [bunyikan, ucap]);
  const lanjut = useCallback(() => geser(0), [geser]);
  const matikan = useCallback(() => { hentikan(); sorot(null); setStatus("mati"); setPesan(""); }, [hentikan]);

  // Pindah bab: teruskan membaca kalau pindahnya karena bab habis, selain itu berhenti.
  useEffect(() => {
    if (lanjutBab.current) { lanjutBab.current = false; mainkan(null); }
    else if (giliran.current) matikan();
  }, [bab?.id, mainkan, matikan]);

  // Kecepatan diganti di tengah jalan: rekaman cukup diubah lajunya, suara perangkat mengulang kalimat ini.
  const lajuLama = useRef(laju);
  useEffect(() => {
    if (lajuLama.current === laju) return;
    lajuLama.current = laju;
    if (waktu.current) { audio.current!.playbackRate = laju; return; }
    if (status === "main") ucap(ke.current);
  }, [laju, status, ucap]);

  // ---- Elemen audio untuk rekaman ----
  useEffect(() => {
    const a = (audio.current = new Audio());
    a.preload = "none";
    a.addEventListener("timeupdate", () => {
      if (a.paused || !waktu.current) return;
      const i = cariKalimat(waktu.current.kalimat.map(([m]) => m), a.currentTime);
      if (i === ke.current) return;
      ke.current = i;
      sorot(waktu.current.kalimat[i][2] ?? null);
    });
    a.addEventListener("ended", tamat);
    a.addEventListener("error", () => { if (waktu.current) { setStatus((s) => (s === "main" ? "jeda" : s)); setPesan("Suara berhenti. Cek internetmu, lalu tekan putar."); } });
    a.addEventListener("pause", () => { if (waktu.current && !a.ended) setStatus((s) => (s === "main" ? "jeda" : s)); }); // misalnya ada telepon masuk
    return hentikan;
  }, [hentikan, tamat]);

  return { status, pesan, direkam, mulai, jeda, lanjut, geser, matikan };
}
