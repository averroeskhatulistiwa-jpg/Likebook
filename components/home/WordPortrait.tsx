"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { figures, portrait } from "@/lib/figures";
import Icon from "@/components/Icon";

// Wajah tokoh yang "diketik": tiap huruf berasal dari kisahnya sendiri, terang-gelapnya mengikuti foto.
// sprite.png = satu lajur foto kecil (COLS x ROWS per tokoh), urutannya harus sama dengan ORDER.
const COLS = 118;
const ROWS = 92;
export const ORDER = ["steve-jobs", "kartini", "marie-curie", "abraham-lincoln", "nikola-tesla", "florence-nightingale", "leonardo-da-vinci"];
const LEVELS = 16;
const HOLD = 6500;
const MORPH = 1500;

const people = ORDER.map((s) => figures.find((f) => f.slug === s)!);

export default function WordPortrait() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lens = useRef<HTMLImageElement>(null);
  const go = useRef<(i: number) => void>(() => {});
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  const idxRef = useRef(0);
  const f = people[idx];

  useEffect(() => {
    const el = box.current!, cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = COLS * ROWS;
    const texts = people.map((p) => (p.name + p.story.join("")).toUpperCase().replace(/[^A-Z0-9]/g, ""));
    const alphabet = [...new Set(texts.join(""))].sort();
    const code = new Map(alphabet.map((c, i) => [c, i]));
    const glyphs = texts.map((t) => Uint8Array.from({ length: N }, (_, i) => code.get(t[i % t.length])!));
    // Angka acak tetap per sel: jeda perubahan dan arah terbang saat di-scroll.
    const rnd = Float32Array.from({ length: N * 2 }, () => Math.random());

    let lum: Float32Array[] = [];
    let sprite: HTMLImageElement | null = null;
    let atlas: HTMLCanvasElement | null = null;
    let W = 0, H = 0, dpr = 1, ox = 0, oy = 0, cw = 0, ch = 0, gw = 0, gh = 0;
    let from = 0, to = 0, t0 = -1e9, scatter = 0;
    let raf = 0, timer = 0, visible = true, alive = true;

    function buildAtlas() {
      gw = Math.ceil(cw * 1.35 * dpr); gh = Math.ceil(ch * 1.15 * dpr);
      atlas = document.createElement("canvas");
      atlas.width = gw * alphabet.length; atlas.height = gh * LEVELS;
      const a = atlas.getContext("2d")!;
      const fam = getComputedStyle(document.body).fontFamily;
      a.textAlign = "center"; a.textBaseline = "middle";
      for (let l = 0; l < LEVELS; l++) {
        const k = (l + 1) / LEVELS;
        a.font = `${k > 0.62 ? 500 : 400} ${ch * 1.04 * dpr}px ${fam}`;
        a.fillStyle = `rgba(245,244,241,${Math.pow(k, 0.75).toFixed(3)})`;
        alphabet.forEach((c, i) => a.fillText(c, i * gw + gw / 2, l * gh + gh / 2));
      }
    }

    function resize() {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return; // sedang disembunyikan atau pindah halaman
      W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const ratio = 4 / 5; // foto 4:5
      let w = W, h = w / ratio;
      if (h < H) { h = H; w = h * ratio; }
      if (w > W * 1.12) { w = W * 1.12; h = w / ratio; }
      ox = (W - w) / 2; oy = Math.max(H - h, 0);
      cw = w / COLS; ch = h / ROWS;
      if (lens.current) Object.assign(lens.current.style, { left: `${ox}px`, top: `${oy}px`, width: `${w}px`, height: `${h}px`, maxWidth: "none" });
      buildAtlas(); request();
    }

    function draw(now: number) {
      raf = 0;
      if (!lum.length || !atlas?.width) return;
      const t = reduce ? 1 : Math.min(1, (now - t0) / MORPH);
      const A = lum[from], B = lum[to], ga = glyphs[from], gb = glyphs[to];
      ctx.clearRect(0, 0, cv.width, cv.height);
      const s = scatter * scatter;
      // Bayangan foto yang lembut di belakang huruf, supaya wajahnya tetap terbaca.
      const ghost = (p: number, a: number) => {
        if (!sprite || p >= people.length || a <= 0) return;
        ctx.globalAlpha = a * 0.3 * Math.max(0, 1 - s * 2.5);
        ctx.drawImage(sprite, 0.5, p * ROWS + 0.5, COLS - 1, ROWS - 1, ox * dpr, oy * dpr, COLS * cw * dpr, ROWS * ch * dpr);
        ctx.globalAlpha = 1;
      };
      const soft = Math.max(0, Math.min(1, (t - 0.2) / 0.7));
      ghost(from, 1 - soft); ghost(to, soft);
      for (let i = 0; i < N; i++) {
        const x = i % COLS, y = (i / COLS) | 0;
        // gelombang perubahan bergerak dari kiri ke kanan, dengan sedikit acak
        const start = (x / COLS) * 0.45 + rnd[i * 2] * 0.2;
        let k = (t - start) / 0.35;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        let v = A[i] + (B[i] - A[i]) * k;
        if (s > 0) v *= Math.max(0, 1 - s * 1.5);
        const l = (v * LEVELS) | 0;
        if (l < 1) continue;
        const mix = k > 0 && k < 1;
        const c = mix ? ((rnd[i * 2 + 1] * 97 + now * 0.03) | 0) % alphabet.length : k >= 1 ? gb[i] : ga[i];
        let px = ox + x * cw, py = oy + y * ch;
        if (s > 0) { px += (rnd[i * 2] - 0.5) * s * W * 0.7; py -= rnd[i * 2 + 1] * s * H * 0.75; }
        ctx.drawImage(atlas, c * gw, (l > LEVELS - 1 ? LEVELS - 1 : l) * gh, gw, gh, (px * dpr) | 0, (py * dpr) | 0, gw, gh);
      }
      if (t < 1) request();
    }
    const request = () => { if (!raf && visible) raf = requestAnimationFrame(draw); };

    function show(i: number) {
      if (i === to) return;
      from = to; to = i; t0 = performance.now();
      idxRef.current = i; setIdx(i); request(); schedule();
    }
    go.current = (i) => show((i + people.length) % people.length);
    function schedule() {
      clearTimeout(timer);
      if (reduce) return;
      timer = window.setTimeout(() => {
        if (visible && playingRef.current && !document.hidden && !el.classList.contains("lens")) show((to + 1) % people.length);
        else schedule();
      }, HOLD);
    }

    const img = new Image();
    img.src = "/tokoh/sprite.png";
    Promise.all([img.decode(), document.fonts.ready]).then(() => {
      if (!alive) return;
      const c = document.createElement("canvas"); c.width = COLS; c.height = ROWS * people.length;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.drawImage(img, 0, 0);
      sprite = img;
      const d = x.getImageData(0, 0, c.width, c.height).data;
      const blank = new Float32Array(N);
      lum = people.map((_, p) => Float32Array.from({ length: N }, (_, i) => d[(p * N + i) * 4] / 255));
      // Pembuka: tokoh pertama terketik dari kosong.
      lum.push(blank); glyphs.push(glyphs[0]);
      from = people.length; to = 0; t0 = performance.now() + 250;
      resize(); schedule();
    }).catch(() => {});

    const ro = new ResizeObserver(resize); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; request(); }); io.observe(el);
    const onScroll = () => {
      if (reduce) return;
      const r = el.getBoundingClientRect();
      const n = Math.min(1, Math.max(0, (window.innerHeight * 0.45 - r.bottom) / (window.innerHeight * 0.45) + 0.55));
      if (n !== scatter) { scatter = n; request(); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !lens.current) return;
      const r = lens.current.getBoundingClientRect();
      lens.current.style.setProperty("--lx", `${e.clientX - r.left}px`);
      lens.current.style.setProperty("--ly", `${e.clientY - r.top}px`);
      el.classList.add("lens");
    };
    const leave = () => el.classList.remove("lens");
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => {
      alive = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect();
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="hero-art">
      <div ref={box} className="wp" role="img" aria-label={`Potret ${f.name} yang tersusun dari huruf-huruf kisah hidupnya`}>
        <canvas ref={canvas} />
        <img ref={lens} className="wp-lens" src={portrait(f.slug)} alt="" />
      </div>
      <div className="wp-cap">
        <Link href={`/kilas/${f.slug}`} className="wp-name">
          <span key={f.slug}>
            <span className="ys h-md">{f.name}</span><br />
            <span className="muted">{f.years}, {f.field}</span>
          </span>
        </Link>
        <div className="wp-nav">
          <span className="muted" style={{ marginRight: 8 }}>{idx + 1}/{people.length}</span>
          <button type="button" className="icon-btn" onClick={() => go.current(idxRef.current - 1)} aria-label="Tokoh sebelumnya"><Icon name="left" /></button>
          <button type="button" className="icon-btn" onClick={() => { playingRef.current = !playing; setPlaying(!playing); }} aria-label={playing ? "Jeda pergantian tokoh" : "Lanjutkan pergantian tokoh"}><Icon name={playing ? "pause" : "play"} /></button>
          <button type="button" className="icon-btn" onClick={() => go.current(idxRef.current + 1)} aria-label="Tokoh berikutnya"><Icon name="right" /></button>
        </div>
      </div>
    </div>
  );
}
