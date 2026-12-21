"use client";

import { useState } from "react";
import type { Product } from "@/lib/data";

const TABS = ["Daftar isi", "Deskripsi", "Ulasan", "FAQ"] as const;

export default function Tabs({ product }: { product: Product }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Daftar isi");

  return (
    <section id="faq" className="card">
      <div role="tablist" style={{ display: "flex", gap: 4, padding: "0 12px", borderBottom: "2px solid var(--fg)", flexWrap: "wrap" }}>
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            style={{
              background: "none", border: 0, cursor: "pointer", padding: "14px 8px", fontSize: 14,
              fontWeight: tab === t ? 500 : 400, borderBottom: `3px solid ${tab === t ? "#FFC83D" : "transparent"}`,
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div style={{ padding: 20 }}>
        {tab === "Daftar isi" && (
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: 12 }}>
            {product.toc.map((c) => (
              <div
                key={c.name}
                className={c.highlight === "klimaks" ? "bg-kuning" : c.highlight === "aksi" ? "bg-tosca" : ""}
                style={{ display: "flex", justifyContent: "space-between", gap: 12, border: "2px solid var(--fg)", borderRadius: 12, padding: "14px 16px" }}
              >
                <span className="ys" style={{ fontSize: 18 }}>{c.name}</span>
                <span style={{ fontSize: 13, whiteSpace: "nowrap" }}>hal. {c.pages}</span>
              </div>
            ))}
          </div>
        )}
        {tab === "Deskripsi" && product.description.map((d) => <p key={d} style={{ maxWidth: 760 }}>{d}</p>)}
        {tab === "Ulasan" && <p>Belum ada ulasan. Ulasan pembeli akan tampil di sini setelah rilis.</p>}
        {tab === "FAQ" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {product.faq.map((f) => (
              <div key={f.q}><b style={{ fontWeight: 500 }}>{f.q}</b><br />{f.a}</div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
