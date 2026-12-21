import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/data";
import BuyBox from "./BuyBox";
import Tabs from "./Tabs";
import TrackView from "@/components/TrackView";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  return { title: p ? `${p.title} — likebook` : "Produk — likebook" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  return (
    <div className="wrap" style={{ padding: "32px 24px 88px", display: "flex", flexDirection: "column", gap: 40 }}>
      <TrackView slug={p.slug} />
      <div style={{ fontSize: 13 }}>
        <Link href="/">Beranda</Link> / <Link href="/jelajahi">Jelajahi</Link> / Vol. {p.volume} {p.figure}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 400px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ background: "#fff" }}>
            <img src={p.cover} alt={`Sampul Vol. ${p.volume}: ${p.title} ${p.figure}`} className="cover" />
          </div>
          <div id="sampel" className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            <div className="card" style={{ background: "#fff" }}><img src={p.cover} alt="Pratinjau sampul" className="cover" /></div>
            {[["Prolog", "bg-pink"], ["Babak 1", "bg-tosca"], ["Aksi", "bg-kuning"]].map(([t, c]) => (
              <div key={t} className={`card ${c}`} style={{ aspectRatio: "4/5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, textAlign: "center" }}>
                Hal. {t}
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: "1 1 400px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span className="chip chip-fill">Vol. {p.volume}</span>
            <span className="chip">{p.category}</span>
            <span className="chip">Bisnis</span>
          </div>
          <h1 className="ys" style={{ fontSize: "clamp(34px,4vw,48px)", lineHeight: 1.08 }}>
            {p.title}: {p.subtitle}
          </h1>
          <p style={{ margin: 0, fontSize: 15 }}>{p.description[0]}</p>
          <BuyBox product={p} />
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 8, fontSize: 12 }}>
            {["Akses langsung setelah bayar", "Link dikirim ke email", "Bisa unduh ulang kapan saja", "QRIS · e-wallet · VA"].map((t) => (
              <div key={t} style={{ border: "2px solid var(--fg)", borderRadius: 12, padding: "8px 10px" }}>✓ {t}</div>
            ))}
          </div>
        </div>
      </div>

      <Tabs product={p} />
    </div>
  );
}
