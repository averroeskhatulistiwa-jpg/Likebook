"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/dashboard")) return null;
  return (
    <footer className="invert footer">
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
        <div>
          <div className="ys" style={{ fontSize: 36 }}>likebook</div>
          <p style={{ margin: "8px 0 0", fontSize: 13 }}>
            Seri e-book biografi aplikatif.
            <br />
            Belajar dari mereka, tumbuh bersama.
          </p>
        </div>
        <div style={{ display: "flex", gap: 40, flexWrap: "wrap", fontSize: 13 }}>
          <div>
            <div className="lbl">Toko</div>
            <Link href="/jelajahi" style={{ display: "block" }}>Jelajahi</Link>
            <Link href="/perpustakaan" style={{ display: "block" }}>Perpustakaanku</Link>
            <Link href="/tentang" style={{ display: "block" }}>Tentang kami</Link>
          </div>
          <div>
            <div className="lbl">Bantuan</div>
            <Link href="/produk/think-different-steve-jobs#faq" style={{ display: "block" }}>FAQ</Link>
            <span style={{ display: "block" }}>Kontak</span>
          </div>
          <div>
            <div className="lbl">Lainnya</div>
            <Link href="/dashboard" prefetch={false} style={{ display: "block" }}>Dashboard penjual</Link>
            <span style={{ display: "block" }}>Syarat &amp; ketentuan</span>
          </div>
        </div>
      </div>
      <div className="wrap" style={{ marginTop: 32, fontSize: 12 }}>
        © 2026 likebook.id · Sampul Vol. 01 versi sementara
      </div>
    </footer>
  );
}
