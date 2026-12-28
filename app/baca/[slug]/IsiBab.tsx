"use client";

import { memo, useEffect, useState } from "react";
import type { Bab, Blok, Buku, Foto, Halaman } from "@/lib/buku";
import type { JejakAksi, Titik } from "@/lib/baca";
import Ikon from "../Ikon";
import { kalimat } from "@/lib/suara";

type Alat = {
  titik: Set<string>;
  aksi: Record<number, JejakAksi>;
  ubahTitik: (t: Omit<Titik, "at">) => void;
  ubahAksi: (n: number, isi: Partial<JejakAksi>) => void;
  keBab: (i: number) => void;
};

// Titik potong suku kata Bahasa Indonesia (tanda hubung tak terlihat). Browser belum punya kamus
// Indonesia, dan tanpa ini teks rata kiri-kanan jadi berlubang di layar sempit.
const K = "(?:ng|ny|sy|kh|[bcdfghjklmnpqrstvwxyz])";
const SUKU = new RegExp(`([aiueo]${K}?)(?=${K}[aiueo])`, "g");
const penggal = (teks: string) =>
  teks.replace(/(?<![\p{L}])[a-z]{7,}(?![\p{L}])/gu, (kata) =>
    kata.replace(SUKU, (suku, _s, di: number) => (di + suku.length < 3 || kata.length - di - suku.length < 3 ? suku : `${suku}\u00AD`)));

/** Tebalkan atau miringkan potongan kalimat yang ditandai di naskah. */
function hias(teks: string, tebal: string[] = [], miring: string[] = []) {
  const tanda = [...tebal, ...miring];
  if (!tanda.length) return penggal(teks);
  const pola = new RegExp(`(?<!\\p{L})(${tanda.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?!\\p{L})`, "u");
  return teks.split(pola).map((x, i) => (i % 2 ? (tebal.includes(x) ? <b key={i}>{penggal(x)}</b> : <em key={i}>{penggal(x)}</em>) : penggal(x)));
}

function Teks({ id, isi, tebal, miring }: { id: string; isi: string; tebal?: string[]; miring?: string[] }) {
  // Pembuka seperti "ILUSTRASI:" ditebalkan supaya mudah dicari mata.
  const kepala = isi.match(/^([A-Z]{3,}):\s/)?.[1] ?? "";
  return kalimat(isi).map((k, j) => (
    <span key={j} data-k={`${id}:${j}`}>
      {j === 0 && kepala ? <><b>{kepala[0] + kepala.slice(1).toLowerCase()}:</b>{penggal(k.slice(kepala.length + 1))}</> : hias(k, tebal, miring)}
    </span>
  ));
}

function TombolTitik({ id, n, isi, alat }: { id: string; n: number; isi: string; alat: Alat }) {
  const ada = alat.titik.has(id);
  return (
    <button type="button" className="titik" aria-pressed={ada} onClick={() => alat.ubahTitik({ id, n, isi })}
      aria-label={`${ada ? "Lepas" : "Simpan"} titik: ${isi.slice(0, 40)}`} title={ada ? "Lepas titik" : "Simpan titik"} />
  );
}

function Paragraf({ id, n, b, awal, alat }: { id: string; n: number; b: Extract<Blok, { t: "p" }>; awal?: boolean; alat: Alat }) {
  return (
    <div className="blok" data-id={id} data-n={n}>
      <TombolTitik id={id} n={n} isi={b.isi} alat={alat} />
      <p className={awal ? "awal" : undefined}>
        <Teks id={id} isi={b.isi} tebal={b.tebal} miring={b.miring} />
      </p>
    </div>
  );
}

function Gambar({ foto }: { foto: Foto }) {
  return (
    <figure className={foto.w < 600 ? "kecil" : undefined}>
      <img src={foto.src} width={foto.w} height={foto.h} alt={foto.ket} />
      <figcaption>{foto.ket}. Foto: {foto.kredit}, {foto.lisensi}.</figcaption>
    </figure>
  );
}

