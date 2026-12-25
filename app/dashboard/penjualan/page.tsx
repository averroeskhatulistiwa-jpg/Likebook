"use client";

import { useMemo, useState } from "react";
import { rupiah } from "@/lib/data";
import { download, inRange, paid, sum, toCSV, type Range } from "@/lib/analytics";
import { track, updateOrder, type Order } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";
import { Badge, Empty, Head, Kpi, Panel, RangePicker } from "@/components/dash/ui";

const fmt = (iso: string) => new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function DashSales() {
  const { orders, ready } = useStoreData();
  const [range, setRange] = useState<Range>(30);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"semua" | Order["status"]>("semua");
  const [open, setOpen] = useState<Order | null>(null);
  const [limit, setLimit] = useState(25);

  const list = useMemo(() => orders.filter((o) =>
    inRange(o.createdAt, range) &&
    (status === "semua" || o.status === status) &&
    (!q || `${o.id} ${o.name} ${o.email} ${o.versionName}`.toLowerCase().includes(q.toLowerCase()))
  ), [orders, range, status, q]);
  const lunas = paid(list);

  function exportCsv() {
    download(`penjualan-likebook-${range}hari.csv`, toCSV([
      ["ID", "Tanggal", "Nama", "Email", "Produk", "Versi", "Metode", "Kupon", "Sumber", "Subtotal", "Diskon", "Total", "Status"],
      ...list.map((o) => [o.id, fmt(o.createdAt), o.name, o.email, o.title, o.versionName, o.method, o.coupon ?? "", o.source ?? "", o.subtotal, o.discount, o.total, o.status]),
    ]));
  }

  function markPaid(o: Order) {
    updateOrder(o.id, { status: "lunas" });
    track("paid", o.slug, o.source);
    setOpen({ ...o, status: "lunas" });
  }

  if (!ready) return null;
  return (
    <>
      <Head title="Penjualan" sub="Semua pesanan yang masuk. Klik baris untuk lihat detail.">
        <RangePicker value={range} onChange={setRange} />
        <button className="btn" onClick={exportCsv} disabled={!list.length}>Ekspor CSV</button>
      </Head>

      <div className="kpis">
        <Kpi label="Pendapatan" value={rupiah(sum(lunas))} sub={`${range} hari`} tone="bg-kuning" />
        <Kpi label="Pesanan lunas" value={String(lunas.length)} />
        <Kpi label="Menunggu bayar" value={String(list.length - lunas.length)} />
        <Kpi label="Rata-rata per pesanan" value={rupiah(lunas.length ? Math.round(sum(lunas) / lunas.length) : 0)} />
      </div>

      <Panel title={`${list.length} pesanan`} action={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input className="input" style={{ minHeight: 40, width: 220 }} placeholder="Cari nama, email, ID…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pesanan" />
          <div className="seg" role="group" aria-label="Filter status">
            {(["semua", "lunas", "menunggu"] as const).map((s) => (
              <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
            ))}
          </div>
        </div>
      }>
        {list.length ? (
          <div className="tbl-wrap">
            <table className="table">
              <thead><tr><th>Tanggal</th><th>Pembeli</th><th>Versi</th><th>Metode</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {list.slice(0, limit).map((o) => (
                  <tr key={o.id} className="click" onClick={() => setOpen(o)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(o)}>
                    <td style={{ whiteSpace: "nowrap" }}>{fmt(o.createdAt)}</td>
                    <td>{o.name}<br /><span style={{ fontSize: 12 }}>{o.email}</span></td>
                    <td>{o.versionName}{o.coupon && <><br /><span style={{ fontSize: 12 }}>kupon {o.coupon}</span></>}</td>
                    <td>{o.method}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{rupiah(o.total)}</td>
                    <td><Badge tone={o.status === "lunas" ? "ok" : "wait"}>{o.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length > limit && <button className="btn" style={{ marginTop: 14 }} onClick={() => setLimit(limit + 25)}>Tampilkan lebih banyak</button>}
          </div>
        ) : <Empty text="Tidak ada pesanan di periode/filter ini." />}
      </Panel>

      {open && (
        <>
          <div className="scrim" onClick={() => setOpen(null)} />
          <aside className="drawer" role="dialog" aria-label={`Detail pesanan ${open.id}`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="lbl">Pesanan {open.id}</span>
              <button className="btn" style={{ minHeight: 36, padding: "0 12px" }} onClick={() => setOpen(null)} aria-label="Tutup">Tutup</button>
            </div>
            <h2 className="ys" style={{ fontSize: 30, margin: "16px 0 4px" }}>{rupiah(open.total)}</h2>
            <Badge tone={open.status === "lunas" ? "ok" : "wait"}>{open.status}</Badge>
            <table className="table" style={{ marginTop: 18 }}>
              <tbody>
                {[["Tanggal", fmt(open.createdAt)], ["Pembeli", open.name], ["Email", open.email], ["Produk", open.title], ["Versi", open.versionName],
                  ["Metode", open.method], ["Subtotal", rupiah(open.subtotal)], ["Diskon", open.discount ? `${rupiah(open.discount)} (${open.coupon})` : "–"],
                  ["Sumber", open.source ?? "–"], ["Progres baca", `hal. ${open.progress} dari 76`]].map(([k, v]) => (
                  <tr key={k}><th>{k}</th><td>{v}</td></tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
              {open.status === "menunggu" && <button className="btn btn-primary" onClick={() => markPaid(open)}>Tandai lunas (manual)</button>}
              <a className="btn" href={`mailto:${open.email}?subject=${encodeURIComponent("Pesanan likebook " + open.id)}`}>Email pembeli</a>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
