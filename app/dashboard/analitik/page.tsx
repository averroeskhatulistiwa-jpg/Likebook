"use client";

import { useState } from "react";
import { rupiah } from "@/lib/data";
import { DAY, dayKey, delta, groupBy, inRange, paid, series, sum, type Range } from "@/lib/analytics";
import { useStoreData } from "@/lib/useStore";
import { BarChart, Head, HBars, Kpi, Panel, RangePicker } from "@/components/dash/ui";

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const num = (n: number) => n.toLocaleString("id-ID");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1).replace(".", ",")}%` : "–");

export default function DashAnalytics() {
  const { orders, events, ready } = useStoreData();
  const [range, setRange] = useState<Range>(30);
  const [metric, setMetric] = useState<"rp" | "jual" | "kunjungan">("rp");

  const now = paid(orders).filter((o) => inRange(o.createdAt, range));
  const before = paid(orders).filter((o) => inRange(o.createdAt, range, 1));
  const ev = events.filter((e) => inRange(e.at, range));
  const evBefore = events.filter((e) => inRange(e.at, range, 1));
  const c = (list: typeof ev, t: string) => list.filter((e) => e.t === t).length;
  const views = c(ev, "view"), checkouts = c(ev, "checkout"), paidEv = now.length;

  const chart = metric === "rp"
    ? series(now, range)
    : metric === "jual"
      ? series(now, range, (l) => l.length)
      : [...Array(range)].map((_, i) => {
          const d = new Date(Date.now() - (range - 1 - i) * DAY);
          const k = dayKey(d);
          return { label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }), value: ev.filter((e) => e.t === "view" && dayKey(e.at) === k).length };
        });

  const bySource = [...groupBy(ev.filter((e) => e.t === "view"), (e) => e.src).entries()].map(([src, l]) => {
    const sales = now.filter((o) => (o.source ?? "Langsung") === src);
    return { src, views: l.length, sales: sales.length, revenue: sum(sales) };
  }).sort((a, b) => b.views - a.views);

  const byMethod = [...groupBy(now, (o) => o.method).entries()].map(([label, l]) => ({ label, value: sum(l), note: `${l.length}x` })).sort((a, b) => b.value - a.value);
  const byDay = DAYS.map((label, i) => ({ label, value: sum(now.filter((o) => new Date(o.createdAt).getDay() === i)) }));
  const byVersion = [...groupBy(now, (o) => o.versionName).entries()].map(([label, l]) => ({ label, value: sum(l), note: `${l.length} terjual` }));
  const coupon = now.filter((o) => o.coupon);

  if (!ready) return null;
  return (
    <>
      <Head title="Analitik" sub="Dari mana pembeli datang, dan berapa yang jadi beli.">
        <RangePicker value={range} onChange={setRange} />
      </Head>

      <div className="kpis">
        <Kpi label="Pendapatan" value={rupiah(sum(now))} delta={delta(sum(now), sum(before))} tone="bg-kuning" />
        <Kpi label="Penjualan" value={num(now.length)} delta={delta(now.length, before.length)} />
        <Kpi label="Kunjungan produk" value={num(views)} delta={delta(views, c(evBefore, "view"))} />
        <Kpi label="Konversi" value={pct(paidEv, views)} sub="kunjungan → beli" />
        <Kpi label="Pakai kupon" value={pct(coupon.length, now.length)} sub={`diskon ${rupiah(coupon.reduce((s, o) => s + o.discount, 0))}`} />
      </div>

      <Panel title="Tren" action={
        <div className="seg" role="group" aria-label="Pilih ukuran">
          <button aria-pressed={metric === "rp"} onClick={() => setMetric("rp")}>Pendapatan</button>
          <button aria-pressed={metric === "jual"} onClick={() => setMetric("jual")}>Penjualan</button>
          <button aria-pressed={metric === "kunjungan"} onClick={() => setMetric("kunjungan")}>Kunjungan</button>
        </div>
      }>
        <BarChart data={chart} format={metric === "rp" ? rupiah : num} label={`Grafik ${metric} per hari, ${range} hari terakhir`} />
      </Panel>

      <div className="two">
        <Panel title="Corong pembelian">
          <HBars format={num} rows={[
            { label: "1. Lihat halaman produk", value: views },
            { label: "2. Mulai checkout", value: checkouts, note: pct(checkouts, views) },
            { label: "3. Bayar lunas", value: paidEv, note: pct(paidEv, checkouts) },
          ]} />
          <p style={{ fontSize: 12, margin: "14px 0 0" }}>Kalau banyak yang berhenti di langkah 2, coba sederhanakan checkout atau beri kupon.</p>
        </Panel>
        <Panel title="Pendapatan per versi">
          <HBars format={rupiah} rows={byVersion} />
        </Panel>
      </div>

      <Panel title="Sumber pengunjung">
        <div className="tbl-wrap">
          <table className="table">
            <thead><tr><th>Sumber</th><th>Kunjungan</th><th>Penjualan</th><th>Konversi</th><th>Pendapatan</th></tr></thead>
            <tbody>
              {bySource.length ? bySource.map((s) => (
                <tr key={s.src}><td>{s.src}</td><td>{num(s.views)}</td><td>{num(s.sales)}</td><td>{pct(s.sales, s.views)}</td><td>{rupiah(s.revenue)}</td></tr>
              )) : <tr><td colSpan={5}>Belum ada kunjungan tercatat.</td></tr>}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 12, margin: "12px 0 0" }}>Tips: pakai link <b style={{ fontWeight: 500 }}>/produk/think-different-steve-jobs?ref=instagram</b> di bio, supaya sumbernya tercatat.</p>
      </Panel>

      <div className="two">
        <Panel title="Metode pembayaran"><HBars format={rupiah} rows={byMethod} /></Panel>
        <Panel title="Hari paling laris"><HBars format={rupiah} rows={byDay} /></Panel>
      </div>
    </>
  );
}
