"use client";

import { useState } from "react";
import { download, inRange, paid, series, toCSV, type Range } from "@/lib/analytics";
import { useStoreData } from "@/lib/useStore";
import { BarChart, Empty, Head, Kpi, Panel, RangePicker } from "@/components/dash/ui";
import type { Order } from "@/lib/store";

export default function DashAudience() {
  const { subscribers, orders, ready } = useStoreData();
  const [range, setRange] = useState<Range>(90);
  const buyers = new Set(paid(orders).map((o) => o.email));
  const fresh = subscribers.filter((s) => inRange(s.at, range));
  // pakai util series dengan "pesanan palsu" bertanggal daftar, supaya grafiknya sama gaya
  const chart = series(subscribers.map((s) => ({ createdAt: s.at, total: 1 }) as Order), range, (l) => l.length);

  function exportCsv() {
    download("audiens-likebook.csv", toCSV([["Email", "Tanggal daftar", "Sudah beli"], ...subscribers.map((s) => [s.email, s.at.slice(0, 10), buyers.has(s.email) ? "ya" : "belum"])]));
  }

  if (!ready) return null;
  return (
    <>
      <Head title="Audiens" sub="Orang yang minta dikabari rilis baru (waitlist). Mereka calon pembeli Vol. berikutnya.">
        <RangePicker value={range} onChange={setRange} />
        <button className="btn" onClick={exportCsv} disabled={!subscribers.length}>Ekspor CSV</button>
      </Head>
      <div className="kpis">
        <Kpi label="Total waitlist" value={subscribers.length.toLocaleString("id-ID")} tone="bg-kuning" />
        <Kpi label="Baru" value={fresh.length.toLocaleString("id-ID")} sub={`${range} hari`} />
        <Kpi label="Total pembeli" value={buyers.size.toLocaleString("id-ID")} sub="bisa dikirimi email juga" />
      </div>
      <Panel title="Pendaftar baru per hari">
        <BarChart data={chart} format={(n) => `${n} orang`} label="Grafik pendaftar waitlist per hari" />
      </Panel>
      <Panel title="Daftar terbaru">
        {subscribers.length ? (
          <div className="tbl-wrap">
            <table className="table">
              <thead><tr><th>Email</th><th>Tanggal daftar</th><th>Sudah beli?</th></tr></thead>
              <tbody>
                {[...subscribers].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 50).map((s) => (
                  <tr key={s.email}><td>{s.email}</td><td>{new Date(s.at).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td><td>{buyers.has(s.email) ? "Ya" : "Belum"}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="Belum ada yang daftar. Form waitlist ada di beranda & halaman Tentang." />}
      </Panel>
    </>
  );
}
