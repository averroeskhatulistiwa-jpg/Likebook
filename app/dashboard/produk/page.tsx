"use client";

import Link from "next/link";
import { comingSoon, products, rupiah } from "@/lib/data";
import { paid, sum } from "@/lib/analytics";
import { useStoreData } from "@/lib/useStore";
import { Badge, Head, Panel } from "@/components/dash/ui";

export default function DashProducts() {
  const { orders, events } = useStoreData();

  return (
    <>
      <Head title="Produk" sub="Performa tiap e-book dan versinya. Harga & teks diubah di lib/data.ts.">
        <Link href="/jelajahi" className="btn">Lihat di toko</Link>
      </Head>

      {products.map((p) => {
        const po = orders.filter((o) => o.slug === p.slug);
        const pp = paid(po);
        const views = events.filter((e) => e.t === "view" && e.slug === p.slug).length;
        const checkouts = events.filter((e) => e.t === "checkout" && e.slug === p.slug).length;
        return (
          <Panel key={p.slug} title={`Vol. ${p.volume}, ${p.title}`} action={<Badge tone="ok">Terbit</Badge>}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
              <img src={p.cover} alt="" style={{ width: 150, aspectRatio: "4/5", objectFit: "cover", border: "1px solid var(--line)", borderRadius: 2, background: "#fff", alignSelf: "start" }} />
              <div style={{ flex: "1 1 420px", display: "grid", gap: 16 }}>
                <div className="kpis">
                  {[["Kunjungan", views.toLocaleString("id-ID")], ["Mulai checkout", checkouts.toLocaleString("id-ID")], ["Terjual", pp.length.toLocaleString("id-ID")], ["Pendapatan", rupiah(sum(pp))],
                    ["Konversi", views ? `${((pp.length / views) * 100).toFixed(1).replace(".", ",")}%` : "–"]].map(([l, v]) => (
                    <div key={l} className="stat"><span className="lbl">{l}</span><b>{v}</b></div>
                  ))}
                </div>
                <div className="tbl-wrap">
                  <table className="table">
                    <thead><tr><th>Versi</th><th>Harga</th><th>Terjual</th><th>Pendapatan</th><th>Porsi</th></tr></thead>
                    <tbody>
                      {p.versions.map((v) => {
                        const vo = pp.filter((o) => o.versionId === v.id);
                        return (
                          <tr key={v.id}>
                            <td>{v.name}<br /><span style={{ fontSize: 12 }}>{v.desc}</span></td>
                            <td>{rupiah(v.price)}</td>
                            <td>{vo.length}</td>
                            <td>{rupiah(sum(vo))}</td>
                            <td>{pp.length ? Math.round((vo.length / pp.length) * 100) : 0}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link href={`/produk/${p.slug}`} className="btn">Buka halaman produk</Link>
                  <Link href="/dashboard/kupon" className="btn">Buat kupon</Link>
                </div>
              </div>
            </div>
          </Panel>
        );
      })}

      <Panel title="Rencana terbit">
        <div className="tbl-wrap">
          <table className="table">
            <thead><tr><th>Volume</th><th>Bidang</th><th>Status</th></tr></thead>
            <tbody>
              {comingSoon.map((c) => (
                <tr key={c.no}><td>Vol. {c.no}</td><td>{c.field}</td><td><Badge tone="wait">Segera hadir</Badge></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
