"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Satu komponen untuk semua animasi scroll di web:
// - [data-reveal]  : muncul halus saat masuk layar (pakai --d untuk jeda)
// - [data-speed]   : efek parallax (bergerak lebih lambat/cepat dari scroll)
// - [data-count]   : angka menghitung naik saat terlihat
// - .scroll-bar    : garis progres baca di atas layar
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const counts = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
    const parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-speed]"));
    const bar = document.querySelector<HTMLElement>(".scroll-bar");

    function countUp(el: HTMLElement) {
      const target = Number(el.dataset.count || 0);
      if (reduce) { el.textContent = target.toLocaleString("id-ID"); return; }
      const start = performance.now();
      const dur = 1400;
      const step = (t: number) => {
        const k = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * eased).toLocaleString("id-ID");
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
          io.unobserve(el);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
    counts.forEach((el) => io.observe(el));

    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
        if (reduce) return;
        for (const el of parallax) {
          const r = el.getBoundingClientRect();
          const mid = r.top + r.height / 2 - window.innerHeight / 2;
          el.style.setProperty("--py", `${(-mid * Number(el.dataset.speed)).toFixed(1)}px`);
        }
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [path]);

  return <div className="scroll-bar" aria-hidden="true" />;
}
