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
} as const;

export default function Ikon({ nama, besar = 20 }: { nama: keyof typeof jalur; besar?: number }) {
  return (
    <svg width={besar} height={besar} viewBox="0 0 24 24" fill={nama === "main" ? "currentColor" : "none"} stroke="currentColor"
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
