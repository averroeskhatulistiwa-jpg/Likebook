"use client";

import Link from "next/link";
import { rupiah } from "@/lib/data";
import { dayKey, delta, inRange, paid, series, sum } from "@/lib/analytics";
import { saveSettings } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";
import { BarChart, Head, Kpi, Panel } from "@/components/dash/ui";

// Langkah menuju jualan beneran (bisa dicentang, tersimpan di browser).
const STEPS = [
  ["harga", "Tetapkan harga final Vol. 01", "Ubah angka harga di lib/data.ts"],
  ["lisensi", "Beli lisensi foto sampul", "Wajib sebelum jualan"],
  ["pdf", "Siapkan PDF final 76 halaman", "Ekspor dari Canva"],
  ["bayar", "Sambungkan Midtrans/Xendit", "Supaya pembayaran asli"],
  ["email", "Sambungkan email (Resend)", "Kirim link unduhan otomatis"],
  ["db", "Pindah data ke Supabase", "Data aman & bisa dibuka dari HP mana pun"],
  ["domain", "Pasang domain sendiri", "Misal likebook.id"],
] as const;

export default function DashHome() {
  const { orders, subscribers, events, settings, ready } = useStoreData();
  const p = paid(orders);
  const today = p.filter((o) => dayKey(o.createdAt) === dayKey(new Date()));
  const week = p.filter((o) => inRange(o.createdAt, 7));
  const weekBefore = p.filter((o) => inRange(o.createdAt, 7, 1));
  const month = p.filter((o) => inRange(o.createdAt, 30));
  const monthBefore = p.filter((o) => inRange(o.createdAt, 30, 1));
  const views30 = events.filter((e) => e.t === "view" && inRange(e.at, 30)).length;
  const conv = views30 ? ((month.length / views30) * 100).toFixed(1).replace(".", ",") : "0";
  const balance = sum(p) * (1 - settings.feePct / 100);

  const feed = [
    ...orders.slice(0, 40).map((o) => ({ at: o.createdAt, text: `${o.name} ${o.status === "lunas" ? "membeli" : "memesan"} ${o.versionName}`, amount: o.status === "lunas" ? rupiah(o.total) : "menunggu" })),
    ...subscribers.slice(-20).map((s) => ({ at: s.at, text: `${s.email.replace(/(.{3}).*@/, "$1…@")} ikut waitlist`, amount: "" })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);

  const done = STEPS.filter(([k]) => settings.checklist[k]).length;
  const toggle = (k: string) => saveSettings({ ...settings, checklist: { ...settings.checklist, [k]: !settings.checklist[k] } });
  const hour = new Date().getHours();
  const greet = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 19 ? "Selamat sore" : "Selamat malam";

  if (!ready) return null;
  return (
    <>
      <Head title={`${greet}`} sub="Ringkasan toko likebook kamu hari ini.">
        <Link href="/dashboard/penjualan" className="btn">Lihat penjualan</Link>
      </Head>

      <div className="kpis">
        <Kpi label="Saldo" value={rupiah(Math.round(balance))} sub={settings.feePct ? `setelah biaya ${settings.feePct}%` : "total pendapatan lunas"} tone="bg-kuning" />
        <Kpi label="Hari ini" value={rupiah(sum(today))} sub={`${today.length} penjualan`} />
        <Kpi label="7 hari" value={rupiah(sum(week))} delta={delta(sum(week), sum(weekBefore))} sub="vs 7 hari sebelumnya" />
        <Kpi label="30 hari" value={rupiah(sum(month))} delta={delta(sum(month), sum(monthBefore))} sub={`${month.length} penjualan`} />
        <Kpi label="Konversi 30 hari" value={`${conv}%`} sub={`${views30} kunjungan produk`} />
      </div>

      <Panel title="Pendapatan 30 hari terakhir" action={<Link href="/dashboard/analitik" className="link">Analitik lengkap <span className="arr">→</span></Link>}>
        <BarChart data={series(p, 30)} format={rupiah} label="Grafik pendapatan per hari selama 30 hari terakhir" />
      </Panel>

      <div className="two">
        <Panel title="Aktivitas terbaru">
          {feed.length ? (
            <div>
              {feed.map((f, i) => (
                <div key={i} className="check-row" style={{ justifyContent: "space-between" }}>
                  <span>{f.text}<br /><span style={{ fontSize: 12 }}>{new Date(f.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                  <b style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{f.amount}</b>
                </div>
              ))}
            </div>
          ) : <p style={{ margin: 0, fontSize: 14 }}>Belum ada aktivitas.</p>}
        </Panel>
        <Panel title={`Menuju jualan sungguhan: ${done} dari ${STEPS.length}`}>
          <div className="hbar-track" style={{ marginTop: 0, marginBottom: 8 }}><div className="hbar-fill" style={{ width: `${(done / STEPS.length) * 100}%` }} /></div>
          {STEPS.map(([k, t, s]) => (
            <label key={k} className="check-row" style={{ cursor: "pointer" }}>
              <input type="checkbox" checked={!!settings.checklist[k]} onChange={() => toggle(k)} />
              <span style={{ textDecoration: settings.checklist[k] ? "line-through" : "none" }}>{t}<br /><span style={{ fontSize: 12 }}>{s}</span></span>
            </label>
          ))}
        </Panel>
      </div>
    </>
  );
}
