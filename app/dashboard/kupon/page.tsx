"use client";

import { useState } from "react";
import { coupons as builtin, rupiah } from "@/lib/data";
import { paid, sum } from "@/lib/analytics";
import { saveCoupons, type Coupon } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";
import { Badge, Head, Panel } from "@/components/dash/ui";

export default function DashCoupons() {
  const { coupons: custom, orders, ready } = useStoreData();
  const [code, setCode] = useState("");
  const [pct, setPct] = useState(10);
  const [msg, setMsg] = useState("");

  // Kupon bawaan tampil juga; kalau diubah, disimpan sebagai kupon buatan dengan kode yang sama.
  const all: (Coupon & { builtin?: boolean })[] = [
    ...custom,
    ...Object.entries(builtin).filter(([c]) => !custom.some((x) => x.code === c)).map(([c, p]) => ({ code: c, pct: p, active: true, createdAt: "", builtin: true })),
  ];

  function add(e: React.FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (c.length < 3) return setMsg("Kode minimal 3 huruf/angka.");
    if (pct < 1 || pct > 90) return setMsg("Diskon antara 1–90%.");
    if (all.some((x) => x.code === c)) return setMsg("Kode itu sudah ada.");
    saveCoupons([{ code: c, pct, active: true, createdAt: new Date().toISOString() }, ...custom]);
    setCode("");
    setMsg(`Kupon ${c} aktif. Langsung bisa dipakai di halaman produk.`);
  }

  function toggle(c: Coupon) {
    const rest = custom.filter((x) => x.code !== c.code);
    saveCoupons([{ ...c, active: !c.active, createdAt: c.createdAt || new Date().toISOString() }, ...rest]);
  }

  function remove(c: Coupon) {
    saveCoupons(custom.filter((x) => x.code !== c.code));
  }

  if (!ready) return null;
  return (
    <>
      <Head title="Kupon" sub="Kode diskon untuk promo, misalnya buat followers Instagram." />
      <Panel title="Buat kupon baru">
        <form onSubmit={add} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <label className="field" style={{ flex: "1 1 220px" }}>Kode
            <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="MISAL: JOBS20" />
          </label>
          <label className="field" style={{ flex: "0 1 140px" }}>Diskon (%)
            <input className="input" type="number" min={1} max={90} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
          </label>
          <button className="btn btn-primary">Buat kupon</button>
        </form>
        {msg && <p className="ok" style={{ marginTop: 12, display: "inline-block" }}>{msg}</p>}
      </Panel>
      <Panel title={`${all.length} kupon`}>
        <div className="tbl-wrap">
          <table className="table">
            <thead><tr><th>Kode</th><th>Diskon</th><th>Dipakai</th><th>Pendapatan</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {all.map((c) => {
                const used = paid(orders).filter((o) => o.coupon === c.code);
                return (
                  <tr key={c.code}>
                    <td><b style={{ fontWeight: 500 }}>{c.code}</b>{c.builtin && <><br /><span style={{ fontSize: 12 }}>bawaan</span></>}</td>
                    <td>{c.pct}%</td>
                    <td>{used.length}x</td>
                    <td style={{ whiteSpace: "nowrap" }}>{rupiah(sum(used))}</td>
                    <td><Badge tone={c.active ? "ok" : "off"}>{c.active ? "aktif" : "nonaktif"}</Badge></td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="btn" style={{ minHeight: 34, padding: "0 12px", fontSize: 13 }} onClick={() => toggle(c)}>{c.active ? "Matikan" : "Aktifkan"}</button>{" "}
                      {!c.builtin && <button className="btn" style={{ minHeight: 34, padding: "0 12px", fontSize: 13 }} onClick={() => remove(c)}>Hapus</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
