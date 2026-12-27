"use client";

import { useEffect, useState } from "react";

// Posisi dengar terakhir tiap karya, disimpan di perangkat pendengar.
export type JejakDengar = { ke: number; detik: number; total: number; at: number };
const KUNCI = "lb_dengar";
const KABAR = "lb-dengar";

export function jejakDengar(): Record<string, JejakDengar> {
  try { return JSON.parse(localStorage.getItem(KUNCI) ?? "{}"); } catch { return {}; }
}

export function catatDengar(slug: string, isi: Omit<JejakDengar, "at">) {
  try { localStorage.setItem(KUNCI, JSON.stringify({ ...jejakDengar(), [slug]: { ...isi, at: Date.now() } })); } catch {}
  window.dispatchEvent(new Event(KABAR));
}

export function useJejakDengar() {
  const [j, setJ] = useState<Record<string, JejakDengar>>({});
  useEffect(() => {
    const muat = () => setJ(jejakDengar());
    muat();
    window.addEventListener(KABAR, muat);
    return () => window.removeEventListener(KABAR, muat);
  }, []);
  return j;
}

export const jam = (d: number) => {
  const s = Math.max(0, Math.floor(d));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
export const menit = (d: number) => (d < 60 ? `${Math.max(1, Math.round(d))} dtk` : `${Math.round(d / 60)} mnt`);
