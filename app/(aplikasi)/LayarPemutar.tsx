"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Ikon from "@/app/baca/Ikon";
import { jam, menit } from "@/lib/dengar";
import { lamaEpisode } from "@/lib/karya";
import { useDetik, usePemutar, type Tidur } from "./Pemutar";

const LAJU = [0.85, 1, 1.25, 1.5];
const TIDUR: Tidur[] = ["mati", 15, 30, "bab"];
const NAMA_TIDUR = (t: Tidur) => (t === "mati" ? "Timer" : t === "bab" ? "Akhir bab" : `${t} mnt`);

export default function LayarPemutar() {
  const p = usePemutar();
  if (!p.karya) return null;
  return <><Mini />{p.penuh && <Penuh />}</>;
}

function Mini() {
  const p = usePemutar();
  const detik = useDetik();
  const k = p.karya!;
  const bab = p.episode[p.ke];
  return (
    <aside className="ap-mini" aria-label="Sedang didengar" style={{ "--tin": k.tin } as CSSProperties}>
      <button type="button" className="ap-mini-buka" onClick={() => p.setPenuh(true)} aria-label={`Buka pemutar: ${k.judul}`}>
        <img src={bab?.gambar ?? k.sampul} alt="" />
        <span><b className="ys">{k.judul}</b><small>{bab ? `${bab.label}: ${bab.judul}` : "Menyiapkan"}</small></span>
      </button>
      <button type="button" className="ap-bulat" onClick={p.status === "kunci" ? () => p.setPenuh(true) : p.mainJeda} aria-label={p.status === "main" ? "Jeda" : "Putar"}>
        <Ikon nama={p.status === "main" ? "jeda" : "main"} besar={24} />
      </button>
      <button type="button" className="ap-bulat" onClick={p.tutup} aria-label="Tutup pemutar"><Ikon nama="tutup" besar={18} /></button>
      <i style={{ transform: `scaleX(${p.total ? detik / p.total : 0})` }} />
    </aside>
  );
}

type Sisi = "gambar" | "teks" | "bab";

