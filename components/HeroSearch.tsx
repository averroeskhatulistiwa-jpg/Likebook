"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/jelajahi${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
      }}
    >
      <label className="sr" htmlFor="hero-q">Cari tokoh</label>
      <input id="hero-q" placeholder="Cari tokoh atau topik…" value={q} onChange={(e) => setQ(e.target.value)} />
      <button type="submit" aria-label="Cari" style={{ background: "none", border: 0, cursor: "pointer", padding: 4 }}>⌕</button>
    </form>
  );
}
