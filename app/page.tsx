import Link from "next/link";
import { products, comingSoon, rupiah } from "@/lib/data";
import WaitlistForm from "@/components/WaitlistForm";
import HeroSearch from "@/components/HeroSearch";

export default function Home() {
  const p = products[0];
  const from = Math.min(...p.versions.map((v) => v.price));

  return (
    <>
      {/* Hero */}
      <section className="section">
        <div className="wrap hero">
          <div className="lbl" data-reveal="">Seri e-book biografi aplikatif</div>
          <h1 className="ys" data-reveal="" style={{ ["--d" as string]: ".1s" }}>Belajar dari mereka yang mengubah dunia</h1>
          <p data-reveal="" style={{ ["--d" as string]: ".2s" }}>Satu tokoh, satu pola pikir, satu aksi nyata. Baca kisahnya, pahami cara berpikirnya, lalu praktikkan di hidupmu sendiri.</p>
          <div className="hero-actions" data-reveal="" style={{ ["--d" as string]: ".3s" }}>
            <Link href={`/produk/${p.slug}`} className="btn btn-primary">Baca Vol. 01</Link>
            <HeroSearch />
          </div>
          <p className="muted" style={{ marginTop: 18 }}>Bayar pakai QRIS, e-wallet, atau transfer bank · Akses langsung setelah bayar</p>
        </div>
      </section>

      {/* Produk unggulan */}
      <section className="section invert">
        <div className="wrap pad split">
          <div style={{ display: "flex", justifyContent: "center" }} data-reveal="left">
            <Link href={`/produk/${p.slug}`} style={{ width: 340, maxWidth: "100%", border: "2px solid var(--bg)" }}>
              <img src={p.cover} alt={`Sampul Vol. ${p.volume}: ${p.title} ${p.figure}`} className="cover" />
            </Link>
          </div>
          <div>
            <span className="chip" data-reveal="">Rilis pertama</span>
            <h2 className="ys" style={{ fontSize: "clamp(32px,4vw,48px)", lineHeight: 1.1, marginTop: 14 }}>
              {p.title}: {p.subtitle}
            </h2>
            <p style={{ fontSize: 15 }}>{p.blurb}</p>
            <div className="stats">
              <div className="stat"><b>{p.pages}</b><span style={{ fontSize: 12 }}>halaman visual</span></div>
              <div className="stat"><b>8</b><span style={{ fontSize: 12 }}>babak kisah</span></div>
              <div className="stat"><b>{p.format}</b><span style={{ fontSize: 12 }}>baca di mana saja</span></div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 24 }}>
              <span className="price-tag">mulai {rupiah(from)}</span>
              <Link href={`/produk/${p.slug}`} className="btn" style={{ background: "var(--bg)", color: "var(--fg)", borderColor: "var(--bg)" }}>Lihat detail</Link>
              <Link href={`/produk/${p.slug}#sampel`} className="btn btn-ghost">Baca sampel gratis</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cara beli */}
      <section id="cara" className="section">
        <div className="wrap pad" style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 40, alignItems: "center" }}>
          <div>
            <div className="lbl">Cara beli</div>
            <h2 className="ys" data-reveal="" style={{ fontSize: "clamp(32px,4vw,52px)", marginTop: 12 }}>Dari penasaran jadi bertumbuh</h2>
          </div>
          <div data-reveal="zoom" className="steps bg-kuning" style={{ width: "100%", maxWidth: 1000 }}>
            {[["1", "Pilih tokoh", "Jelajahi seri"], ["2", "Bayar", "QRIS, e-wallet, VA"], ["3", "Terima link", "Langsung ke email"], ["4", "Baca & praktik", "Bagian aksi"], ["↺", "Ulangi", "Tokoh berikutnya"]].map(([n, t, s]) => (
              <div key={t}><b>{n}</b><div style={{ fontWeight: 500 }}>{t}</div><div style={{ fontSize: 13 }}>{s}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Koleksi */}
      <section id="koleksi" className="section">
        <div className="wrap pad" style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
            <div>
              <div className="lbl">Seri Belajar dari Mereka</div>
              <h2 className="ys" style={{ fontSize: "clamp(32px,4vw,48px)", marginTop: 12 }}>Koleksi volume</h2>
            </div>
            <Link href="/jelajahi" className="btn">Lihat semua →</Link>
          </div>
          <div className="grid grid-4">
            <Link href={`/produk/${p.slug}`} className="card lift" data-reveal="" style={{ textDecoration: "none" }}>
              <img src={p.cover} alt={`Sampul Vol. ${p.volume}`} className="cover" />
              <div style={{ padding: 16, borderTop: "2px solid var(--fg)" }}>
                <div className="ys" style={{ fontSize: 20 }}>{p.figure}</div>
                <div style={{ fontSize: 13 }}>{p.title}</div>
                <div style={{ marginTop: 10, fontWeight: 500 }}>mulai {rupiah(from)}</div>
              </div>
            </Link>
            {comingSoon.slice(0, 3).map((c) => (
              <div key={c.no} className="card dashed lift" data-reveal="" style={{ ["--d" as string]: `${Number(c.no) * 0.08}s` }}>
                <div className="tile-no ys" style={{ background: c.color, color: "#111111" }}>{c.no}</div>
                <div style={{ padding: 16, borderTop: "2px dashed var(--fg)" }}>
                  <div className="ys" style={{ fontSize: 20 }}>[Tokoh Vol. {c.no}]</div>
                  <div style={{ fontSize: 13 }}>{c.field} · Segera hadir</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kenapa likebook */}
      <section id="tentang" className="section">
        <div className="wrap pad">
          <div className="lbl">Kenapa likebook</div>
          <h2 className="ys" data-reveal="" style={{ fontSize: "clamp(32px,4vw,48px)", marginTop: 12, maxWidth: 760 }}>Biografi yang bisa langsung kamu pakai</h2>
          <Link href="/tentang" className="btn" style={{ marginTop: 16 }}>Kenalan lebih jauh →</Link>
          <div className="grid grid-3" style={{ marginTop: 32 }}>
            {[
              ["bg-pink", "Aplikatif, bukan sekadar cerita", "Tiap volume ditutup dengan bagian aksi: langkah kecil yang bisa kamu coba minggu ini.", "50%"],
              ["bg-tosca", "Visual & ringan dibaca", "Tata letak gaya majalah, foto pilihan, dan teks pendek. Cocok dibaca di HP sambil jalan.", "12px"],
              ["bg-oranye", "Fakta sudah dicek", "Setiap klaim penting punya sumber. Kamu belajar dari kisah nyata, bukan mitos.", "4px"],
            ].map(([bg, t, d, r]) => (
              <div key={t} data-reveal="" className={`card lift ${bg}`} style={{ padding: 28, display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ width: 52, height: 52, background: "#111111", borderRadius: r }} aria-hidden="true" />
                <h3 className="ys" style={{ fontSize: 26 }}>{t}</h3>
                <p style={{ margin: 0, fontSize: 15 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Waitlist */}
      <section className="section bg-kuning">
        <div className="wrap" style={{ padding: "72px 24px", display: "flex", flexWrap: "wrap", gap: 32, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ flex: "1 1 420px" }}>
            <h2 className="ys" style={{ fontSize: "clamp(30px,3.6vw,44px)" }}>Kabari aku saat volume baru rilis</h2>
            <p style={{ margin: "10px 0 0" }}>Satu email per rilis. Tanpa spam.</p>
          </div>
          <WaitlistForm />
        </div>
      </section>
    </>
  );
}
