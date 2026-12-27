"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Ikon from "@/app/baca/Ikon";
import { bidang, cariKarya } from "@/lib/karya";
import { PilPutar } from "../../Kartu";

export default function Cari() {
  const awal = useSearchParams();
  const [kata, setKata] = useState(awal.get("q") ?? "");
  const [bid, setBid] = useState(() => (bidang.includes(awal.get("bidang") ?? "") ? awal.get("bidang")! : ""));
  const hasil = cariKarya(kata, bid);

  // Simpan pencarian di alamat, supaya bisa dibagikan dan tidak hilang saat kembali.
  useEffect(() => {
    const u = new URLSearchParams();
    if (kata.trim()) u.set("q", kata.trim());
    if (bid) u.set("bidang", bid);
    window.history.replaceState(null, "", `/app/cari${u.size ? `?${u}` : ""}`);
  }, [kata, bid]);

  return (
    <>
      <h1 className="ys ap-judul">Cari</h1>
      <label className="ap-cari">
        <Ikon nama="cari" />
        <input type="search" value={kata} onChange={(e) => setKata(e.target.value)} placeholder="Tokoh, judul, atau bidang" aria-label="Cari e-book atau tokoh" enterKeyHint="search" autoComplete="off" />
      </label>
      <div className="ap-saring" role="group" aria-label="Bidang">
        {["", ...bidang].map((b) => <button key={b} type="button" aria-pressed={bid === b} onClick={() => setBid(b)}>{b || "Semua"}</button>)}
      </div>
      <p className="sr" role="status">{hasil.length} hasil</p>
      {hasil.length ? (
        <ul className="ap-hasil">
          {hasil.map((k) => (
            <li key={k.slug}>
              <Link href={`/app/${k.slug}`}>
                <img src={k.sampul} alt="" loading="lazy" />
                <span><b className="ys">{k.judul}</b><small>{k.jenis === "buku" ? `E-book, ${k.tokoh}` : `Kilas gratis, ${k.bidang}`}</small></span>
              </Link>
              <PilPutar slug={k.slug} judul={k.judul} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="ap-kosong">
          <p>Belum ada kisah untuk pencarian ini.</p>
          <button type="button" className="ap-tombol" onClick={() => { setKata(""); setBid(""); }}>Lihat semua</button>
        </div>
      )}
    </>
  );
}
