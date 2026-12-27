"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Satu mesin untuk semua gerak di web. Komponen lain cukup memberi atribut:
// - [data-reveal]        : muncul saat masuk layar (jenisnya: left, right, zoom, clip, flip, rise, line)
// - .split               : judul muncul kata demi kata (lihat components/Split.tsx)
// - [data-count="36"]    : angka menghitung naik
// - [data-progress]      : mengisi variabel CSS --p (0 sampai 1) selama elemen melintasi layar
// - [data-progress=pin]  : --p dihitung selama bagian "menempel" (position: sticky); "in" = sampai terlihat utuh; "read" = garis baca
// - [data-steps="3"]     : bersama data-progress, mengisi data-step (0, 1, 2)
// - .spot, [data-tilt]   : kotak yang merespons kursor
const NO_SMOOTH = ["/dashboard", "/baca", "/app"];

export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smooth = !reduce && !NO_SMOOTH.some((p) => path.startsWith(p));
    const lenis = smooth ? new Lenis({ lerp: 0.11, anchors: { offset: -72 }, autoRaf: true }) : null;

    function countUp(el: HTMLElement) {
      const target = Number(el.dataset.count || 0);
      if (reduce) { el.textContent = target.toLocaleString("id-ID"); return; }
      const start = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - start) / 1600));
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 4))).toLocaleString("id-ID");
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add("in");
          if (el.dataset.count && !el.dataset.done) { el.dataset.done = "1"; countUp(el); }
          // Punggung buku bersembunyi di bawah rak, jadi raknya yang diamati.
          el.querySelectorAll('[data-reveal="rise"]').forEach((c) => c.classList.add("in"));
          io.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" },
    );

    const WATCH = "[data-reveal]:not(.in), .split:not(.in), [data-count]:not(.in)";
    let tracked: HTMLElement[] = [];
    let themed: HTMLElement[] = [];
    function scan() {
      document.querySelectorAll<HTMLElement>(WATCH).forEach((el) => {
        // Isi pembuka langsung tampil saat halaman dibuka, tidak menunggu scroll.
        if (el.closest(".hero, .khero, .page-head")) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in")));
        else io.observe(el.dataset.reveal === "rise" ? el.parentElement! : el);
      });
      tracked = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
      themed = Array.from(document.querySelectorAll<HTMLElement>("main [data-theme], main .invert, footer.invert"));
    }

    let lastY = window.scrollY;
    let raf = 0;
    function update() {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (Math.abs(y - lastY) > 6) {
        root.dataset.dir = y > lastY && y > 240 ? "down" : "up";
        lastY = y;
      }
      root.dataset.top = y < 24 ? "1" : "0";

      for (const el of tracked) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const mode = el.dataset.progress;
        const raw =
          mode === "pin" ? -r.top / Math.max(1, r.height - vh)
          : mode === "in" ? (vh - r.top) / Math.max(1, r.height)
          : mode === "read" ? (vh * 0.6 - r.top) / Math.max(1, r.height)
          : (vh - r.top) / (vh + r.height);
        const p = Math.min(1, Math.max(0, raw));
        el.style.setProperty("--p", p.toFixed(4));
        if (el.dataset.steps) {
          const n = Number(el.dataset.steps);
          const s = String(Math.min(n - 1, Math.floor(p * n)));
          if (el.dataset.step !== s) el.dataset.step = s;
        }
      }

      // Navigasi ikut warna bagian yang sedang ada di bawahnya.
      const nav = document.querySelector<HTMLElement>(".nav");
      if (nav) {
        let t = "";
        const probe = Math.max(0, nav.offsetTop - y) + 36;
        const page = root.dataset.theme === "dark" ? "dark" : "cream";
        for (const el of themed) {
          const r = el.getBoundingClientRect();
          if (r.top <= probe && r.bottom > probe) t = el.classList.contains("invert") ? (page === "dark" ? "cream" : "dark") : el.dataset.theme ?? "";
        }
        if (t) nav.dataset.theme = t; else delete nav.dataset.theme;
      }
    }
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };

    function onPointer(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const target = e.target as Element;
      const spot = target.closest?.<HTMLElement>(".spot");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const tilt = reduce ? null : target.closest?.("[data-tilt-area]")?.querySelector<HTMLElement>("[data-tilt]");
      if (tilt) {
        tilt.style.setProperty("--rx", (((e.clientX / window.innerWidth) - 0.5) * 30).toFixed(1));
        tilt.style.setProperty("--ry", (((e.clientY / window.innerHeight) - 0.5) * -14).toFixed(1));
      }
    }

    scan();
    update();
    // Isi halaman bisa berubah (filter katalog, tab), jadi elemen baru ikut dipantau.
    const mo = new MutationObserver(() => { scan(); request(); });
    mo.observe(document.body, { childList: true, subtree: true });
    const themeWatch = new MutationObserver(request);
    themeWatch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      lenis?.destroy();
      io.disconnect();
      mo.disconnect();
      themeWatch.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [path]);

  return null;
}
