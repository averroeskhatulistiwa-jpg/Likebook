"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Buku } from "@/lib/buku";
import {
  ambilBuku, bukuTersimpan, jejakKosong, kunciJejak, segarkanUnduhan, seleraAwal, useLokal, useOnline, useUnduhan,
  type Jejak, type Selera, type Titik,
} from "@/lib/baca";
import { getOrders, updateOrder } from "@/lib/store";
import Ikon, { Cincin } from "../Ikon";
import IsiBab from "./IsiBab";
import Panel, { type NamaPanel } from "./Panel";
import { useDengar } from "./useDengar";

const TEMA: Selera["tema"][] = ["terang", "hangat", "malam"];
const NAMA_TEMA = { terang: "Terang", hangat: "Hangat", malam: "Malam" };
const LAJU = [0.85, 1, 1.25, 1.5];

export default function Pembaca({ slug, judul, sampul }: { slug: string; judul: string; sampul: string }) {
  const [buku, setBuku] = useState<Buku | null>(null);
  const [galat, setGalat] = useState("");
  const [jejak, setJejak, jejakSiap] = useLokal<Jejak>(kunciJejak(slug), jejakKosong);
  const [selera, setSelera] = useLokal<Selera>("lb_selera_baca", seleraAwal);
  const [ke, setKe] = useState<number | null>(null); // bab yang sedang dibuka; null = posisi belum dipulihkan
  const [panel, setPanel] = useState<NamaPanel | null>(null);
  const [alatTutup, setAlatTutup] = useState(false);
  const [lihatSesi, setLihatSesi] = useState(false);
  const [menitSesi, setMenitSesi] = useState(0);
  const [persenBab, setPersenBab] = useState(0);
  const tujuan = useRef<string | null>(null); // blok yang harus didatangi setelah bab tampil
  const blokKini = useRef<string | null>(null);
  const online = useOnline();
  const unduhan = useUnduhan(slug);

  // ---- Muat buku: unduhan dulu (instan & offline), baru internet ----
  const muat = useCallback(async () => {
    setGalat("");
    const lokal = await bukuTersimpan(slug).catch(() => null);
    if (lokal) {
      setBuku(lokal);
      if (navigator.onLine) segarkanUnduhan(lokal).then(setBuku).catch(() => {});
      return;
    }
    try {
      setBuku(await ambilBuku(slug));
    } catch (e) {
      setGalat(e instanceof TypeError ? "Kamu sedang offline dan buku ini belum diunduh. Sambungkan internet sekali, lalu tekan Unduh." : (e as Error).message);
    }
  }, [slug]);
  useEffect(() => { muat(); }, [muat]);

  // ---- Pulihkan posisi terakhir ----
  useEffect(() => {
    if (!buku || !jejakSiap || ke !== null) return;
    tujuan.current = jejak.posisi?.id ?? null;
    setKe(Math.min(jejak.posisi?.bab ?? 0, buku.bab.length - 1));
  }, [buku, jejakSiap, jejak.posisi, ke]);

  const bab = buku && ke !== null ? buku.bab[ke] : undefined;
  const terbuka = !!bab?.isi.length;

  const keBab = useCallback((i: number, id: string | null = null) => {
    setPanel(null);
    tujuan.current = id;
    setKe((lama) => {
      if (lama === i) requestAnimationFrame(() => datangi(id));
      return i;
    });
  }, []);

  useEffect(() => { if (terbuka || bab) datangi(tujuan.current); }, [bab, terbuka]);

  // ---- Lacak posisi, kemajuan bab, dan paragraf untuk Mode Fokus ----
  useEffect(() => {
    if (!bab || ke === null) return;
    let bingkai = 0;
    const lihat = () => {
      const tinggi = document.documentElement.scrollHeight - window.innerHeight;
      setPersenBab(tinggi > 0 ? Math.min(100, Math.round((window.scrollY / tinggi) * 100)) : 100);
      const garis = window.innerHeight * 0.38;
      let kini: HTMLElement | null = null;
      for (const el of document.querySelectorAll<HTMLElement>("[data-id]")) {
        if (el.getBoundingClientRect().top > garis && kini) break;
        kini = el;
      }
      // Di dasar halaman, paragraf terakhir tidak pernah sampai garis baca.
      if (tinggi > 0 && window.scrollY >= tinggi - 4) kini = Array.from(document.querySelectorAll<HTMLElement>("[data-id]")).pop() ?? kini;
      if (!kini || kini.dataset.id === blokKini.current) return;
      document.querySelector("[data-aktif]")?.removeAttribute("data-aktif");
      kini.setAttribute("data-aktif", "");
      const id = (blokKini.current = kini.dataset.id!);
      const n = Number(kini.dataset.n);
      setJejak((j) => ({ ...j, posisi: { bab: ke, id }, halaman: Math.max(j.halaman, n) }));
    };
    const gulir = () => { cancelAnimationFrame(bingkai); bingkai = requestAnimationFrame(lihat); };
    blokKini.current = null;
    gulir();
    window.addEventListener("scroll", gulir, { passive: true });
    window.addEventListener("resize", gulir);
    return () => { cancelAnimationFrame(bingkai); window.removeEventListener("scroll", gulir); window.removeEventListener("resize", gulir); };
  }, [bab, ke, setJejak]);

  // Kemajuan ikut dicatat di pesanan supaya rak & dashboard sama angkanya.
  useEffect(() => {
    if (!jejak.halaman) return;
    for (const o of getOrders()) if (o.slug === slug && !o.demo && o.progress < jejak.halaman) updateOrder(o.id, { progress: jejak.halaman });
  }, [jejak.halaman, slug]);

  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) setMenitSesi((m) => m + 1); }, 60000);
    return () => clearInterval(t);
  }, []);

  // ---- Mode Dengar ----
  const dengar = useDengar({
    slug, bab, laju: selera.laju,
    mulaiDari: useCallback(() => blokKini.current, []),
    babHabis: () => {
      if (!buku || ke === null || !buku.bab[ke + 1]?.isi.length) return false;
      keBab(ke + 1);
      return true;
    },
  });

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (panel || !buku || ke === null || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input,textarea,select")) return;
      if (e.key === "ArrowRight" && ke < buku.bab.length - 1) keBab(ke + 1);
      if (e.key === "ArrowLeft" && ke > 0) keBab(ke - 1);
    };
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [buku, ke, keBab, panel]);

  const alat = useMemo(() => ({
    titik: new Set(jejak.titik.map((t) => t.id)),
    aksi: jejak.aksi,
    ubahTitik: (t: Omit<Titik, "at">) => setJejak((j) => ({
      ...j,
      titik: j.titik.some((x) => x.id === t.id) ? j.titik.filter((x) => x.id !== t.id) : [...j.titik, { ...t, at: new Date().toISOString() }],
    })),
    ubahAksi: (n: number, isi: Partial<Jejak["aksi"][number]>) => setJejak((j) => ({
      ...j, aksi: { ...j.aksi, [n]: { ...(j.aksi[n] ?? { langkah: [], catatan: "" }), ...isi } },
    })),
    keBab,
  }), [jejak.titik, jejak.aksi, setJejak, keBab]);

  async function unduh() {
    const baru = await unduhan.unduh(sampul);
    if (baru) setBuku(baru);
  }

  const suaraNarator = dengar.direkam && dengar.status !== "mati"; // pendengar harus tahu suaranya buatan AI
  const tersimpan = !!unduhan.info && (unduhan.info.lengkap || !buku?.lengkap);
  const sisa = bab ? Math.max(1, Math.ceil(bab.menit * (1 - persenBab / 100))) : 0;
  const gaya = { "--ukuran": `${selera.ukuran}px`, "--spasi": selera.spasi, "--rata": selera.rata ? "justify" : "start" } as React.CSSProperties;

  return (
    <div className="pb" data-tema={selera.tema} data-fokus={selera.fokus && dengar.status === "mati" ? "" : undefined} data-suara={dengar.status === "mati" ? undefined : ""} style={gaya}>
      <div className="atas">
        <Link href="/perpustakaan" className="bulat" aria-label="Kembali ke rak buku"><Ikon nama="kembali" /></Link>
        <span className="di-mana">{bab ? `${bab.label}${suaraNarator ? " · Suara narator AI" : online ? "" : " · Offline"}` : judul}</span>
        <button type="button" className="bulat" onClick={unduh} disabled={unduhan.persen !== null || tersimpan || !online || !buku}
          aria-label={tersimpan ? "Tersimpan untuk dibaca offline" : "Unduh untuk dibaca offline"}>
          {unduhan.persen !== null ? <Cincin persen={unduhan.persen} /> : <Ikon nama={tersimpan ? "cek" : "unduh"} />}
        </button>
        <button type="button" className="bulat" onClick={() => setPanel("isi")} aria-label="Daftar isi, titik, dan jurnal" disabled={!buku}><Ikon nama="daftar" /></button>
        <div className="maju" style={{ transform: `scaleX(${persenBab / 100})` }} />
      </div>
      {(unduhan.galat || dengar.pesan) && <p className="kabar" role="status">{unduhan.galat || dengar.pesan}</p>}

      <div className="lembar" key={bab?.id ?? "muat"}>
        {galat ? (
          <div className="tengah"><h1>Buku belum bisa dibuka</h1><p>{galat}</p><button type="button" className="pil" onClick={muat}>Coba lagi</button></div>
        ) : !buku || !bab || ke === null ? (
          <div className="tengah" role="status"><p>Membuka buku…</p></div>
        ) : terbuka ? (
          <>
            <IsiBab buku={buku} bab={bab} alat={alat} />
            {ke < buku.bab.length - 1 ? (
              <button type="button" className="berikut" onClick={() => keBab(ke + 1)}>
                <span>{buku.bab[ke + 1].label}</span><b>{buku.bab[ke + 1].judul}</b><Ikon nama="lanjut" besar={24} />
              </button>
            ) : (
              <button type="button" className="berikut" onClick={() => setPanel("titik")}>
                <span>Buku selesai</span><b>Lihat Peta Titikmu</b><Ikon nama="lanjut" besar={24} />
              </button>
            )}
          </>
        ) : (
          <Gerbang slug={slug} label={`${bab.label}: ${bab.judul}`} terbuka={muat} />
        )}
      </div>

      <div className="kabut" aria-hidden="true" />
      <div className={`alat ${alatTutup ? "tutup" : ""}`}>
        <div className="baris" inert={alatTutup}>
          {dengar.status === "mati" ? (
            <button type="button" className="pil angka" onClick={() => setLihatSesi(!lihatSesi)} aria-label={lihatSesi ? `Sudah membaca ${menitSesi} menit` : `Sisa sekitar ${sisa} menit di bab ini`}>
              <Ikon nama="jam" besar={18} /> {lihatSesi ? `${menitSesi} mnt` : `−${sisa} mnt`}
            </button>
          ) : (
            <button type="button" className="pil angka" onClick={() => setSelera((s) => ({ ...s, laju: LAJU[(LAJU.indexOf(s.laju) + 1) % LAJU.length] }))} aria-label={`Kecepatan suara ${selera.laju} kali`}>
              {String(selera.laju).replace(".", ",")}×
            </button>
          )}
          <div className="pilih" role="group" aria-label="Mode">
            <button type="button" aria-pressed={dengar.status === "mati"} onClick={dengar.matikan}>Baca</button>
            <button type="button" aria-pressed={dengar.status !== "mati"} onClick={() => dengar.status === "mati" && dengar.mulai()}>Dengar</button>
          </div>
          {dengar.status === "mati" ? (
            <>
              <button type="button" className="bulat isi" onClick={() => setSelera((s) => ({ ...s, tema: TEMA[(TEMA.indexOf(s.tema) + 1) % TEMA.length] }))} aria-label={`Ganti suasana, sekarang ${NAMA_TEMA[selera.tema]}`}><Ikon nama="tema" /></button>
              <button type="button" className="bulat isi tt" onClick={() => setPanel("tampilan")} aria-label="Atur tampilan teks">T<small>T</small></button>
            </>
          ) : (
            <>
              <button type="button" className="bulat isi" onClick={() => dengar.geser(-1)} aria-label="Kalimat sebelumnya"><Ikon nama="kembali" /></button>
              <button type="button" className="bulat isi" onClick={dengar.status === "main" ? dengar.jeda : dengar.lanjut} aria-label={dengar.status === "main" ? "Jeda" : "Putar"}><Ikon nama={dengar.status === "main" ? "jeda" : "main"} /></button>
            </>
          )}
        </div>
        <button type="button" className="lipat" onClick={() => setAlatTutup(!alatTutup)} aria-label={alatTutup ? "Tampilkan alat baca" : "Sembunyikan alat baca"} aria-expanded={!alatTutup}>
          <Ikon nama={alatTutup ? "atas" : "bawah"} />
        </button>
      </div>

      {buku && panel && (
        <Panel nama={panel} ganti={setPanel} tutup={() => setPanel(null)} buku={buku} ke={ke ?? 0} keBab={keBab}
          jejak={jejak} setJejak={setJejak} selera={selera} setSelera={setSelera} />
      )}
    </div>
  );
}

