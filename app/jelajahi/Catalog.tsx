"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { categories, comingSoon, products, rupiah } from "@/lib/data";
import { addWaitlist, isEmail } from "@/lib/store";

export default function Catalog() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState("Semua");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [remind, setRemind] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const query = q.trim().toLowerCase();
  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (cat === "Semua" || p.category === cat) &&
          (!query || [p.title, p.subtitle, p.figure, p.category].join(" ").toLowerCase().includes(query)),
      ),
    [cat, query],
  );
  const soon = onlyAvailable
    ? []
    : comingSoon.filter((c) => (cat === "Semua" || c.field === cat) && (!query || c.field.toLowerCase().includes(query)));

  return (
    <>
      <header className="section invert">
        <div className="wrap" style={{ padding: "56px 24px 40px", display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="lbl">Jelajahi</div>
          <h1 className="ys" style={{ fontSize: "clamp(38px,5vw,64px)", lineHeight: 1.05 }}>Pilih tokoh yang ingin kamu pelajari</h1>
          <label className="search" style={{ maxWidth: 720, borderColor: "var(--bg)" }}>
            <span className="sr">Cari</span>
            <input placeholder="Cari nama tokoh, topik, atau bidang…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="group" aria-label="Kategori">
            {categories.map((c) => (
              <button key={c} type="button" className={`pill ${cat === c ? "on" : ""}`} aria-pressed={cat === c} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="wrap" style={{ padding: "40px 24px 88px", display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <span className="muted">{list.length} tersedia · {soon.length} segera hadir</span>
          <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, cursor: "pointer" }}>
            <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} style={{ width: 20, height: 20, accentColor: "#FFC83D" }} />
            Hanya yang tersedia
          </label>
        </div>

        {list.map((p) => (
          <Link key={p.slug} href={`/produk/${p.slug}`} className="card" style={{ display: "flex", flexWrap: "wrap", textDecoration: "none" }}>
            <div style={{ flex: "0 1 260px", background: "#fff" }}>
              <img src={p.cover} alt={`Sampul Vol. ${p.volume} ${p.figure}`} className="cover" />
            </div>
            <div style={{ flex: "1 1 320px", padding: 24, display: "flex", flexDirection: "column", gap: 10, borderLeft: "2px solid var(--fg)" }}>
              <div style={{ display: "flex", gap: 6 }}><span className="chip chip-fill">Unggulan</span><span className="chip">{p.category}</span></div>
              <h2 className="ys" style={{ fontSize: 30, lineHeight: 1.15 }}>{p.title}: {p.subtitle}</h2>
              <p style={{ margin: 0, fontSize: 14 }}>{p.blurb}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                <span className="price-tag">mulai {rupiah(Math.min(...p.versions.map((v) => v.price)))}</span>
                <span className="muted">{p.pages} hal · {p.format}</span>
              </div>
            </div>
          </Link>
        ))}

        {list.length === 0 && soon.length === 0 && (
          <div className="card" style={{ padding: 32, textAlign: "center" }}>
            Belum ada tokoh yang cocok. Coba kata kunci lain atau pilih &quot;Semua&quot;.
          </div>
        )}

        <div className="grid grid-4">
          {soon.map((c) => (
            <div key={c.no} className="card dashed">
              <div className="tile-no ys" style={{ background: c.color, color: "#111111" }}>{c.no}</div>
              <div style={{ padding: 14, borderTop: "2px dashed var(--fg)", display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="ys" style={{ fontSize: 18 }}>[Tokoh Vol. {c.no}]</div>
                <div style={{ fontSize: 12 }}>{c.field} · Segera hadir</div>
                {remind === c.no ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!isEmail(email)) return setMsg("Email belum valid");
                      addWaitlist(email.trim().toLowerCase());
                      setMsg(`Oke, kamu dikabari saat Vol. ${c.no} rilis`);
                      setEmail("");
                    }}
                    style={{ display: "flex", flexDirection: "column", gap: 6 }}
                  >
                    <input className="input" style={{ minHeight: 40 }} type="email" placeholder="email kamu" value={email} onChange={(e) => { setEmail(e.target.value); setMsg(""); }} aria-label="Email pengingat" />
                    <button className="btn btn-primary" style={{ minHeight: 40 }}>Kirim</button>
                    {msg && <span style={{ fontSize: 12 }} role="status">{msg}</span>}
                  </form>
                ) : (
                  <button type="button" className="pill" onClick={() => { setRemind(c.no); setMsg(""); }}>Ingatkan saya</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
