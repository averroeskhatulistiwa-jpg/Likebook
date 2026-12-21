"use client";

import Link from "next/link";
import { useState } from "react";
import { getProduct, products, rupiah } from "@/lib/data";
import { isEmail, updateOrder } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";

const TABS = ["Buku saya", "Riwayat pesanan", "Akun"] as const;

export default function Library() {
  const { orders: all, ready } = useStoreData();
  const orders = all.filter((o) => !o.demo);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Buku saya");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const owned = orders.filter((o) => o.status === "lunas");
  const total = products[0].pages;

  return (
    <div className="wrap" style={{ padding: "40px 24px 88px", display: "flex", flexDirection: "column", gap: 28 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
        <div>
          <div className="lbl">Halo, pembaca</div>
          <h1 className="ys" style={{ fontSize: "clamp(36px,4vw,52px)" }}>Perpustakaanku</h1>
        </div>
        <div role="tablist" className="invert" style={{ display: "flex", gap: 4, padding: 6, borderRadius: 999 }}>
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              style={{ border: 0, borderRadius: 999, padding: "8px 14px", cursor: "pointer", fontSize: 13,
                background: tab === t ? "var(--bg)" : "transparent", color: tab === t ? "var(--fg)" : "var(--bg)" }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "Buku saya" && (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px,1fr))" }}>
          {ready && owned.length === 0 && (
            <div className="card" style={{ padding: 24 }}>
              Belum ada buku. <Link href="/jelajahi">Jelajahi tokoh</Link> dan coba beli (mode demo, gratis).
            </div>
          )}
          {owned.map((o) => {
            const p = getProduct(o.slug) ?? products[0];
            const pct = Math.round((o.progress / total) * 100);
            return (
              <div key={o.id} className="card" style={{ display: "flex" }}>
                <div style={{ width: 130, flex: "none", background: "#fff", borderRight: "2px solid var(--fg)" }}>
                  <img src={p.cover} alt={`Sampul ${p.title}`} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
                </div>
                <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <div className="ys" style={{ fontSize: 18, lineHeight: 1.2 }}>{p.title}: {p.figure}</div>
                  <div style={{ fontSize: 12 }}>Vol. {p.volume} · {o.versionName}</div>
                  <div style={{ height: 10, border: "2px solid var(--fg)", borderRadius: 999, overflow: "hidden" }} aria-label={`Progres baca ${pct}%`}>
                    <div style={{ width: `${pct}%`, height: "100%", background: "#FF6A3D" }} />
                  </div>
                  <div style={{ fontSize: 12 }}>Progres baca: hal. {o.progress} dari {total}</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="btn btn-primary" style={{ minHeight: 40 }}
                      onClick={() => updateOrder(o.id, { progress: Math.min(total, o.progress + 8) })}>
                      {o.progress === 0 ? "Mulai baca" : o.progress >= total ? "Selesai ✓" : "Lanjut baca"}
                    </button>
                    <button className="btn" style={{ minHeight: 40 }} onClick={() => alertDemo()}>⤓ PDF</button>
                  </div>
                </div>
              </div>
            );
          })}
          <Link href="/jelajahi" className="card dashed" style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", minHeight: 200 }}>
            <span className="bg-tosca" style={{ width: 48, height: 48, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>+</span>
            <span className="ys" style={{ fontSize: 18 }}>Tambah koleksi</span>
            <span style={{ fontSize: 12 }}>Jelajahi volume lain</span>
          </Link>
        </div>
      )}

      {tab === "Riwayat pesanan" && (
        <div className="card" style={{ overflowX: "auto" }}>
          <table className="table">
            <thead><tr><th>No. pesanan</th><th>Produk</th><th>Metode</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={5}>Belum ada pesanan.</td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td><td>{o.title}</td><td>{o.method}</td><td>{rupiah(o.total)}</td>
                  <td><span className={o.status === "lunas" ? "ok" : "err"}>{o.status === "lunas" ? "Lunas" : "Menunggu"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "Akun" && (
        <form className="card" style={{ padding: 24, maxWidth: 520, display: "flex", flexDirection: "column", gap: 12 }}
          onSubmit={(e) => { e.preventDefault(); setSent(isEmail(email) ? `Link masuk dikirim ke ${email} (simulasi).` : "Email belum valid."); }}>
          <div className="ys" style={{ fontSize: 24 }}>Masuk tanpa kata sandi</div>
          <div style={{ fontSize: 13 }}>Kami kirim link masuk ke email kamu. Nanti pakai Supabase Auth.</div>
          <input className="input" type="email" placeholder="nama@email.com" value={email} onChange={(e) => { setEmail(e.target.value); setSent(""); }} aria-label="Email" />
          <button className="btn btn-primary">Kirim link masuk</button>
          {sent && <span className={sent.startsWith("Link") ? "ok" : "err"} role="status">{sent}</span>}
        </form>
      )}
    </div>
  );
}

function alertDemo() {
  window.open("/cover-vol01.jpg", "_blank", "noopener");
}
