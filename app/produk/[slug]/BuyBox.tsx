"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { rupiah, type Product } from "@/lib/data";
import { findCoupon } from "@/lib/coupons";

export default function BuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const [ver, setVer] = useState(product.versions[0].id);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{ code: string; pct: number } | null>(null);
  const [msg, setMsg] = useState("");

  const v = product.versions.find((x) => x.id === ver)!;
  const discount = applied ? Math.round((v.price * applied.pct) / 100) : 0;
  const total = v.price - discount;

  function apply() {
    const c = code.trim().toUpperCase();
    if (!c) return setMsg("Tulis kode promo dulu");
    const pct = findCoupon(c);
    if (pct) {
      setApplied({ code: c, pct });
      setMsg(`Kode ${c} dipakai: hemat ${pct}%`);
    } else {
      setApplied(null);
      setMsg("Kode promo tidak ditemukan");
    }
  }

  function buy() {
    const qs = new URLSearchParams({ p: product.slug, v: ver });
    if (applied) qs.set("kode", applied.code);
    router.push(`/checkout?${qs.toString()}`);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="card">
        <div className="lbl" style={{ padding: "12px 14px", borderBottom: "2px solid var(--fg)" }}>Pilih versi</div>
        {product.versions.map((x) => {
          const on = x.id === ver;
          return (
            <button
              key={x.id}
              type="button"
              onClick={() => setVer(x.id)}
              aria-pressed={on}
              style={{
                width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12,
                padding: "14px 16px", border: 0, borderBottom: "2px solid var(--fg)", cursor: "pointer", textAlign: "left",
                background: on ? "var(--fg)" : "var(--bg)", color: on ? "var(--bg)" : "var(--fg)",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid currentColor", background: on ? "#FFC83D" : "transparent", flex: "none" }} />
                <span><span style={{ fontWeight: 500 }}>{x.name}</span><br /><span style={{ fontSize: 13 }}>{x.desc}</span></span>
              </span>
              <span>{rupiah(x.price)}</span>
            </button>
          );
        })}
        <div style={{ display: "flex", gap: 8, padding: "12px 14px", alignItems: "center", flexWrap: "wrap" }}>
          <label htmlFor="promo" style={{ fontSize: 13 }}>Kode promo</label>
          <input id="promo" className="input" style={{ flex: 1, minHeight: 42, minWidth: 140 }} placeholder="LIKEBOOK10" value={code} onChange={(e) => setCode(e.target.value)} />
          <button type="button" className="btn" style={{ minHeight: 42 }} onClick={apply}>Pakai</button>
        </div>
        {msg && <div style={{ padding: "0 14px 12px" }}><span className={applied ? "ok" : "err"} role="status">{msg}</span></div>}
      </div>
      <button type="button" className="btn btn-primary btn-block" onClick={buy}>
        Beli sekarang · {rupiah(total)}{discount > 0 && <s style={{ fontWeight: 400, marginLeft: 6 }}>{rupiah(v.price)}</s>}
      </button>
      <a href="#sampel" className="btn btn-block">Baca sampel gratis (10 halaman)</a>
    </div>
  );
}
