const jalur = {
  kembali: "M15 5l-7 7 7 7",
  lanjut: "M9 5l7 7-7 7",
  bawah: "M5 9l7 7 7-7",
  atas: "M5 15l7-7 7 7",
  daftar: "M4 7h16M4 12h16M4 17h10",
  unduh: "M12 4v11m-5-5l5 5 5-5M5 20h14",
  cek: "M5 12.5l4.5 4.5L19 7.5",
  jam: "M12 3a9 9 0 100 18 9 9 0 000-18zm0 4.5V12l3 2",
  tema: "M12 8a4 4 0 100 8 4 4 0 000-8zm0-5v2m0 14v2M3 12h2m14 0h2M5.6 5.6L7 7m10 10l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4",
  kunci: "M7 11V8a5 5 0 0110 0v3M5.5 11h13v9h-13z",
  tutup: "M6 6l12 12M18 6L6 18",
  main: "M8 5.5v13l10.5-6.5z",
  jeda: "M8.5 5.5v13M15.5 5.5v13",
  telinga: "M4.5 15v-3a7.5 7.5 0 0115 0v3M4.5 14h2.7v6H6a1.5 1.5 0 01-1.5-1.5zM19.5 14h-2.7v6H18a1.5 1.5 0 001.5-1.5z",
  buku: "M5 4.5h11a3 3 0 013 3V20H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11",
  baris: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  lirik: "M4.5 5h15v11h-8l-4 3.5V16h-3zM8.5 9h7M8.5 12h4.5",
  rumah: "M4 11.5L12 4l8 7.5V20h-5.5v-5.5h-5V20H4z",
  cari: "M10.5 4.5a6 6 0 100 12 6 6 0 000-12zM15 15l5 5",
  rak: "M5 4v16M9.5 4v16M13.5 5l4.5 15M3 20h18",
  toko: "M4.5 9h15l-1 11h-13zM8.5 9V8a3.5 3.5 0 017 0v1",
  mundur: "M5 8a8.5 8.5 0 11-1.5 4.5M5 3.5V8h4.5",
  maju: "M19 8a8.5 8.5 0 101.5 4.5M19 3.5V8h-4.5",
  sebelum: "M18 6v12l-9-6zM6 6v12",
  sesudah: "M6 6v12l9-6zM18 6v12",
  bulan: "M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z",
} as const;

const PENUH = new Set<string>(["main", "sebelum", "sesudah"]);

export default function Ikon({ nama, besar = 20 }: { nama: keyof typeof jalur; besar?: number }) {
  return (
    <svg width={besar} height={besar} viewBox="0 0 24 24" fill={PENUH.has(nama) ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={jalur[nama]} />
    </svg>
  );
}

/** Cincin kemajuan unduhan, seperti di pemutar musik. */
export function Cincin({ persen }: { persen: number }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" role="img" aria-label={`Mengunduh ${persen}%`}>
      <circle cx="12" cy="12" r="9" opacity=".25" />
      <circle cx="12" cy="12" r="9" pathLength="100" strokeDasharray={`${persen} 100`} transform="rotate(-90 12 12)" style={{ transition: "stroke-dasharray .3s" }} />
    </svg>
  );
}
