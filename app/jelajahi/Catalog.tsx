"use client";

import Link from "next/link";
import { useMemo, useState, ViewTransition } from "react";
import Icon from "@/components/Icon";
import FigureCard from "@/components/FigureCard";
import Split from "@/components/Split";
import { categories, comingSoon, products, rupiah } from "@/lib/data";
import { figures } from "@/lib/figures";
import { addWaitlist, isEmail } from "@/lib/store";

export default function Catalog({ initialQ }: { initialQ: string }) {
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState("Semua");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [remind, setRemind] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const query = q.trim().toLowerCase();
  const has = (...t: string[]) => !query || t.join(" ").toLowerCase().includes(query);
  const list = useMemo(
    () => products.filter((p) => (cat === "Semua" || p.category === cat) && has(p.title, p.subtitle, p.figure, p.category)),
    [cat, query], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const soon = onlyAvailable ? [] : comingSoon.filter((c) => (cat === "Semua" || c.field === cat) && has(c.field));
  const free = figures.filter((f) => (cat === "Semua" || f.field === cat) && has(f.name, f.field, f.hook, f.mindset.title));
  const nothing = !list.length && !soon.length && !free.length;

  return (
    <>
      <header className="wrap page-head" style={{ display: "grid", gap: "clamp(28px, 4vw, 56px)" }}>
        <Split as="h1" className="ys h-xl" text="Pilih tokoh yang ingin kamu pelajari" />
        <div style={{ display: "grid", gap: 24 }} data-reveal="">
          <label className="search" style={{ maxWidth: 720 }}>
            <span style={{ width: 20, height: 20 }}><Icon name="search" /></span>
            <span className="sr">Cari</span>
            <input placeholder="Cari nama tokoh, topik, atau bidang" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }} role="group" aria-label="Bidang">
            {categories.map((c) => (
              <button key={c} type="button" className={`pill ${cat === c ? "on" : ""}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
            ))}
            <label style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 13, cursor: "pointer", marginLeft: 8, minHeight: 40 }}>
              <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} style={{ margin: 0 }} />
              Hanya yang bisa dibeli
            </label>
          </div>
        </div>
      </header>

      <div className="wrap" style={{ display: "grid", gap: "clamp(64px, 8vw, 130px)", paddingBottom: "clamp(88px, 12vw, 180px)" }}>
        {nothing && (
          <div className="empty">Belum ada tokoh yang cocok. Coba kata kunci lain, atau pilih “Semua”.</div>
        )}

        {list.map((p) => (
          <Link key={p.slug} href={`/produk/${p.slug}`} className="card spot catrow" data-reveal="">
            <div className="catcover">
              <ViewTransition name={`sampul-${p.slug}`} share="morph" default="none">
                <img src={p.cover} alt={`Sampul Vol. ${p.volume}, ${p.figure}`} className="cover" />
              </ViewTransition>
            </div>
            <div style={{ padding: "clamp(24px, 4vw, 60px)", display: "flex", flexDirection: "column", gap: 18 }}>
              <span className="muted">Vol. {p.volume}, {p.category}</span>
              <h2 className="ys h-lg">{p.title}</h2>
              <p style={{ margin: 0, maxWidth: "50ch" }}>{p.subtitle}. {p.blurb}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "end", marginTop: "auto", paddingTop: 24 }}>
                <span className="price-tag">mulai {rupiah(Math.min(...p.versions.map((v) => v.price)))}</span>
                <span className="muted">{p.pages} halaman, {p.format}</span>
              </div>
            </div>
          </Link>
        ))}

        {soon.length > 0 && (
          <section>
            <h2 className="ys h-md" style={{ marginBottom: 24 }} data-reveal="">Segera hadir</h2>
            <ol className="vols">
              {soon.map((c) => (
                <li key={c.no} className="soonrow" data-reveal="">
                  <span>{c.no}</span>
                  <span className="ys h-md">{c.field}</span>
                  {remind === c.no ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!isEmail(email)) return setMsg({ ok: false, text: "Email belum valid." });
                        addWaitlist(email.trim().toLowerCase());
                        setMsg({ ok: true, text: `Siap, kamu dikabari saat Vol. ${c.no} terbit.` });
                        setEmail("");
                      }}
                      noValidate
                      style={{ display: "grid", gap: 6, width: "min(100%, 380px)" }}
                    >
                      <span style={{ display: "flex", gap: 8 }}>
                        <input className="input" style={{ minHeight: 42 }} type="email" placeholder="nama@email.com" value={email} autoFocus onChange={(e) => { setEmail(e.target.value); setMsg(null); }} aria-label="Email pengingat" />
                        <button className="btn btn-primary" style={{ minHeight: 42 }}>Kirim</button>
                      </span>
                      {msg && <span className={msg.ok ? "ok" : "err"} role="status">{msg.text}</span>}
                    </form>
                  ) : (
                    <button type="button" className="pill" onClick={() => { setRemind(c.no); setMsg(null); }}>Ingatkan saya</button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {free.length > 0 && !onlyAvailable && (
          <section>
            <div className="rail-head" style={{ marginBottom: 28 }}>
              <h2 className="ys h-md" data-reveal="">Baca gratis dulu di Kilas Tokoh</h2>
              <Link href="/app" className="link">Baca atau dengar <span className="arr">→</span></Link>
            </div>
            <div className="grid grid-4">
              {free.slice(0, 4).map((f) => <FigureCard key={f.slug} f={f} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
