import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import Ikon from "@/app/baca/Ikon";
import { getKarya, karya } from "@/lib/karya";
import { DaftarEpisode, KartuKarya, TombolDengar } from "../../Kartu";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => karya.map((k) => ({ slug: k.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = getKarya((await params).slug);
  return k ? { title: `${k.judul}: baca atau dengar | likebook`, description: k.kait } : {};
}

export default async function HalamanKarya({ params }: Props) {
  const k = getKarya((await params).slug);
  if (!k) notFound();
  const buku = k.jenis === "buku";
  const lain = karya.filter((x) => x.slug !== k.slug).slice(0, 6);
  return (
    <article style={{ "--tin": k.tin } as CSSProperties}>
      <header className="kr-kepala">
        <img src={k.sampul} alt={buku ? `Sampul ${k.judul}` : `Potret ${k.tokoh}`} />
        <div>
          <p>{buku ? "The Minds Behind Tech, Vol. 01" : "Kilas satu menit"}</p>
          <h1 className="ys">{k.judul}</h1>
          <p className="kr-anak">{k.anak}</p>
          <p>{buku ? `${k.tokoh}, ` : ""}{k.tahun}. {k.bidang}.</p>
          <div className="kr-aksi">
            <TombolDengar slug={k.slug} />
            <Link href={k.tautBaca} className="ap-tombol"><Ikon nama="buku" /> Baca</Link>
          </div>
        </div>
      </header>

      <section className="kr-prolog">
        <h2 className="ys">{buku ? "Sebelum mulai" : "Sekilas"}</h2>
        <div>{k.prolog.map((t) => <p key={t}>{t}</p>)}</div>
      </section>

      {k.foto.length > 0 && (
        <section className="ap-bagian">
          <h2 className="ys">Jejak dalam foto</h2>
          <div className="ap-deret kr-foto">
            {k.foto.map((f) => (
              <figure key={f.src}><img src={f.src} alt={f.ket} loading="lazy" /><figcaption>{f.ket}<small>{f.kredit}. {f.lisensi}.</small></figcaption></figure>
            ))}
          </div>
        </section>
      )}

      <DaftarEpisode slug={k.slug} judul={buku ? "Dengar per bab" : "Dengar per bagian"} />

      <section className="ap-bagian">
        <h2 className="ys">Kisah lain</h2>
        <div className="ap-deret">{lain.map((x) => <KartuKarya key={x.slug} k={x} />)}</div>
      </section>
    </article>
  );
}
