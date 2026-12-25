import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/data";
import { figures } from "@/lib/figures";
import BuyBox from "./BuyBox";
import Tabs from "./Tabs";
import Cover from "@/components/Cover";
import Split from "@/components/Split";
import TrackView from "@/components/TrackView";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  return { title: p ? `${p.title}: ${p.figure} | likebook` : "Buku | likebook" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const kilas = figures.find((f) => f.product === p.slug);

  return (
    <div className="wrap" style={{ paddingTop: "calc(var(--nav-h) + 28px)", paddingBottom: "clamp(88px, 10vw, 160px)", display: "grid", gap: "clamp(64px, 8vw, 130px)" }}>
      <TrackView slug={p.slug} />
      <div className="pcols" data-tilt-area="">
        <div className="pcover">
          <div className="pstage"><Cover product={p} /></div>
        </div>

        <div style={{ display: "grid", gap: 26, justifyItems: "start" }}>
          <nav className="crumbs" aria-label="Lokasi halaman">
            <Link href="/">Beranda</Link><span>/</span><Link href="/jelajahi">Koleksi</Link><span>/</span><span>Vol. {p.volume}</span>
          </nav>
          <Split as="h1" className="ys h-xl" text={p.title} />
          <p className="ys h-md" style={{ margin: 0 }} data-reveal="">{p.subtitle}</p>
          <p className="lead" style={{ margin: 0 }} data-reveal="">{p.description[0]}</p>
          <BuyBox product={p} />
          <Link href={`/baca/${p.slug}`} className="link">Baca Prolog gratis <span className="arr">→</span></Link>
          {kilas && <Link href={`/kilas/${kilas.slug}`} className="link">Kenalan dulu lewat kilas gratis <span className="arr">→</span></Link>}
          <ul className="toc" style={{ width: "100%", borderTop: "1px solid var(--line)" }}>
            {["Langsung bisa dibaca setelah bayar", "Tautan juga dikirim ke email", "Bisa diunduh ulang kapan saja", "Bayar dengan QRIS, dompet digital, atau transfer bank"].map((t) => (
              <li key={t} style={{ borderBottom: "1px solid var(--line)", fontSize: 14 }}><span className="ok" style={{ padding: 0, fontWeight: 400 }}>{t}</span></li>
            ))}
          </ul>
          <div style={{ width: "100%", marginTop: 32 }}><Tabs product={p} /></div>
        </div>
      </div>
    </div>
  );
}
