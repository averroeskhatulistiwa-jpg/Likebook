"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { bacaLokal, hapusUnduhan, jejakKosong, kunciJejak, useOnline, useUnduhan, type Jejak } from "@/lib/baca";
import { comingSoon, getProduct, products, rupiah, type Product } from "@/lib/data";
import { isEmail } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";
import Ikon, { Cincin } from "@/app/baca/Ikon";

const TAB = ["Rak", "Pesanan", "Akun"] as const;

export default function Rak() {
  const { orders, ready } = useStoreData();
  const [tab, setTab] = useState<(typeof TAB)[number]>("Rak");
  const [buka, setBuka] = useState<Product | null>(null);
  const online = useOnline();
  const milikku = orders.filter((o) => !o.demo);
  const lunas = milikku.filter((o) => o.status === "lunas");
  const punya = [...new Set(lunas.map((o) => o.slug))].flatMap((s) => getProduct(s) ?? []);

  // Satu papan rak per bidang. Rak kosong tetap diisi cuplikan gratis.
  const papan = new Map<string, Product[]>();
  for (const p of punya) papan.set(p.category, [...(papan.get(p.category) ?? []), p]);
  if (ready && !punya.length) papan.set("Cuplikan gratis", products);

  return (
    <div className="rak">
      <header>
        <p>Koleksiku{online ? "" : " · Offline"}</p>
        <h1>BUKU</h1>
        <div className="rak-tab" role="group" aria-label="Bagian">
          {TAB.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
        </div>
      </header>

      {tab === "Rak" && (
        <>
          <div className="papan-semua">
            {[...papan].map(([bidang, buku], i) => (
              <Papan key={bidang} nama={bidang} jumlah={buku.length} warna={i}>
                {buku.map((p) => <SampulBuku key={p.slug} p={p} online={online} buka={() => setBuka(p)} />)}
              </Papan>
            ))}
            {ready && (
              <Papan nama="Segera terbit" jumlah={comingSoon.length} warna={papan.size}>
                {comingSoon.map((c, i) => (
                  <div key={c.no} className={`buku nanti s${i % 6}`} role="img" aria-label={`Volume ${c.no}, ${c.field}, segera terbit`}>
                    <b>{c.field}</b><span>Vol. {c.no}</span>
                  </div>
                ))}
              </Papan>
            )}
          </div>
          <Link href="/jelajahi" className="rak-tambah">Tambah buku</Link>
        </>
      )}

      {tab === "Pesanan" && (
        <div className="rak-kertas">
          {!milikku.length ? <p>Belum ada pesanan. <Link href="/jelajahi">Lihat pilihan buku</Link></p> : (
            <ul className="pesanan">
              {milikku.map((o) => (
                <li key={o.id}>
                  <b>{o.title}</b><span>{rupiah(o.total)}</span>
                  <small>{o.id} · {o.versionName} · {o.method}</small><small>{o.status === "lunas" ? "Lunas" : "Menunggu dibayar"}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "Akun" && <Akun />}
      {buka && <Detail p={buka} milik={punya.includes(buka)} online={online} tutup={() => setBuka(null)} />}
    </div>
  );
}

/** Satu papan: deretan sampul yang ditahan bilah akrilik berwarna. */
function Papan({ nama, jumlah, warna, children }: { nama: string; jumlah: number; warna: number; children: ReactNode }) {
  const deret = useRef<HTMLDivElement>(null);
  const [ujung, setUjung] = useState({ kiri: true, kanan: true });

  useEffect(() => {
    const el = deret.current!;
    const cek = () => setUjung({ kiri: el.scrollLeft < 4, kanan: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    cek();
    const ro = new ResizeObserver(cek);
    ro.observe(el);
    el.addEventListener("scroll", cek, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", cek); };
  }, [jumlah]);

  const geser = (arah: number) => deret.current?.scrollBy({ left: arah * deret.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <section className={`papan w${warna % 3}`} aria-label={nama}>
      <div className="papan-atas">
        <h2>{nama}</h2>
        <span>{jumlah} buku</span>
        {!(ujung.kiri && ujung.kanan) && (
          <div>
            <button type="button" onClick={() => geser(-1)} disabled={ujung.kiri} aria-label={`Geser ${nama} ke kiri`}><Ikon nama="kembali" besar={17} /></button>
            <button type="button" onClick={() => geser(1)} disabled={ujung.kanan} aria-label={`Geser ${nama} ke kanan`}><Ikon nama="lanjut" besar={17} /></button>
          </div>
        )}
      </div>
      <div className="papan-badan">
        <div className="deret" ref={deret}>{children}</div>
        <div className="bilah" aria-hidden="true" />
      </div>
    </section>
  );
}

function SampulBuku({ p, online, buka }: { p: Product; online: boolean; buka: () => void }) {
  const { info, persen } = useUnduhan(p.slug);
  const status = persen !== null ? "sedang diunduh" : info ? "bisa dibaca offline" : online ? "belum diunduh" : "perlu internet";
  return (
    <button type="button" className={`buku ${!online && info === null ? "redup" : ""}`} onClick={buka} aria-label={`${p.title}: ${p.figure}, ${status}`}>
      <img src={p.cover} alt="" />
      {info && <i><Ikon nama="cek" besar={13} /></i>}
    </button>
  );
}

function Detail({ p, milik, online, tutup }: { p: Product; milik: boolean; online: boolean; tutup: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { info, persen, galat, unduh } = useUnduhan(p.slug);
  const [jejak, setJejak] = useState<Jejak>(jejakKosong);
  const [iphone, setIphone] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
    setJejak(bacaLokal(kunciJejak(p.slug), jejakKosong));
    setIphone(/iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches);
  }, [p.slug]);

  const pct = Math.round((jejak.halaman / p.pages) * 100);
  const aksi = Object.values(jejak.aksi).filter((a) => a.selesai).length;
  const bisaBaca = online || !!info;

  return (
    <dialog ref={ref} className="detail" onClose={tutup} aria-label={p.title} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="detail-isi">
        <button type="button" className="detail-tutup" onClick={() => ref.current?.close()} aria-label="Tutup"><Ikon nama="tutup" /></button>
        <img src={p.cover} alt={`Sampul ${p.title}`} />
        <h2>{p.title}</h2>
        <p>{p.subtitle}</p>
        {jejak.halaman > 0 && (
          <div className="detail-maju">
            <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progres baca"><i style={{ width: `${pct}%` }} /></div>
            <small>Hal. {jejak.halaman} dari {p.pages} · {jejak.titik.length} titik · {aksi} aksi selesai</small>
          </div>
        )}
        {bisaBaca ? (
          <Link href={`/baca/${p.slug}`} className="detail-baca">{jejak.halaman > 1 ? "Lanjut baca" : milik ? "Mulai baca" : "Baca cuplikan gratis"}</Link>
        ) : <p>Buku ini belum diunduh. Sambungkan internet dulu untuk membacanya.</p>}
        {info ? (
          <button type="button" onClick={() => hapusUnduhan(p.slug)}>Hapus unduhan ({(info.bait / 1e6).toFixed(1).replace(".", ",")} MB)</button>
        ) : (
          <button type="button" onClick={() => unduh(p.cover)} disabled={persen !== null || !online}>
            {persen !== null ? <><Cincin persen={persen} /> Mengunduh {persen}%</> : <><Ikon nama="unduh" besar={18} /> Unduh untuk offline</>}
          </button>
        )}
        {galat && <p role="alert">{galat}</p>}
        {info && <small>{info.lengkap ? "Buku lengkap" : "Cuplikan"} tersimpan di perangkat ini.{iphone && " Di iPhone, pilih Bagikan lalu Tambah ke Layar Utama supaya unduhan tidak terhapus otomatis."}</small>}
      </div>
    </dialog>
  );
}

function Akun() {
  const [email, setEmail] = useState("");
  const [pesan, setPesan] = useState("");
  function kirim(e: FormEvent) {
    e.preventDefault();
    setPesan(isEmail(email) ? `Link masuk dikirim ke ${email} (simulasi).` : "Email belum valid. Contoh: nama@email.com");
  }
  return (
    <form className="rak-kertas akun" onSubmit={kirim} noValidate>
      <h2>Masuk tanpa kata sandi</h2>
      <p>Kami kirim link masuk ke email yang kamu pakai saat membeli.</p>
      <input type="email" placeholder="nama@email.com" value={email} onChange={(e) => { setEmail(e.target.value); setPesan(""); }} aria-label="Email" />
      <button>Kirim link masuk</button>
      {pesan && <p role="status">{pesan}</p>}
    </form>
  );
}