function IsiBlok({ b, id, hal, awal, buku, alat }: { b: Blok; id: string; hal: Halaman; awal: boolean; buku: Buku; alat: Alat }) {
  switch (b.t) {
    case "p":
      return <Paragraf id={id} n={hal.n} b={b} awal={awal} alat={alat} />;
    case "sub":
      return <h2 className="blok sub" data-id={id} data-n={hal.n} data-k={`${id}:0`}>{b.isi}</h2>;
    case "kutip":
      return (
        <div className="blok" data-id={id} data-n={hal.n}>
          <TombolTitik id={id} n={hal.n} isi={b.isi} alat={alat} />
          <blockquote>
            <p lang="en" data-k={`${id}:0`}>{b.isi}</p>
            {b.arti && <p className="arti" data-k={`${id}:1`}>{b.arti}</p>}
            <footer>{b.dari}</footer>
          </blockquote>
        </div>
      );
    case "ol":
      return <ol className="blok" data-id={id} data-n={hal.n}>{b.isi.map((x, j) => <li key={j} data-k={`${id}:${j}`}>{x}</li>)}</ol>;
    case "waktu":
      return (
        <ol className="waktu blok" data-id={id} data-n={hal.n}>
          {b.isi.map(([a, k], j) => <li key={j} data-k={`${id}:${j}`}><b>{a}</b><span>{k}</span></li>)}
        </ol>
      );
    case "kotak":
      return (
        <table className="kotak blok" data-id={id} data-n={hal.n}>
          <thead><tr><td />{b.kolom.map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead>
          <tbody>{b.baris.map((r) => <tr key={r}><th scope="row">{r}</th>{b.kolom.map((k) => <td key={k}>1 produk</td>)}</tr>)}</tbody>
        </table>
      );
    case "peta":
      return (
        <ol className="peta blok" data-id={id} data-n={hal.n}>
          {b.isi.map((x, j) => (
            <li key={j}>
              <button type="button" onClick={() => alat.keBab(j + 1)}>
                <span>{j + 1}</span><b>{buku.bab[j + 1].judul}</b><i>{x}</i>
              </button>
            </li>
          ))}
        </ol>
      );
  }
}

function Pewaktu({ menit }: { menit: number }) {
  const [akhir, setAkhir] = useState<number | null>(null);
  const [sisa, setSisa] = useState(menit * 60);
  useEffect(() => {
    if (!akhir) return;
    const hitung = () => setSisa(Math.max(0, Math.round((akhir - Date.now()) / 1000)));
    hitung();
    const t = setInterval(hitung, 500);
    return () => clearInterval(t);
  }, [akhir]);
  if (!akhir) return <button type="button" className="pil" onClick={() => setAkhir(Date.now() + menit * 60000)}><Ikon nama="jam" besar={16} /> Mulai {menit} menit</button>;
  return (
    <button type="button" className="pil" onClick={() => { setAkhir(null); setSisa(menit * 60); }} aria-label="Ulangi waktu">
      <Ikon nama="jam" besar={16} />
      {sisa ? <span className="angka">{Math.floor(sisa / 60)}:{String(sisa % 60).padStart(2, "0")}</span> : "Waktu habis"}
    </button>
  );
}

function JedaAksi({ hal, alat }: { hal: Halaman; alat: Alat }) {
  const a = alat.aksi[hal.n] ?? { langkah: [], catatan: "" };
  const iLangkah = hal.blok.findIndex((b) => b.t === "ol");
  const langkah = hal.blok[iLangkah] as Extract<Blok, { t: "ol" }>;
  const pembuka = hal.blok[0];
  return (
    <div className="aksi" data-id={`${hal.n}-0`} data-n={hal.n}>
      <div className="aksi-atas">
        <h2 data-k={`${hal.n}-j:0`}>{hal.judul}</h2>
        {hal.menit && <Pewaktu menit={hal.menit} />}
      </div>
      {pembuka.t === "p" && <p><Teks id={`${hal.n}-0`} isi={pembuka.isi} /></p>}
      <ul>
        {langkah.isi.map((x, j) => (
          <li key={j}>
            <label>
              <input type="checkbox" checked={a.langkah.includes(j)}
                onChange={(e) => alat.ubahAksi(hal.n, { langkah: e.target.checked ? [...a.langkah, j] : a.langkah.filter((y) => y !== j) })} />
              <span data-k={`${hal.n}-${iLangkah}:${j}`}>{x}</span>
            </label>
          </li>
        ))}
      </ul>
      <label className="catatan">
        <span>Catatanku</span>
        <textarea rows={4} value={a.catatan} onChange={(e) => alat.ubahAksi(hal.n, { catatan: e.target.value })} placeholder="Tulis di sini. Tersimpan otomatis di perangkatmu." />
      </label>
      <button type="button" className="pil penuh" aria-pressed={!!a.selesai}
        onClick={() => alat.ubahAksi(hal.n, { selesai: a.selesai ? undefined : new Date().toISOString() })}>
        {a.selesai ? <><Ikon nama="cek" besar={18} /> Sudah kukerjakan</> : "Tandai sudah kukerjakan"}
      </button>
    </div>
  );
}

function SatuHalaman({ hal, buku, pertama, tanpaJudul, alat }: { hal: Halaman; buku: Buku; pertama: boolean; tanpaJudul: boolean; alat: Alat }) {
  if (hal.jenis === "COVER") {
    const [, ringkas] = hal.blok;
    return (
      <section className="sampul" data-id="1-0" data-n={1}>
        {hal.foto && <img src={hal.foto.src} alt={hal.foto.ket} />}
        <div>
          <h1 data-k="1-j:0">{buku.judul}</h1>
          <p className="sub" data-k="1-0:0">{buku.subjudul}</p>
          {ringkas?.t === "p" && <p><Teks id="1-1" isi={ringkas.isi} /></p>}
        </div>
      </section>
    );
  }
  return (
    <section className={`hal j-${hal.jenis.toLowerCase()}`} aria-label={`Halaman ${hal.n}`}>
      {hal.pembuka && <p className="pembuka"><Teks id={`${hal.n}-b`} isi={hal.pembuka} /></p>}
      {hal.foto && <Gambar foto={hal.foto} />}
      {hal.jenis === "JA" ? <JedaAksi hal={hal} alat={alat} /> : (
        <>
          {!tanpaJudul && <h2 className={hal.blok.length ? undefined : "blok"} data-k={`${hal.n}-j:0`} data-id={hal.blok.length ? undefined : `${hal.n}-0`} data-n={hal.n}>{hal.judul}</h2>}
          {hal.blok.map((b, i) => <IsiBlok key={i} b={b} id={`${hal.n}-${i}`} hal={hal} awal={pertama && i === 0} buku={buku} alat={alat} />)}
        </>
      )}
      {hal.sumber && <p className="sumber">Sumber: {hal.sumber}</p>}
      <div className="nomor" aria-hidden="true">{hal.n}</div>
    </section>
  );
}

/** Isi satu bab, urut sesuai nomor halaman naskah. */
function IsiBab({ buku, bab, alat }: { buku: Buku; bab: Bab; alat: Alat }) {
  const prolog = bab === buku.bab[0];
  const sampul = prolog ? bab.isi[0] : null;
  const isi = prolog ? bab.isi.slice(1) : bab.isi;
  const akhir = bab === buku.bab[buku.bab.length - 1];
  return (
    <article lang="id">
      {sampul && <SatuHalaman hal={sampul} buku={buku} pertama={false} tanpaJudul alat={alat} />}
      <header className="kepala-bab">
        <p>{bab.label}</p>
        <h1 data-k={prolog ? "2-j:0" : undefined}>{bab.judul}</h1>
      </header>
      {isi.map((h, i) => <SatuHalaman key={h.n} hal={h} buku={buku} pertama={i === 0} tanpaJudul={h.judul === bab.judul} alat={alat} />)}
      {akhir && (
        <section className="kredit">
          <h2>Kredit Foto &amp; Catatan</h2>
          <ul>{buku.kredit.map((k) => <li key={k.ket}>{k.ket}. {k.kredit}, {k.lisensi}.</li>)}</ul>
          <p>Sebagian foto telah diubah (dipotong atau dihitamputihkan). Foto hasil olahan dari karya CC BY-SA dirilis ulang di bawah lisensi yang sama.</p>
          <p>Buku ini tidak berafiliasi dengan dan tidak disponsori oleh Apple Inc.</p>
        </section>
      )}
    </article>
  );
}

export default memo(IsiBab);
