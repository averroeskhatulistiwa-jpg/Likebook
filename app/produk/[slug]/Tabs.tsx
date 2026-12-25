"use client";

import { useState } from "react";
import type { Product } from "@/lib/data";

const TABS = ["Daftar isi", "Tentang buku", "Ulasan", "Tanya jawab"] as const;

export default function Tabs({ product }: { product: Product }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Daftar isi");

  return (
    <section id="faq" style={{ scrollMarginTop: 90 }}>
      <div role="tablist" className="tabs">
        {TABS.map((t) => (
          <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls="isi-tab" onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div key={tab} role="tabpanel" id="isi-tab" aria-labelledby={`tab-${tab}`} className="tabpanel">
        {tab === "Daftar isi" && (
          <ol className="toc">
            {product.toc.map((c) => (
              <li key={c.name}>
                <span className="ys">{c.name}</span>
                <span className="dots" aria-hidden="true" />
                <span style={{ fontSize: 13, whiteSpace: "nowrap" }}>hal. {c.pages}</span>
              </li>
            ))}
          </ol>
        )}
        {tab === "Tentang buku" && product.description.map((d) => <p key={d} className="lead" style={{ marginTop: 0 }}>{d}</p>)}
        {tab === "Ulasan" && <p className="lead" style={{ margin: 0 }}>Belum ada ulasan. Ulasan pembeli akan tampil di sini setelah buku dirilis.</p>}
        {tab === "Tanya jawab" && (
          <dl style={{ margin: 0 }}>
            {product.faq.map((f) => (
              <div key={f.q} style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
                <dt className="ys" style={{ fontSize: 23 }}>{f.q}</dt><dd style={{ margin: "6px 0 0", maxWidth: "60ch" }}>{f.a}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