function Penuh() {
  const p = usePemutar();
  const ref = useRef<HTMLDialogElement>(null);
  const [sisi, setSisi] = useState<Sisi>("gambar");
  const path = usePathname();
  const asal = useRef(path);
  const { setPenuh } = p;
  const k = p.karya!;
  const bab = p.episode[p.ke];
  const gambar = bab?.gambar ?? k.sampul;

  useEffect(() => {
    ref.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  useEffect(() => { if (path !== asal.current) setPenuh(false); }, [path, setPenuh]);

  return (
    <dialog ref={ref} className="pp" data-sisi={sisi} data-kunci={p.status === "kunci" ? "" : undefined} data-lenis-prevent="" style={{ "--tin": k.tin } as CSSProperties}
      aria-label={`Pemutar ${k.judul}`} onClose={() => setPenuh(false)}>
      <div className="pp-latar" aria-hidden="true"><img src={gambar} alt="" key={gambar} /></div>
      <header>
        <button type="button" className="ap-bulat pudar" onClick={() => ref.current?.close()} aria-label="Kecilkan pemutar"><Ikon nama="bawah" /></button>
        <p><b className="ys">{k.judul}</b><span>{k.jenis === "buku" ? k.tokoh : "Kilas satu menit"}</span></p>
        <Link href={k.tautBaca} className="ap-bulat pudar" aria-label="Baca versi teksnya"><Ikon nama="buku" /></Link>
      </header>

      {p.status === "kunci" ? <Kunci /> : (
        <div className="pp-badan">
          <div className="pp-gambar"><img src={gambar} alt="" key={gambar} /></div>
          {sisi === "bab" ? <DaftarBab /> : <Lirik />}
        </div>
      )}

      <div className="pp-bawah">
        <div className="pp-judul" aria-live="polite">
          <span>{bab?.label ?? "Menyiapkan"}</span>
          <h2 className="ys">{bab?.judul ?? k.judul}</h2>
        </div>
        <div className="pp-sisi" role="group" aria-label="Tampilan">
          <button type="button" aria-pressed={sisi === "gambar"} onClick={() => setSisi("gambar")} aria-label="Gambar"><Ikon nama="telinga" /></button>
          <button type="button" aria-pressed={sisi === "teks"} onClick={() => setSisi("teks")} aria-label="Teks berjalan"><Ikon nama="lirik" /></button>
          <button type="button" aria-pressed={sisi === "bab"} onClick={() => setSisi("bab")} aria-label="Daftar bab"><Ikon nama="baris" /></button>
        </div>
        <Bilah />
        <div className="pp-tombol">
          <button type="button" onClick={() => p.pindahBab(p.ke - 1)} disabled={p.ke === 0} aria-label="Bab sebelumnya"><Ikon nama="sebelum" besar={26} /></button>
          <button type="button" onClick={() => p.geser(-15)} disabled={!p.baris.length} aria-label="Mundur 15 detik" className="pp-15"><Ikon nama="mundur" besar={34} /><small>15</small></button>
          <button type="button" className="pp-main" onClick={p.mainJeda} disabled={p.status === "kunci" || p.status === "muat"} aria-label={p.status === "main" ? "Jeda" : "Putar"}>
            {p.status === "muat" ? <span className="pp-muat" /> : <Ikon nama={p.status === "main" ? "jeda" : "main"} besar={34} />}
          </button>
          <button type="button" onClick={() => p.geser(15)} disabled={!p.baris.length} aria-label="Maju 15 detik" className="pp-15"><Ikon nama="maju" besar={34} /><small>15</small></button>
          <button type="button" onClick={() => p.pindahBab(p.ke + 1)} disabled={p.ke >= p.episode.length - 1} aria-label="Bab berikutnya"><Ikon nama="sesudah" besar={26} /></button>
        </div>
        <div className="pp-alat">
          <button type="button" onClick={() => p.setLaju(LAJU[(LAJU.indexOf(p.laju) + 1) % LAJU.length])} aria-label={`Kecepatan ${p.laju} kali, ketuk untuk ganti`}>{String(p.laju).replace(".", ",")}×</button>
          <button type="button" aria-pressed={p.tidur !== "mati"} onClick={() => p.setTidur(TIDUR[(TIDUR.indexOf(p.tidur) + 1) % TIDUR.length])} aria-label={`Timer tidur: ${NAMA_TIDUR(p.tidur)}, ketuk untuk ganti`}>
            <Ikon nama="bulan" besar={16} /> {NAMA_TIDUR(p.tidur)}
          </button>
        </div>
        {p.pesan ? <p className="pp-pesan" role="status">{p.pesan}</p> : !!p.baris.length && <p className="pp-pesan">{p.direkam ? "Suara narator dibuat dengan AI." : "Sementara memakai suara perangkatmu."}</p>}
      </div>
    </dialog>
  );
}

function Bilah() {
  const p = usePemutar();
  const detik = useDetik();
  const maks = Math.max(1, Math.round(p.total));
  const nilai = Math.min(maks, detik);
  return (
    <div className="pp-bilah">
      <input type="range" min={0} max={maks} step={1} value={Math.round(nilai)} disabled={!p.baris.length} aria-label="Posisi"
        aria-valuetext={`${jam(nilai)} dari ${jam(maks)}`} style={{ "--isi": `${(nilai / maks) * 100}%` } as CSSProperties}
        onChange={(e) => p.lompat(Number(e.target.value))} />
      <div><span>{jam(nilai)}</span><span>{p.direkam || !p.total ? "" : "± "}{p.total ? jam(p.total) : "0:00"}</span></div>
    </div>
  );
}

/** Teks berjalan: kalimat yang dibacakan menyala, ketuk kalimat lain untuk melompat ke sana. */
function Lirik() {
  const p = usePemutar();
  const kotak = useRef<HTMLDivElement>(null);
  const disentuh = useRef(0);

  useEffect(() => {
    const el = kotak.current;
    const aktif = el?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!el || !aktif || Date.now() - disentuh.current < 4000) return; // pembaca sedang menggulir sendiri
    const halus = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: aktif.offsetTop - el.clientHeight * 0.34, behavior: halus ? "smooth" : "instant" });
  }, [p.i, p.ke, p.baris]);

  const sentuh = () => { disentuh.current = Date.now(); };
  return (
    <div className="pp-lirik" ref={kotak} onWheel={sentuh} onTouchMove={sentuh}>
      {p.baris.map((b, j) => (
        <button type="button" key={`${p.ke}-${b.kunci}`} lang={b.bahasa} className={b.judul ? "jdl" : undefined} aria-current={j === p.i ? "true" : undefined}
          onClick={() => { disentuh.current = 0; p.lompat(p.mulai[j]); }}>{b.teks}</button>
      ))}
    </div>
  );
}

function DaftarBab() {
  const p = usePemutar();
  return (
    <ol className="pp-bab">
      {p.episode.map((e, j) => (
        <li key={e.id}>
          <button type="button" aria-current={j === p.ke ? "true" : undefined} onClick={() => p.pindahBab(j)}>
            <img src={e.gambar} alt="" loading="lazy" />
            <span><small>{e.label}</small><b className="ys">{e.judul}</b></span>
            {e.antre.length ? <small>{menit(lamaEpisode(e))}</small> : <Ikon nama="kunci" besar={18} />}
          </button>
        </li>
      ))}
    </ol>
  );
}

function Kunci() {
  const p = usePemutar();
  const k = p.karya!;
  return (
    <div className="pp-kunci">
      <img src={k.sampul} alt="" />
      <h3 className="ys">Bagian gratisnya sampai di sini</h3>
      <p>Lanjutkan kisah {k.tokoh} di buku lengkapnya.</p>
      <Link href={`/produk/${k.slug}`} className="ap-tombol utama">Lihat e-book</Link>
      <Link href={k.tautBaca} className="ap-tombol">Punya kode akses</Link>
    </div>
  );
}
