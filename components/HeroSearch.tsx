"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "./Icon";

export default function HeroSearch({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onDone?.();
        router.push(`/jelajahi${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
      }}
    >
      <label className="sr" htmlFor="hero-q">Cari tokoh atau topik</label>
      <input id="hero-q" placeholder="Cari tokoh atau topik" value={q} onChange={(e) => setQ(e.target.value)} />
      <button type="submit" aria-label="Cari"><span style={{ width: 20, height: 20, display: "block" }}><Icon name="search" /></span></button>
    </form>
  );
}
