import { Fragment } from "react";
import Link from "next/link";
import { comingSoon, products, rupiah } from "@/lib/data";
import { figures } from "@/lib/figures";
import Cover from "@/components/Cover";
import FigureCard from "@/components/FigureCard";
import Split from "@/components/Split";
import WaitlistForm from "@/components/WaitlistForm";

const d = (s: number) => ({ ["--d" as string]: `${s}s` });
const MANIFESTO = "Tidak ada yang lahir hebat. Cara berpikir hebat bisa dipelajari.".split(" ");

export default function Home() {
  const p = products[0];
  const from = Math.min(...p.versions.map((v) => v.price));

  return (
    <>
      {/* Pembuka: tenang, satu pesan, satu buku */}
      <section className="hero" data-tilt-area="">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <Split as="h1" className="ys h-xl" text="Belajar dari mereka yang mengubah dunia" />
            <p className="lead" data-reveal="" style={{ ...d(0.35), margin: 0 }}>
              E-book biografi singkat yang bisa langsung kamu praktikkan.
            </p>
            <div className="hero-actions" data-reveal="" style={d(0.5)}>
              <Link href={`/produk/${p.slug}`} className="btn btn-primary">Lihat Vol. 01 <span className="arr">→</span></Link>
              <Link href="/kilas" className="link">Belajar gratis</Link>
            </div>
          </div>
          <Link href={`/produk/${p.slug}`} className="hero-book" data-reveal="" style={d(0.25)}>
            <Cover product={p} />
            <span className="muted">{p.figure}, mulai {rupiah(from)}</span>
          </Link>
        </div>
      </section>

      {/* Pernyataan: menyala kata demi kata */}
      <section className="mani" data-progress="in">
        <div className="wrap">
          <p className="ys big" style={{ ["--n" as string]: MANIFESTO.length }}>
            {MANIFESTO.map((w, i) => <Fragment key={i}><span style={{ ["--i" as string]: i }}>{w} </span>{w.endsWith(".") && <br />}</Fragment>)}
          </p>
        </div>
      </section>

      {/* Kilas Tokoh: edukasi gratis */}
      <section className="rail band" data-theme="dark" data-progress="pin">
        <div className="rail-stick">
          <div className="wrap rail-head">
            <Split className="ys h-lg" text="Kenalan dulu, gratis" />
            <Link href="/kilas" className="link">Lihat semua kilas <span className="arr">→</span></Link>
          </div>
          <div className="rail-track" data-lenis-prevent-touch="">
            {figures.map((f) => <FigureCard key={f.slug} f={f} />)}
          </div>
          <div className="wrap"><div className="rail-prog" /></div>
        </div>
      </section>

      {/* Isi satu volume */}
      <section className="wrap pad duo">
        <Split className="ys h-lg" text="Isi satu buku" />
        <dl className="isi">
          {[
            ["Kisahnya", "Hidup sang tokoh dalam babak pendek."],
            ["Pola pikirnya", "Cara berpikir yang membuatnya berbeda."],
            ["Aksimu", "Langkah kecil untuk minggu ini."],
          ].map(([t, b], i) => (
            <div key={t} data-reveal="" style={d(i * 0.1)}><dt className="ys h-md">{t}</dt><dd>{b}</dd></div>
          ))}
        </dl>
      </section>

      {/* Daftar volume */}
      <section id="koleksi" className="wrap pad duo" style={{ paddingTop: 0 }}>
        <div className="duo-head">
          <Split className="ys h-lg" text="Koleksi" />
          <Link href="/jelajahi" className="link">Lihat semua <span className="arr">→</span></Link>
        </div>
        <ol className="vols">
          <li className="vol" data-reveal=""><Link href={`/produk/${p.slug}`}><span>{p.volume}</span><span className="ys">{p.figure}</span><span>mulai {rupiah(from)}</span></Link></li>
          {comingSoon.map((c) => (
            <li key={c.no} className="vol" data-reveal=""><Link href="/jelajahi"><span>{c.no}</span><span className="ys">{c.field}</span><span>Segera hadir</span></Link></li>
          ))}
        </ol>
      </section>

      {/* Cara beli */}
      <section id="cara" className="wrap pad" style={{ paddingTop: 0 }}>
        <Split className="ys h-lg" text="Cara belinya mudah" />
        <ol className="steps" style={{ marginTop: "clamp(24px, 3vw, 40px)" }}>
          {[["Pilih tokoh", "Buka koleksi."], ["Bayar", "QRIS, dompet digital, atau bank."], ["Baca", "Langsung di Perpustakaanku."], ["Praktikkan", "Kerjakan Bagian Aksi."]].map(([t, b], i) => (
            <li key={t} data-reveal="" style={d(i * 0.12)}><h3 className="ys">{t}</h3><p style={{ margin: "10px 0 0" }}>{b}</p></li>
          ))}
        </ol>
      </section>

      {/* Penutup */}
      <section className="band" data-theme="dark">
        <div className="wrap pad" style={{ display: "grid", gap: 28, justifyItems: "start" }}>
          <Split className="ys h-xl" text="Mulai dari halaman pertama" />
          <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 560 }} data-reveal="">
            <p style={{ margin: 0 }}>Kami kabari saat volume baru terbit.</p>
            <WaitlistForm />
          </div>
        </div>
      </section>
    </>
  );
}