function datangi(id: string | null) {
  const el = id && document.querySelector<HTMLElement>(`[data-id="${id}"]`);
  const atas = el ? el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3 : 0;
  window.scrollTo({ top: Math.max(0, atas), behavior: "instant" });
}

/** Tampil di bab yang belum terbuka: beli, atau masukkan kode akses. */
function Gerbang({ slug, label, terbuka }: { slug: string; label: string; terbuka: () => void }) {
  const [kode, setKode] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setSibuk(true);
    setPesan("");
    try {
      const r = await fetch("/api/lisensi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, kode }) });
      if (r.ok) terbuka(); else setPesan(((await r.json()) as { pesan: string }).pesan);
    } catch {
      setPesan("Butuh internet untuk membuka kode. Coba lagi saat tersambung.");
    }
    setSibuk(false);
  }

  return (
    <div className="tengah gerbang">
      <Ikon nama="kunci" besar={34} />
      <h1>{label}</h1>
      <p>Cuplikan gratis berhenti di sini. Punya kode akses? Masukkan sekali, seluruh isi buku langsung terbuka.</p>
      <form onSubmit={kirim}>
        <input value={kode} onChange={(e) => setKode(e.target.value)} placeholder="LIKE-XXXX-XXXX-XXXX" aria-label="Kode akses" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
        <button className="pil" disabled={sibuk}>{sibuk ? "Memeriksa…" : "Buka buku"}</button>
      </form>
      {pesan && <p role="alert">{pesan}</p>}
      <Link href={`/produk/${slug}`}>Lihat halaman pembelian</Link>
    </div>
  );
}
