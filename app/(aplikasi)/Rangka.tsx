"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import Ikon from "@/app/baca/Ikon";

const TAB = [
  { href: "/app", label: "Beranda", ikon: "rumah" },
  { href: "/app/cari", label: "Cari", ikon: "cari" },
  { href: "/perpustakaan", label: "Rak", ikon: "rak" },
  { href: "/", label: "Toko", ikon: "toko" },
] as const;

function Tautan({ besar }: { besar: number }) {
  const path = usePathname();
  return TAB.map((t) => (
    <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}>
      <Ikon nama={t.ikon} besar={besar} /><span>{t.label}</span>
    </Link>
  ));
}

export function KepalaApp() {
  return (
    <header className="ap-kepala">
      <Link href="/app" className="logo ys">likebook</Link>
      <nav aria-label="Navigasi aplikasi" className="ap-lebar"><Tautan besar={18} /></nav>
      <ThemeToggle />
    </header>
  );
}

export function TabBawah() {
  return <nav aria-label="Navigasi aplikasi" className="ap-tab"><Tautan besar={23} /></nav>;
}
