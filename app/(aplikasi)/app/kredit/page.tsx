import type { Metadata } from "next";
import { figures } from "@/lib/figures";
import { karya, kreditLain } from "@/lib/karya";

export const metadata: Metadata = { title: "Kredit foto dan suara | likebook" };

export default function Kredit() {
  const foto = [
    ...figures.map((f) => ({ ket: f.name, kredit: f.photo.credit, lisensi: f.photo.license, url: f.photo.url })),
    ...[...karya.flatMap((k) => k.foto), ...kreditLain].map((f) => ({ ...f, url: "" })),
  ];
  return (
    <>
      <h1 className="ys ap-judul">Kredit foto dan suara</h1>
      <ul className="ap-kredit-daftar">
        {foto.map((f) => (
          <li key={f.ket}>{f.url ? <a href={f.url} target="_blank" rel="noreferrer">{f.ket}</a> : f.ket}<small>{f.kredit}. {f.lisensi}.</small></li>
        ))}
      </ul>
      <p className="ap-catatan">Foto dipotong agar pas di layar. Foto CC BY-SA yang kami olah tetap berlisensi sama.</p>
      <p className="ap-catatan">Suara narator dibuat dengan AI memakai Supertonic 3, bukan rekaman orang sungguhan.</p>
    </>
  );
}
