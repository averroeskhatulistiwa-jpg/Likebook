"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import Ikon from "@/app/baca/Ikon";
import { menit, useJejakDengar } from "@/lib/dengar";
import { getKarya, type Episode, type Karya } from "@/lib/karya";
import { lamaPotong } from "@/lib/suara";
import { usePemutar } from "./Pemutar";

export const lama = (e: Episode) => e.antre.reduce((s, x) => s + lamaPotong(x), 0);

function useEpisode(slug: string) {
  const { siapkan } = usePemutar();
  const [e, setE] = useState<Episode[] | null>(null);
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    let hidup = true;
    siapkan(slug).then((x) => hidup && setE(x), () => hidup && setGagal(true));
    return () => { hidup = false; };
  }, [siapkan, slug]);
  return { episode: e, gagal };
}

/** Pil kecil: putar, garis kemajuan, dan lamanya. */
export function PilPutar({ slug, judul }: { slug: string; judul: string }) {
  const p = usePemutar();
  const { episode } = useEpisode(slug);
  const j = useJejakDengar()[slug];
  const ini = p.karya?.slug === slug;
  const main = ini && p.status === "main";
  const total = episode?.reduce((s, e) => s + lama(e), 0) ?? 0;
  const lewat = j && episode ? episode.slice(0, j.ke).reduce((s, e) => s + lama(e), 0) + j.detik : 0;
  return (
    <button type="button" className="ap-pil" onClick={() => (ini && p.status !== "kunci" ? p.mainJeda() : p.putar(slug))} aria-label={`${main ? "Jeda" : "Dengar"} ${judul}`}>
      <Ikon nama={main ? "jeda" : "main"} besar={18} />
      <i style={{ "--p": total ? Math.min(1, lewat / total) : 0 } as CSSProperties} />
      <span>{total ? menit(total) : "Dengar"}</span>
    </button>
  );
}

export function Sapa() {
  const [sapa, setSapa] = useState("Halo");
  useEffect(() => {
    const h = new Date().getHours();
    setSapa(h >= 4 && h < 11 ? "Selamat pagi" : h < 15 && h >= 11 ? "Selamat siang" : h < 18 && h >= 15 ? "Selamat sore" : "Selamat malam");
  }, []);
  return <h1 className="ys">{sapa}</h1>;
}

/** Kartu paling atas: lanjutkan yang terakhir didengar, atau ajakan ke volume pertama. */
export function KartuUtama({ awal }: { awal: Karya }) {
  const p = usePemutar();
  const jejak = useJejakDengar();
  const [slug, j] = Object.entries(jejak).filter(([s, x]) => getKarya(s) && x.detik < x.total - 3).sort((a, b) => b[1].at - a[1].at)[0] ?? [];
  const k = (slug && getKarya(slug)) || awal;
  const lanjut = !!j;
  return (
    <section className="ap-utama" data-buku={k.jenis === "buku" ? "" : undefined} aria-label={lanjut ? "Lanjutkan" : "Pilihan utama"}>
      <img src={k.potret} alt={`Foto ${k.tokoh}`} />
      <div>
        <p>{lanjut ? `Lanjutkan, sisa ${menit(j.total - j.detik)}` : `E-book Vol. 01, ${k.tokoh}`}</p>
        <h2 className="ys"><Link href={`/app/${k.slug}`}>{k.judul}</Link></h2>
        <p className="ap-kait">{k.kait}</p>
      </div>
      <button type="button" onClick={() => p.putar(k.slug)} aria-label={`${lanjut ? "Lanjut dengar" : "Dengar"} ${k.judul}`}><Ikon nama="main" besar={30} /></button>
    </section>
  );
}

export function KartuKarya({ k }: { k: Karya }) {
  return (
    <article className="ap-kartu" style={{ "--tin": k.tin } as CSSProperties}>
      <Link href={`/app/${k.slug}`}>
        <img src={k.sampul} alt={k.jenis === "buku" ? `Sampul ${k.judul}` : `Potret ${k.tokoh}`} loading="lazy" />
        <h3 className="ys">{k.judul}</h3>
        <p>{k.jenis === "buku" ? k.tokoh : k.bidang}</p>
      </Link>
      <PilPutar slug={k.slug} judul={k.judul} />
    </article>
  );
}

/** Daftar bab. Bab gratis langsung diputar, bab terkunci mengantar ke halaman e-book. */
export function DaftarEpisode({ slug, judul, ringkas }: { slug: string; judul: string; ringkas?: boolean }) {
  const p = usePemutar();
  const { episode, gagal } = useEpisode(slug);
  if (gagal) return null;
  return (
    <section className="ap-bagian">
      <h2 className="ys">{judul}</h2>
      <ol className={`ap-bab ${ringkas ? "ringkas" : ""}`}>
        {(episode?.slice(0, ringkas ? 6 : undefined) ?? Array.from({ length: 4 }, () => null)).map((e, i) => {
          if (!e) return <li key={i} className="kosong" />;
          const ini = p.karya?.slug === slug && p.ke === i && p.status === "main";
          const buka = e.antre.length > 0;
          const isi = (
            <>
              <img src={e.gambar} alt="" loading="lazy" />
              <span><b className="ys">{e.judul}</b><small>{e.label}{buka ? `, ${menit(lama(e))}` : ""}</small></span>
              <Ikon nama={ini ? "jeda" : buka ? "main" : "kunci"} besar={buka ? 22 : 18} />
            </>
          );
          return (
            <li key={e.id}>
              {buka
                ? <button type="button" onClick={() => (ini ? p.mainJeda() : p.putar(slug, i))} aria-label={`${ini ? "Jeda" : "Dengar"} ${e.label}: ${e.judul}`}>{isi}</button>
                : <Link href={`/produk/${slug}`} aria-label={`${e.label}: ${e.judul}, terkunci. Lihat e-book`}>{isi}</Link>}
            </li>
          );
        })}
      </ol>
      {ringkas && <Link href={`/app/${slug}`} className="ap-semua">Semua bab</Link>}
    </section>
  );
}

export function TombolDengar({ slug }: { slug: string }) {
  const p = usePemutar();
  const j = useJejakDengar()[slug];
  const main = p.karya?.slug === slug && p.status === "main";
  const lanjut = j && j.detik > 3 && j.detik < j.total - 3;
  return (
    <button type="button" className="ap-tombol utama" onClick={() => (main ? p.setPenuh(true) : p.putar(slug))}>
      <Ikon nama="telinga" /> {main ? "Sedang diputar" : lanjut ? "Lanjut dengar" : "Dengar"}
    </button>
  );
}
