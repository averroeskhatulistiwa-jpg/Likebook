"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { Buku } from "@/lib/buku";
import type { Jejak, Selera } from "@/lib/baca";
import Ikon from "../Ikon";

export type NamaPanel = "isi" | "titik" | "jurnal" | "tampilan";
const TAB: { id: NamaPanel; nama: string }[] = [
  { id: "isi", nama: "Daftar isi" }, { id: "titik", nama: "Peta Titik" }, { id: "jurnal", nama: "Jurnal Aksi" },
];

type Props = {
  nama: NamaPanel; ganti: (n: NamaPanel) => void; tutup: () => void;
  buku: Buku; ke: number; keBab: (i: number, id?: string | null) => void;
  jejak: Jejak; setJejak: Dispatch<SetStateAction<Jejak>>;
  selera: Selera; setSelera: Dispatch<SetStateAction<Selera>>;
};

export default function Panel(p: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className={`panel ${p.nama === "tampilan" ? "pendek" : ""}`} onClose={p.tutup} aria-label={p.nama === "tampilan" ? "Tampilan teks" : "Isi buku"}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="panel-isi">
        <div className="panel-atas">
          {p.nama === "tampilan" ? <h2>Tampilan teks</h2> : (
            <div className="pilih" role="group" aria-label="Bagian">
              {TAB.map((t) => <button key={t.id} type="button" aria-pressed={p.nama === t.id} onClick={() => p.ganti(t.id)}>{t.nama}</button>)}
            </div>
          )}
          <button type="button" className="bulat" onClick={() => ref.current?.close()} aria-label="Tutup"><Ikon nama="tutup" /></button>
        </div>
        {p.nama === "isi" && <DaftarIsi {...p} />}
        {p.nama === "titik" && <PetaTitik {...p} />}
        {p.nama === "jurnal" && <Jurnal {...p} />}
        {p.nama === "tampilan" && <Tampilan {...p} />}
      </div>
    </dialog>
  );
}

