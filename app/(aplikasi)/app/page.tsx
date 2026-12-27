import type { Metadata } from "next";
import Link from "next/link";
import Ikon from "@/app/baca/Ikon";
import { bidang, karya } from "@/lib/karya";
import { DaftarEpisode, KartuKarya, KartuUtama, Sapa } from "../Kartu";

export const metadata: Metadata = {
  title: "Baca dan dengar kisah tokoh dunia | likebook",
  description: "Cari kisah tokoh dunia, lalu pilih: baca atau dengar.",
};

export default function Beranda() {
  const buku = karya.find((k) => k.jenis === "buku")!;
  const kilas = karya.filter((k) => k.jenis === "kilas");
  return (
    <>
      <div className="ap-sapa">
        <div><Sapa /><p>Mau dengar kisah siapa hari ini?</p></div>
        <Link href="/app/cari" className="ap-cari"><Ikon nama="cari" /> Cari tokoh atau judul</Link>
      </div>
      <KartuUtama awal={buku} />
      <section className="ap-bagian">
        <h2 className="ys">Kilas satu menit</h2>
        <p>Gratis, cukup sekali duduk.</p>
        <div className="ap-deret">{kilas.map((k) => <KartuKarya key={k.slug} k={k} />)}</div>
      </section>
      <DaftarEpisode slug={buku.slug} judul={`Di dalam ${buku.judul}`} ringkas />
      <section className="ap-bagian">
        <h2 className="ys">Cari menurut bidang</h2>
        <div className="ap-bidang">
          {bidang.map((b) => {
            const k = karya.find((x) => x.bidang === b)!;
            return (
              <Link key={b} href={`/app/cari?bidang=${encodeURIComponent(b)}`} style={{ "--tin": k.tin } as React.CSSProperties}>
                <span className="ys">{b}</span><img src={k.sampul} alt="" loading="lazy" />
              </Link>
            );
          })}
        </div>
      </section>
      <p className="ap-kredit"><Link href="/app/kredit">Kredit foto dan suara</Link></p>
    </>
  );
}
