import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import ActionList from "@/components/ActionList";
import Cover from "@/components/Cover";
import Split from "@/components/Split";
import { getProduct, products } from "@/lib/data";
import { figures, getFigure, portrait } from "@/lib/figures";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return figures.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props) {
  const f = getFigure((await params).slug);
  return f ? { title: `${f.name} dalam tiga menit | likebook`, description: f.hook } : { title: "Kilas Tokoh | likebook" };
}

export default async function KilasPage({ params }: Props) {
  const f = getFigure((await params).slug);
  if (!f) notFound();
  const next = figures[(figures.indexOf(f) + 1) % figures.length];
  const own = f.product ? getProduct(f.product) : undefined;
  const p = own ?? products[0];

  return (
    <article>
      <header className="khero band" data-theme="dark" data-progress="">
        <div className="khero-img">
          <ViewTransition name={`potret-${f.slug}`} share="morph" default="none">
            <img src={portrait(f.slug)} alt={`Potret ${f.name}`} />
          </ViewTransition>
        </div>
        <div className="wrap" style={{ display: "grid", gap: 20 }}>
          <div className="crumbs"><Link href="/kilas">Kilas Tokoh</Link> <span>/</span> <span>{f.field}</span></div>
          <Split as="h1" className="ys h-xl" text={f.name} />
          <p className="lead" data-reveal="" style={{ margin: 0, ["--d" as string]: ".35s", fontSize: "clamp(17px, 1.5vw, 22px)", maxWidth: "34ch" }}>{f.hook}</p>
          <div className="muted" data-reveal="" style={{ ["--d" as string]: ".45s" }}>{f.years}, tiga menit baca</div>
        </div>
      </header>

      <div data-progress="read" style={{ position: "relative" }}>
        <div className="read-bar" style={{ transform: "scaleX(var(--p, 0))" }} aria-hidden="true" />
        <section className="wrap pad kcols">
          <aside><h2 className="ys h-md" data-reveal="">Kisahnya</h2></aside>
          <div>
            {f.story.map((s, i) => <p key={i} className={i === 0 ? "drop" : ""} data-reveal="" style={{ marginTop: i ? undefined : 0 }}>{s}</p>)}
          </div>
        </section>

        <section className="wrap kcols" style={{ paddingBottom: "clamp(88px, 12vw, 190px)" }}>
          <aside><h2 className="ys h-md" data-reveal="">Jejak waktu</h2></aside>
          <ol className="tl" data-progress="read">
            {f.timeline.map((t) => <li key={t.y} data-reveal=""><span className="ys">{t.y}</span><span style={{ paddingTop: 5 }}>{t.t}</span></li>)}
          </ol>
        </section>

        <section className="band" data-theme="dark">
          <div className="wrap pad" style={{ display: "grid", gap: "clamp(28px, 4vw, 56px)" }}>
            <p style={{ margin: 0 }} data-reveal="">Pola pikirnya</p>
            <Split className="ys h-xl" text={f.mindset.title} />
            <p className="lead" style={{ margin: 0, fontSize: 18, justifySelf: "end", maxWidth: "52ch" }} data-reveal="">{f.mindset.body}</p>
          </div>
        </section>

        <section className="wrap pad kcols">
          <aside><h2 className="ys h-md" data-reveal="">Aksimu</h2><p className="muted" data-reveal="">Centang satu per satu. Tidak perlu sempurna, cukup dimulai.</p></aside>
          <div data-reveal=""><ActionList tasks={f.actions} /></div>
        </section>

        <section className="wrap kcols" style={{ paddingBottom: 88 }}>
          <aside><h2 className="lbl" style={{ margin: 0 }}>Sumber dan foto</h2></aside>
          <div className="muted" style={{ display: "grid", gap: 6 }}>
            {f.sources.map((s) => <a key={s.url} href={s.url} {...(s.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{s.label}</a>)}
            <a href={f.photo.url} target="_blank" rel="noreferrer">Foto: {f.photo.credit}. {f.photo.license}.</a>
          </div>
        </section>
      </div>

      <section className="band" style={{ background: "var(--surface-2)" }} data-tilt-area="">
        <div className="wrap pad feat">
          <div data-reveal="" style={{ display: "grid" }}><Cover product={p} /></div>
          <div style={{ display: "grid", gap: 24, justifyItems: "start" }}>
            <Split className="ys h-lg" text={own ? "Tiga menit ini baru pembukanya" : "Mau cerita yang lebih utuh?"} />
            <p className="lead" style={{ margin: 0 }} data-reveal="">
              {own ? `Baca kisah lengkap ${f.name} dalam ${p.pages} halaman visual, dari prolog sampai Bagian Aksi.` : `Mulai dari e-book Vol. ${p.volume} tentang ${p.figure}: ${p.pages} halaman visual, delapan babak, dan satu Bagian Aksi.`}
            </p>
            <Link href={`/produk/${p.slug}`} className="btn btn-primary" data-reveal="">Lihat bukunya <span className="arr">→</span></Link>
          </div>
        </div>
      </section>

      <Link href={`/kilas/${next.slug}`} className="band knext" data-theme="dark">
        <span className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 24, flexWrap: "wrap" }}>
          <span><span className="muted">Kilas berikutnya</span><br /><span className="ys h-xl">{next.name}</span></span>
          <span className="ys h-lg arr" aria-hidden="true">→</span>
        </span>
      </Link>
    </article>
  );
}
