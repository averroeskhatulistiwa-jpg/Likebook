"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import ThemeToggle from "@/components/ThemeToggle";
import { products } from "@/lib/data";
import { seedSample } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";

export const MENU = [
  ["/dashboard", "home", "Beranda"],
  ["/dashboard/produk", "book", "Produk"],
  ["/dashboard/penjualan", "receipt", "Penjualan"],
  ["/dashboard/pelanggan", "users", "Pelanggan"],
  ["/dashboard/analitik", "chart", "Analitik"],
  ["/dashboard/audiens", "megaphone", "Audiens"],
  ["/dashboard/kupon", "ticket", "Kupon"],
  ["/dashboard/email", "mail", "Email"],
  ["/dashboard/pencairan", "wallet", "Pencairan"],
  ["/dashboard/pengaturan", "gear", "Pengaturan"],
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
              <Icon name={icon} />{label}
            </Link>
          ))}
        </nav>
        <div className="dash-side-foot">
          <Link href="/" className="link">Lihat toko</Link>
          <ThemeToggle />
        </div>
      </aside>
      <div className="dash-main">
        {ready && orders.length === 0 && (
          <div className="card" style={{ padding: "18px 22px", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 14, maxWidth: "62ch" }}>Belum ada penjualan. Mau mencoba dashboard dengan data contoh 90 hari? Data contoh bisa dihapus kapan saja di Pengaturan.</span>
            <button className="btn btn-primary" onClick={() => seedSample(products[0])}>Isi data contoh</button>
          </div>
        )}
        <div key={path} className="dash-page">{children}</div>
      </div>
    </div>
  );
}
