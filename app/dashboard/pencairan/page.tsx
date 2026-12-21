"use client";

import Link from "next/link";
import { rupiah } from "@/lib/data";
import { groupBy, paid, sum } from "@/lib/analytics";
import { useStoreData } from "@/lib/useStore";
import { Head, Kpi, Panel } from "@/components/dash/ui";

export default function DashPayouts() {
  const { orders, settings, ready } = useStoreData();
  const p = paid(orders);
  const fee = settings.feePct / 100;
  const months = [...groupBy(p, (o) => o.createdAt.slice(0, 7)).entries()].sort((a, b) => b[0].localeCompare(a[0]));

  if (!ready) return null;
  return (
    <>
      <Head title="Pencairan" sub="Berapa uang yang benar-benar masuk ke rekeningmu.">
        <Link href="/dashboard/pengaturan" className="btn">Atur biaya</Link>
      </Head>
      <div className="card bg-kuning" style={{ padding: "12px 16px", fontSize: 13, borderColor: "var(--ink)" }}>
        Mode demo: angka di bawah hitungan dari pesanan lunas. Setelah Midtrans/Xendit tersambung, saldo & jadwal pencairan asli diambil dari sana.
      </div>
      <div className="kpis">
        <Kpi label="Pendapatan kotor" value={rupiah(sum(p))} />
        <Kpi label={`Biaya (${settings.feePct}%)`} value={rupiah(Math.round(sum(p) * fee))} sub={settings.feePct ? "perkiraan" : "belum diatur"} />
        <Kpi label="Bersih" value={rupiah(Math.round(sum(p) * (1 - fee)))} tone="bg-kuning" />
      </div>
      <Panel title="Rekap per bulan">
        <div className="tbl-wrap">
          <table className="table">
            <thead><tr><th>Bulan</th><th>Penjualan</th><th>Kotor</th><th>Biaya</th><th>Bersih</th></tr></thead>
            <tbody>
              {months.length ? months.map(([m, l]) => (
                <tr key={m}>
                  <td>{new Date(m + "-01").toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</td>
                  <td>{l.length}</td>
                  <td>{rupiah(sum(l))}</td>
                  <td>{rupiah(Math.round(sum(l) * fee))}</td>
                  <td><b style={{ fontWeight: 500 }}>{rupiah(Math.round(sum(l) * (1 - fee)))}</b></td>
                </tr>
              )) : <tr><td colSpan={5}>Belum ada pendapatan.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
