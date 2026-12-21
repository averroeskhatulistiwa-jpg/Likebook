"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import { products } from "@/lib/data";
import { seedSample } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";

export const MENU = [
  ["/dashboard", "⌂", "Beranda"],
  ["/dashboard/produk", "▤", "Produk"],
  ["/dashboard/penjualan", "Rp", "Penjualan"],
  ["/dashboard/pelanggan", "☺", "Pelanggan"],
  ["/dashboard/analitik", "↗", "Analitik"],
  ["/dashboard/audiens", "✉", "Audiens"],
  ["/dashboard/kupon", "%", "Kupon"],
  ["/dashboard/email", "✎", "Email"],
  ["/dashboard/pencairan", "⇣", "Pencairan"],
  ["/dashboard/pengaturan", "⚙", "Pengaturan"],
] as const;

export default function DashShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { orders, ready } = useStoreData();

  return (
    <div className="dash">
      <aside className="dash-side">
        <Link href="/dashboard" className="logo ys">likebook</Link>
        <nav className="dash-nav" aria-label="Menu dashboard">
          {MENU.map(([href, icon, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
              <i aria-hidden="true">{icon}</i>{label}
            </Link>
          ))}
        </nav>
        <div className="dash-side-foot" style={{ marginTop: "auto", padding: "18px 22px 0", display: "grid", gap: 10, justifyItems: "start" }}>
          <ThemeToggle />
          <Link href="/" style={{ fontSize: 13 }}>← Lihat toko</Link>
        </div>
      </aside>
      <div className="dash-main">
        {ready && orders.length === 0 && (
          <div className="card bg-kuning" style={{ padding: "14px 18px", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", borderColor: "var(--ink)" }}>
            <span style={{ fontSize: 14 }}>Belum ada penjualan. Mau coba dashboard pakai data contoh 90 hari? Bisa dihapus kapan saja di Pengaturan.</span>
            <button className="btn" style={{ borderColor: "var(--ink)", color: "var(--ink)", minHeight: 40 }} onClick={() => seedSample(products[0])}>Isi data contoh</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
