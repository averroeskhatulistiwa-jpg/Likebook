"use client";

import { useEffect, useState } from "react";
import { products } from "@/lib/data";
import { clearSample, hasSample, resetDemo, saveSettings, seedSample } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";
import { Head, Panel } from "@/components/dash/ui";

export default function DashSettings() {
  const { settings, orders, ready } = useStoreData();
  const [fee, setFee] = useState(0);
  const [name, setName] = useState("likebook");
  const [msg, setMsg] = useState("");
  const [sample, setSample] = useState(false);

  useEffect(() => {
    setFee(settings.feePct);
    setName(settings.storeName);
    setSample(hasSample());
  }, [settings, orders]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    saveSettings({ ...settings, feePct: Math.min(20, Math.max(0, fee)), storeName: name.trim() || "likebook" });
    setMsg("Tersimpan.");
  }

  if (!ready) return null;
  return (
    <>
      <Head title="Pengaturan" />
      <Panel title="Toko">
        <form onSubmit={save} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <label className="field" style={{ flex: "1 1 220px" }}>Nama toko
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field" style={{ flex: "0 1 220px" }}>Biaya payment gateway (%)
            <input className="input" type="number" step="0.1" min={0} max={20} value={fee} onChange={(e) => setFee(Number(e.target.value))} />
          </label>
          <button className="btn btn-primary">Simpan</button>
        </form>
        <p style={{ fontSize: 12, margin: "10px 0 0" }}>Isi sesuai tarif Midtrans/Xendit yang kamu pakai. Dipakai untuk menghitung saldo bersih.</p>
        {msg && <p className="ok" style={{ display: "inline-block" }}>{msg}</p>}
      </Panel>

      <Panel title="Data contoh">
        <p style={{ marginTop: 0, fontSize: 14 }}>Data contoh = 90 hari penjualan pura-pura (email berakhiran @contoh.id) supaya semua grafik bisa dicoba. Pesanan asli kamu tidak ikut terhapus.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {sample
            ? <button className="btn" onClick={() => clearSample()}>Hapus data contoh</button>
            : <button className="btn btn-primary" onClick={() => seedSample(products[0])}>Isi data contoh</button>}
          <button className="btn" onClick={() => { if (window.confirm("Hapus SEMUA data demo di browser ini (pesanan, waitlist, kupon, draf email)?")) resetDemo(); }}>Reset semua data</button>
        </div>
      </Panel>

      <Panel title="Keamanan & data">
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, display: "grid", gap: 6 }}>
          <li>Dashboard dikunci dengan nama pengguna & kata sandi (diatur di Vercel → Settings → Environment Variables: DASHBOARD_USER dan DASHBOARD_PASSWORD).</li>
          <li>Saat ini data tersimpan di browser yang kamu pakai. Buka dari HP lain = data beda.</li>
          <li>Langkah berikutnya: pindah ke Supabase supaya data pesanan asli tersimpan aman di server.</li>
        </ul>
      </Panel>
    </>
  );
}
