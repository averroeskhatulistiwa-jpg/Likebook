"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Bab } from "@/lib/buku";

type Potong = { kunci: string; teks: string; bahasa: "id" | "en" };

/** Pecah paragraf jadi kalimat. Dipakai untuk teks di layar DAN suara, supaya sorotannya selalu pas. */
export function kalimat(teks: string): string[] {
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) return [teks];
  return Array.from(new Intl.Segmenter("id", { granularity: "sentence" }).segment(teks), (s) => s.segment);
}

function naskahSuara(bab: Bab): Potong[] {
  return bab.isi.flatMap((h) => {
    const p: Potong[] = [{ kunci: `${h.n}-j:0`, teks: h.judul, bahasa: "id" }];
    h.blok.forEach((b, i) => {
      const id = `${h.n}-${i}`;
      if (b.t === "p") kalimat(b.isi).forEach((k, j) => p.push({ kunci: `${id}:${j}`, teks: k, bahasa: "id" }));
      if (b.t === "kutip") p.push({ kunci: `${id}:0`, teks: b.isi, bahasa: "en" });
      if (b.t === "ol") b.isi.forEach((k, j) => p.push({ kunci: `${id}:${j}`, teks: k, bahasa: "id" }));
      if (b.t === "waktu") b.isi.forEach(([a, k], j) => p.push({ kunci: `${id}:${j}`, teks: `${a}. ${k}`, bahasa: "id" }));
    });
    return p;
  });
}

async function daftarSuara(): Promise<SpeechSynthesisVoice[]> {
  const s = window.speechSynthesis;
  if (s.getVoices().length) return s.getVoices();
  await new Promise<void>((ok) => {
    s.addEventListener("voiceschanged", () => ok(), { once: true });
    setTimeout(ok, 1500);
  });
  return s.getVoices();
}

function pilih(suara: SpeechSynthesisVoice[], bahasa: "id" | "en") {
  const cocok = suara.filter((v) => new RegExp(bahasa === "id" ? "^(id|in)\\b" : "^en\\b", "i").test(v.lang.replace("_", "-")));
  const lokal = cocok.find((v) => v.localService);
  return navigator.onLine ? (lokal ?? cocok[0]) : lokal; // offline: hanya suara yang tertanam di perangkat
}

/** Mode Dengar: buku dibacakan suara perangkat, kalimatnya menyala, lalu lanjut sendiri ke bab berikutnya. */
export function useDengar({ bab, laju, mulaiDari, babHabis }: {
  bab: Bab | undefined; laju: number; mulaiDari: () => string | null; babHabis: () => boolean;
}) {
  const [status, setStatus] = useState<"mati" | "main" | "jeda">("mati");
  const [pesan, setPesan] = useState("");
  const ke = useRef(0);
  const giliran = useRef(0); // naik setiap kali suara dihentikan, supaya antrean lama tidak ikut lanjut
  const lanjutBab = useRef(false);
  const terkini = useRef({ bab, laju, babHabis });
  terkini.current = { bab, laju, babHabis };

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
  }, []);

  const ucap = useCallback(async (mulai: number) => {
    const nomor = ++giliran.current;
    window.speechSynthesis.cancel();
    const suara = await daftarSuara();
    if (nomor !== giliran.current) return;
    const id = pilih(suara, "id");
    const en = pilih(suara, "en");
    if (!id) {
      setStatus("mati");
      setPesan("Perangkat ini belum punya suara Bahasa Indonesia. Tambahkan di pengaturan Text-to-speech HP kamu.");
      return;
    }
    const antre = terkini.current.bab ? naskahSuara(terkini.current.bab) : [];
    const jalan = (i: number) => {
      if (nomor !== giliran.current) return;
      ke.current = i;
      const p = antre[i];
      if (!p) {
        sorot(null);
        lanjutBab.current = true;
        if (!terkini.current.babHabis()) { lanjutBab.current = false; setStatus("mati"); }
        return;
      }
      if (p.bahasa === "en" && !en) return jalan(i + 1);
      const u = new SpeechSynthesisUtterance(p.teks);
      u.voice = p.bahasa === "en" ? en! : id;
      u.lang = u.voice.lang;
      u.rate = terkini.current.laju;
      u.onend = () => jalan(i + 1);
      u.onerror = () => { if (nomor === giliran.current) { setStatus("jeda"); setPesan("Suara berhenti. Tekan putar untuk lanjut."); } };
      sorot(p.kunci);
      window.speechSynthesis.speak(u);
    };
    setPesan("");
    setStatus("main");
    jalan(Math.max(0, Math.min(mulai, antre.length - 1)));
  }, []);

  const mulai = useCallback(() => {
    if (!("speechSynthesis" in window)) { setPesan("Browser ini belum mendukung mode Dengar."); return; }
    const dari = mulaiDari();
    const antre = terkini.current.bab ? naskahSuara(terkini.current.bab) : [];
    if (!antre.length) { setPesan("Bab ini belum terbuka, jadi belum bisa didengar."); return; }
    ucap(Math.max(0, antre.findIndex((p) => p.kunci.startsWith(`${dari}:`))));
  }, [mulaiDari, ucap]);

  const jeda = useCallback(() => { hentikan(); setStatus("jeda"); }, [hentikan]);
  const lanjut = useCallback(() => ucap(ke.current), [ucap]);
  const geser = useCallback((n: number) => ucap(ke.current + n), [ucap]);
  const matikan = useCallback(() => { hentikan(); sorot(null); setStatus("mati"); setPesan(""); }, [hentikan]);

  // Pindah bab: teruskan membaca kalau pindahnya karena bab habis, selain itu berhenti.
  useEffect(() => {
    if (lanjutBab.current) { lanjutBab.current = false; ucap(0); }
    else if (giliran.current) matikan();
  }, [bab?.id, ucap, matikan]);

  // Kecepatan diganti di tengah jalan: ulangi kalimat ini dengan laju baru.
  const lajuLama = useRef(laju);
  useEffect(() => {
    if (lajuLama.current === laju) return;
    lajuLama.current = laju;
    if (status === "main") ucap(ke.current);
  }, [laju, status, ucap]);

  useEffect(() => () => { giliran.current++; window.speechSynthesis?.cancel(); }, []);

  return { status, pesan, mulai, jeda, lanjut, geser, matikan };
}
