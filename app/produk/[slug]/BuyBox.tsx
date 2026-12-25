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
    if (!c) return setMsg("Tulis kode promo dulu.");
    const pct = findCoupon(c);
    if (pct) {
      setApplied({ code: c, pct });
      setMsg(`Kode ${c} dipakai: hemat ${pct}%.`);
    } else {
      setApplied(null);
      setMsg("Kode promo tidak ditemukan.");
    }
  }

  function buy() {
    const qs = new URLSearchParams({ p: product.slug, v: ver });
    if (applied) qs.set("kode", applied.code);
    router.push(`/checkout?${qs.toString()}`);
  }

  return (
    <div style={{ display: "grid", gap: 14, width: "100%" }}>
      <span className="lbl" id="pilih-versi">Pilih versi</span>
      <div role="group" aria-labelledby="pilih-versi" style={{ display: "grid", gap: 10 }}>
        {product.versions.map((x) => (
          <button key={x.id} type="button" className="opt" onClick={() => setVer(x.id)} aria-pressed={x.id === ver}>
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="dot" />
              <span><span style={{ fontWeight: 500 }}>{x.name}</span><br /><span style={{ fontSize: 13 }}>{x.desc}</span></span>
            </span>
            <span style={{ whiteSpace: "nowrap" }}>{rupiah(x.price)}</span>
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <label htmlFor="promo" className="sr">Kode promo</label>
        <input id="promo" className="input" placeholder="Kode promo, misalnya LIKEBOOK10" value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="button" className="btn" onClick={apply}>Pakai</button>
      </div>
      {msg && <span className={applied ? "ok" : "err"} role="status">{msg}</span>}
      <button type="button" className="btn btn-primary btn-block" style={{ minHeight: 60, fontSize: 15 }} onClick={buy}>
        <span>Beli sekarang, {rupiah(total)}</span>{discount > 0 && <s style={{ fontWeight: 400 }}>{rupiah(v.price)}</s>}
      </button>
    </div>
  );
}
