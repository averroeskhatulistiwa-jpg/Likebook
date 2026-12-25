"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { comingSoon, products, rupiah } from "@/lib/data";
import { figures } from "@/lib/figures";
import HeroSearch from "./HeroSearch";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { href: "/jelajahi", label: "Koleksi" },
  { href: "/kilas", label: "Kilas Tokoh" },
  { href: "/tentang", label: "Tentang" },
];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const p = products[0];

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const out = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out); };
  }, [open]);

  if (path.startsWith("/dashboard") || path.startsWith("/baca")) return null;
  const close = () => setOpen(false);
  return (
    <nav ref={ref} className={`nav ${open ? "open" : ""} ${path.startsWith("/perpustakaan") ? "solid" : ""}`} aria-label="Navigasi utama">
      <div className="nav-in wrap">
        <Link href="/" className="logo ys" onClick={close}>likebook</Link>
        <div className="nav-links">
          <button type="button" aria-expanded={open} aria-controls="menu-besar" onClick={() => setOpen(!open)}>Menu</button>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={path.startsWith(l.href) ? "active" : ""} onClick={close}>{l.label}</Link>
          ))}
        </div>
        <div className="nav-right">
          <ThemeToggle />
          <Link href="/perpustakaan" className="btn hide-sm" onClick={close}>Perpustakaanku</Link>
          <button type="button" className="icon-btn burger" aria-expanded={open} aria-controls="menu-besar" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen(!open)}>
            <span><i /><i /></span>
          </button>
        </div>
      </div>
      <div className="mega" id="menu-besar" data-lenis-prevent="">
        <div className="wrap mega-in">
          <div className="mega-list mega-only-sm">
            {[...LINKS, { href: "/perpustakaan", label: "Perpustakaanku" }].map((l) => (
              <Link key={l.href} href={l.href} onClick={close}><span className="ys">{l.label}</span></Link>
            ))}
          </div>
          <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
            <span className="lbl">Volume pertama</span>
            <Link href={`/produk/${p.slug}`} onClick={close} style={{ display: "grid", gridTemplateColumns: "104px 1fr", gap: 18, textDecoration: "none", alignItems: "end" }}>
              <img src={p.cover} alt="" className="cover" style={{ border: "1px solid var(--line)" }} />
              <span>
                <span className="muted">Vol. {p.volume}, {p.category}</span><br />
                <span className="ys" style={{ fontSize: 24, lineHeight: 1.2 }}>{p.title}</span><br />
                <span style={{ fontSize: 13 }}>{p.figure}, mulai {rupiah(Math.min(...p.versions.map((v) => v.price)))}</span>
              </span>
            </Link>
          </div>
          <div className="mega-list">
            <span className="lbl" style={{ marginBottom: 8 }}>Belajar gratis: Kilas Tokoh</span>
            {figures.slice(0, 5).map((f) => (
              <Link key={f.slug} href={`/kilas/${f.slug}`} onClick={close}><span className="ys">{f.name}</span><span className="muted">{f.field}</span></Link>
            ))}
          </div>
          <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
            <div>
              <span className="lbl">Cari</span>
              <HeroSearch onDone={close} />
            </div>
            <p className="muted" style={{ margin: 0 }}>Volume berikutnya: {comingSoon.slice(0, 4).map((c) => c.field.toLowerCase()).join(", ")}, dan lainnya.</p>
          </div>
        </div>
      </div>
    </nav>
  );
}