function DaftarIsi({ buku, ke, keBab, jejak }: Props) {
  return (
    <ol className="daftar">
      {buku.bab.map((b, i) => (
        <li key={b.id}>
          <button type="button" onClick={() => keBab(i)} aria-current={i === ke ? "true" : undefined}>
            <span>{b.label}</span><b>{b.judul}</b>
            <i>{!b.isi.length ? <Ikon nama="kunci" besar={17} /> : jejak.halaman >= b.sampai ? <Ikon nama="cek" besar={17} /> : `${b.menit} mnt`}</i>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Titik yang disimpan pembaca, disambung jadi satu garis seperti rasi bintang ("connecting the dots"). */
function PetaTitik({ buku, keBab, jejak, setJejak }: Props) {
  const titik = [...jejak.titik].sort((a, b) => a.n - b.n || a.id.localeCompare(b.id, "id", { numeric: true }));
  const [pilih, setPilih] = useState(titik.length ? titik[titik.length - 1].id : "");
  const kini = titik.find((t) => t.id === pilih);
  const babDari = (n: number) => buku.bab.findIndex((b) => n >= b.dari && n <= b.sampai);

  if (!titik.length) {
    return (
      <div className="kosong">
        <h2>Sambungkan titik-titikmu</h2>
        <p>Ketuk bulatan kecil di samping paragraf yang mengena buatmu. Tiap paragraf jadi satu titik di peta ini, lalu tersambung jadi garis milikmu sendiri.</p>
      </div>
    );
  }

  const JARAK = 58;
  const tinggi = (titik.length - 1) * JARAK + 60;
  // Posisi kiri-kanan diambil dari nomor halaman, jadi bentuk rasinya tetap sama tiap dibuka.
  const letak = titik.map((t, i) => {
    const acak = Math.abs(Math.sin((t.n * 12.9898 + Number(t.id.split("-")[1])) * 43.7585));
    return { x: (i % 2 ? 54 : 10) + acak * 36, y: 30 + i * JARAK };
  });

  return (
    <div className="peta-titik">
      <div className="langit" style={{ height: tinggi }}>
        <svg viewBox={`0 0 100 ${tinggi}`} preserveAspectRatio="none" aria-hidden="true">
          <polyline points={letak.map((l) => `${l.x},${l.y}`).join(" ")} pathLength="1" vectorEffect="non-scaling-stroke" />
        </svg>
        {titik.map((t, i) => (
          <button key={t.id} type="button" aria-pressed={t.id === pilih} onClick={() => setPilih(t.id)} style={{ left: `${letak[i].x}%`, top: letak[i].y }}
            aria-label={`Titik halaman ${t.n}: ${t.isi.slice(0, 60)}`}>
            <span className={letak[i].x > 50 ? "kiri" : undefined}>{buku.bab[babDari(t.n)].judul}</span>
          </button>
        ))}
      </div>
      {kini && (
        <div className="titik-kini">
          <p>{kini.isi}</p>
          <div>
            <button type="button" className="pil" onClick={() => keBab(babDari(kini.n), kini.id)}>Buka hal. {kini.n}</button>
            <button type="button" className="pil garis" onClick={() => setJejak((j) => ({ ...j, titik: j.titik.filter((x) => x.id !== kini.id) }))}>Lepas titik</button>
          </div>
        </div>
      )}
      <label className="catatan">
        <span>Benang merahku</span>
        <textarea rows={3} value={jejak.benang} onChange={(e) => setJejak((j) => ({ ...j, benang: e.target.value }))} placeholder="Kalau semua titik ini disambung, apa artinya buat hidupmu?" />
      </label>
    </div>
  );
}

function Jurnal({ buku, keBab, jejak }: Props) {
  const [disalin, setDisalin] = useState("");
  const semua = buku.bab.flatMap((b, i) => b.isi.filter((h) => h.jenis === "JA").map((h) => ({ h, i })));
  const beres = semua.filter(({ h }) => jejak.aksi[h.n]?.selesai).length;

  if (!semua.length) return <div className="kosong"><h2>Belum ada Jeda Aksi</h2><p>Latihan muncul mulai Babak 1. Catatanmu dari setiap latihan akan terkumpul di sini.</p></div>;

  async function salin() {
    const teks = semua.filter(({ h }) => jejak.aksi[h.n]?.catatan).map(({ h }) => `${h.judul}\n${jejak.aksi[h.n].catatan}`).join("\n\n");
    try { await navigator.clipboard.writeText(teks); setDisalin("Tersalin"); } catch { setDisalin("Gagal menyalin"); }
  }

  return (
    <div className="jurnal">
      <p>{beres} dari {semua.length} latihan sudah kamu kerjakan.</p>
      <ol>
        {semua.map(({ h, i }) => {
          const a = jejak.aksi[h.n];
          return (
            <li key={h.n}>
              <button type="button" onClick={() => keBab(i, `${h.n}-0`)}>
                <b>{h.judul}</b>
                <i>{a?.selesai ? <Ikon nama="cek" besar={17} /> : `${h.menit} mnt`}</i>
                {a?.catatan && <span>{a.catatan}</span>}
              </button>
            </li>
          );
        })}
      </ol>
      {semua.some(({ h }) => jejak.aksi[h.n]?.catatan) && <button type="button" className="pil" onClick={salin}>{disalin || "Salin semua catatan"}</button>}
    </div>
  );
}

function Tampilan({ selera, setSelera }: Props) {
  const ubah = (s: Partial<Selera>) => setSelera((x) => ({ ...x, ...s }));
  return (
    <div className="tampilan">
      <label>Ukuran huruf<input type="range" min={15} max={28} step={1} value={selera.ukuran} onChange={(e) => ubah({ ukuran: Number(e.target.value) })} /></label>
      <label>Jarak baris<input type="range" min={1.3} max={2} step={0.05} value={selera.spasi} onChange={(e) => ubah({ spasi: Number(e.target.value) })} /></label>
      <label>Rata kiri dan kanan<input type="checkbox" role="switch" checked={selera.rata} onChange={(e) => ubah({ rata: e.target.checked })} /></label>
      <label><span>Mode Fokus<small>Hanya paragraf yang sedang dibaca yang tajam.</small></span><input type="checkbox" role="switch" checked={selera.fokus} onChange={(e) => ubah({ fokus: e.target.checked })} /></label>
    </div>
  );
}
