"use client";

import { useMemo, useState } from "react";
import { rupiah } from "@/lib/data";
import { download, groupBy, paid, sum, toCSV } from "@/lib/analytics";
import { useStoreData } from "@/lib/useStore";
import { Badge, Empty, Head, Kpi, Panel } from "@/components/dash/ui";

export default function DashCustomers() {
  const { orders, ready } = useStoreData();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"total" | "terbaru">("terbaru");

  const customers = useMemo(() => {
    const g = groupBy(paid(orders), (o) => o.email);
    return [...g.entries()].map(([email, list]) => ({
      email, name: list[0].name, count: list.length, total: sum(list),
      last: list.map((o) => o.createdAt).sort().at(-1)!, first: list.map((o) => o.createdAt).sort()[0],
      source: list[list.length - 1].source ?? "–", progress: Math.max(...list.map((o) => o.progress)),
    }));
  }, [orders]);

  const shown = customers
    .filter((c) => !q || `${c.name} ${c.email}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === "total" ? b.total - a.total : b.last.localeCompare(a.last)));
  const repeat = customers.filter((c) => c.count > 1).length;
  const ltv = customers.length ? Math.round(sum(paid(orders)) / customers.length) : 0;

  function exportCsv() {
    download("pelanggan-likebook.csv", toCSV([
      ["Nama", "Email", "Jumlah pesanan", "Total belanja", "Pertama beli", "Terakhir beli", "Sumber"],
      ...shown.map((c) => [c.name, c.email, c.count, c.total, c.first.slice(0, 10), c.last.slice(0, 10), c.source]),
    ]));
  }

  if (!ready) return null;
  return (
    <>
      <Head title="Pelanggan" sub="Orang yang sudah membayar. Satu email = satu pelanggan.">
        <button className="btn" onClick={exportCsv} disabled={!shown.length}>Ekspor CSV</button>
      </Head>
      <div className="kpis">
        <Kpi label="Total pelanggan" value={customers.length.toLocaleString("id-ID")} tone="bg-kuning" />
        <Kpi label="Beli lagi" value={repeat.toLocaleString("id-ID")} sub="pelanggan dengan ≥2 pesanan" />
        <Kpi label="Belanja per pelanggan" value={rupiah(ltv)} sub="rata-rata seumur hidup" />
      </div>
      <Panel title={`${shown.length} pelanggan`} action={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input className="input" style={{ minHeight: 40, width: 220 }} placeholder="Cari nama atau email…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pelanggan" />
          <div className="seg" role="group" aria-label="Urutkan">
            <button aria-pressed={sort === "terbaru"} onClick={() => setSort("terbaru")}>Terbaru</button>
            <button aria-pressed={sort === "total"} onClick={() => setSort("total")}>Belanja terbesar</button>
          </div>
        </div>
      }>
        {shown.length ? (
          <div className="tbl-wrap">
            <table className="table">
              <thead><tr><th>Pelanggan</th><th>Pesanan</th><th>Total belanja</th><th>Terakhir beli</th><th>Progres baca</th><th>Sumber</th></tr></thead>
              <tbody>
                {shown.slice(0, 100).map((c) => (
                  <tr key={c.email}>
                    <td>{c.name} {c.count > 1 && <Badge tone="ok">setia</Badge>}<br /><span style={{ fontSize: 12 }}>{c.email}</span></td>
                    <td>{c.count}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{rupiah(c.total)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{new Date(c.last).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                    <td>hal. {c.progress}/76</td>
                    <td>{c.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="Belum ada pelanggan." />}
      </Panel>
    </>
  );
}
