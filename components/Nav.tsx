"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/jelajahi", label: "Jelajahi" },
  { href: "/#koleksi", label: "Seri", hide: true },
  { href: "/#cara", label: "Cara beli", hide: true },
  { href: "/tentang", label: "Tentang" },
];

export default function Nav() {
  const path = usePathname();
  if (path.startsWith("/dashboard")) return null;
  return (
    <nav className="nav" aria-label="Navigasi utama">
      <div className="nav-in">
        <Link href="/" className="logo ys">likebook</Link>
        <div className="nav-links">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${l.hide ? "hide-sm" : ""} ${path === l.href ? "active" : ""}`}
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
          <Link href="/perpustakaan" className="nav-cta">Perpustakaanku</Link>
        </div>
      </div>
    </nav>
  );
}
