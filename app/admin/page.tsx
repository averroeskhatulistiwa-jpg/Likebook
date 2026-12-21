"use client";

import { useState } from "react";
import { coupons, products, rupiah } from "@/lib/data";
import { resetDemo } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";

const MENU = ["Beranda", "Pesanan", "Pelanggan", "Produk", "Kupon"] as const;

export default function Admin() {
  const { orders, waitlist } = useStoreData();
  const [menu, setMenu] = useState<(typeof MENU)[number]>("Beranda");
  const paid = orders.filter((o) => o.status === "lunas");
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const conv = orders.length ? Math.round((paid.length / orders.length) * 100) : 0;

  // Penjualan 7 hari terakhir
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return { label: d.toLocaleDateString("id-ID", { weekday: "short" }), total: paid.filter((o) => o.createdAt.slice(0, 10) === key).reduce((s, o) => s + o.total, 0) };
  });
  const max = Math.max(1, ...days.map((d) => d.total));

  return (
    <div style={{ display: "flex", flexWrap: "wrap", minHeight: "80vh" }}>
      <aside className="invert" style={{ flex: "0 0 200px", padding: "24px 0" }}>
        <div className="lbl" style={{ padding: "0 20px 12px" }}>Admin · demo</div>
        {MENU.map((m) => (
          <button key={m} onClick={() => setMenu(m)} aria-current={menu === m ? "page" : undefined}
            style={{ display: "block", width: "100%", textAlign: "left", border: 0, padding: "10px 20px", cursor: "pointer", fontSize: 14,
              background: menu === m ? "var(--bg)" : "transparent", color: menu === m ? "var(--fg)" : "var(--bg)", fontWeight: menu === m ? 500 : 400 }}>
            {m}
          </button>
        ))}
      </aside>

      <div style={{ flex: "1 1 600px", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <div>
            <div className="lbl">Dashboard</div>
            <h1 className="ys" style={{ fontSize: 40 }}>Selamat datang, Khatulistiwa</h1>
          </div>
          <button className="btn" onClick={() => { if (confirm("Hapus semua data demo (pesanan & waitlist) di browser ini?")) resetDemo(); }}>Reset data demo</button>
        </div>

        {menu === "Beranda" && (
          <>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: 12 }}>
              {[
                ["Pendapatan", rupiah(revenue), "dari pesanan lunas", "bg-kuning"],
                ["Terjual", String(paid.length), "e-book", "bg-tosca"],
                ["Pesanan", String(orders.length), "termasuk menunggu", "bg-pink"],
                ["Konversi", `${conv}%`, "pesanan → lunas", "bg-oranye"],
              ].map(([k, v, s, c]) => (
                <div key={k} className={`card ${c}`} style={{ padding: 16 }}>
                  <div className="lbl">{k}</div>
                  <div className="ys" style={{ fontSize: 32 }}>{v}</div>
                  <div style={{ fontSize: 12 }}>{s}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h2 className="ys" style={{ fontSize: 22 }}>Penjualan 7 hari</h2>
                <span style={{ fontSize: 12 }}>{waitlist.length} orang di waitlist</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 180, marginTop: 16, borderBottom: "2px solid var(--fg)" }}>
                {days.map((d) => (
                  <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <div title={rupiah(d.total)} style={{ width: "100%", height: `${(d.total / max) * 140}px`, minHeight: d.total ? 6 : 0, background: "#FFC83D", border: d.total ? "2px solid var(--fg)" : 0, borderRadius: "8px 8px 0 0" }} />
                    <span style={{ fontSize: 11 }}>{d.label}</span>
                  </div>
                ))}
              </div>
              {paid.length === 0 && <p style={{ fontSize: 13 }}>Grafik muncul setelah penjualan pertama. Coba beli lewat halaman produk.</p>}
            </div>
          </>
        )}

        {menu === "Pesanan" && (
          <div className="card" style={{ overflowX: "auto" }}>
            <table className="table">
              <thead><tr><th>No.</th><th>Pembeli</th><th>Produk</th><th>Metode</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan={6}>Belum ada pesanan.</td></tr>}
                {orders.map((o) => (
                  <tr key={o.id}><td>{o.id}</td><td>{o.name}<br /><span style={{ fontSize: 11 }}>{o.email}</span></td><td>{o.versionName}</td><td>{o.method}</td><td>{rupiah(o.total)}</td>
                    <td><span className={o.status === "lunas" ? "ok" : "err"}>{o.status}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {menu === "Pelanggan" && (
          <div className="card" style={{ padding: 20 }}>
            <h2 className="ys" style={{ fontSize: 22 }}>Waitlist &quot;Kabari aku&quot; ({waitlist.length})</h2>
            {waitlist.length === 0 ? <p style={{ fontSize: 13 }}>Belum ada email.</p> : <ul>{waitlist.map((w) => <li key={w}>{w}</li>)}</ul>}
          </div>
        )}

        {menu === "Produk" && (
          <div className="card" style={{ overflowX: "auto" }}>
            <table className="table">
              <thead><tr><th>Produk</th><th>Versi & harga</th><th>Terjual</th><th>Status</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.slug}>
                    <td>Vol. {p.volume} · {p.title}</td>
                    <td>{p.versions.map((v) => `${v.name}: ${rupiah(v.price)}`).join(" · ")}</td>
                    <td>{paid.filter((o) => o.slug === p.slug).length}</td>
                    <td><span className="chip">Draf · siap rilis</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ padding: "0 14px", fontSize: 12 }}>Harga & teks produk diubah di file <code>lib/data.ts</code>.</p>
          </div>
        )}

        {menu === "Kupon" && (
          <div className="card" style={{ padding: 20 }}>
            <h2 className="ys" style={{ fontSize: 22 }}>Kupon aktif</h2>
            <ul>{Object.entries(coupons).map(([c, p]) => <li key={c}><b style={{ fontWeight: 500 }}>{c}</b> · diskon {p}%</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
