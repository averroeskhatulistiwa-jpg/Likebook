"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/dashboard") || path.startsWith("/baca")) return null;
  return (
    <footer className="footer band">
      <div className="wrap footer-cols">
        <p className="ys h-md" style={{ margin: 0, maxWidth: "14em" }}>Belajar dari mereka, tumbuh bersama.</p>
        <div>
          <span className="lbl">Toko</span>
          <ul>
            <li><Link href="/jelajahi">Koleksi</Link></li>
            <li><Link href="/perpustakaan">Perpustakaanku</Link></li>
            <li><Link href="/produk/think-different-steve-jobs#faq">Tanya jawab</Link></li>
          </ul>
        </div>
        <div>
          <span className="lbl">Belajar</span>
          <ul>
            <li><Link href="/kilas">Kilas Tokoh</Link></li>
            <li><Link href="/tentang">Tentang likebook</Link></li>
            <li><Link href="/tentang#klimaks">Cara kami mengecek fakta</Link></li>
          </ul>
        </div>
        <div>
          <span className="lbl">Lainnya</span>
          <ul>
            <li><Link href="/kilas#kredit">Kredit foto</Link></li>
            <li><Link href="/dashboard" prefetch={false}>Dashboard penjual</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap muted" style={{ marginTop: 56, display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between" }}>
        <span>© 2026 likebook.id</span>
        <span>Sampul Vol. 01 masih versi sementara.</span>
      </div>
      <div className="footer-word ys" aria-hidden="true" data-progress="in"><span>likebook</span></div>
    </footer>
  );
}
