"use client";

import { useEffect, useState } from "react";

// Pembatas buku di sisi kanan: menandai "babak" yang sedang dibaca.
export default function Ribbon({ chapters }: { chapters: { id: string; label: string }[] }) {
  const [on, setOn] = useState(chapters[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    chapters.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [chapters]);
  return (
    <nav className="ribbon" aria-label="Pembatas buku">
      {chapters.map((c) => (
        <a key={c.id} href={`#${c.id}`} className={on === c.id ? "on" : ""} aria-label={c.label}><span>{c.label}</span></a>
      ))}
    </nav>
  );
}
