import type { Metadata } from "next";
import FigureCard from "@/components/FigureCard";
import Split from "@/components/Split";
import { figures } from "@/lib/figures";

export const metadata: Metadata = {
  title: "Kilas Tokoh: belajar gratis dari tokoh dunia | likebook",
  description: "Bacaan gratis tiga menit tentang tokoh dunia: kisahnya, pola pikirnya, dan langkah kecil untuk mencobanya.",
};

export default function Kilas() {
  return (
    <div className="band" data-theme="dark">
      <header className="wrap page-head" style={{ display: "grid", gap: 28 }}>
        <Split as="h1" className="ys h-xl" text="Tiga menit bersama satu tokoh dunia" />
        <p className="lead" data-reveal="" style={{ margin: 0, ["--d" as string]: ".35s" }}>
          Gratis, tanpa daftar. Setiap kilas berisi kisah singkat, satu pola pikir, dan tiga langkah kecil yang bisa langsung kamu coba.
        </p>
      </header>
      <section className="wrap kgrid" aria-label="Daftar kilas tokoh">
        {figures.map((f, i) => (
          <div key={f.slug} data-reveal="clip" style={{ ["--d" as string]: `${(i % 3) * 0.1}s` }}><FigureCard f={f} /></div>
        ))}
      </section>
      <section id="kredit" className="wrap pad" style={{ paddingBottom: 96 }}>
        <h2 className="ys h-md">Kredit foto</h2>
        <ul style={{ listStyle: "none", margin: "24px 0 0", padding: 0, columns: "300px 3", columnGap: 40, fontSize: 13 }}>
          {figures.map((f) => (
            <li key={f.slug} style={{ padding: "8px 0", breakInside: "avoid" }}>
              <a href={f.photo.url} target="_blank" rel="noreferrer">{f.name}</a><br /><span className="muted">{f.photo.credit}. {f.photo.license}.</span>
            </li>
          ))}
        </ul>
        <p className="muted" style={{ maxWidth: 640, marginTop: 28 }}>Semua foto dipotong dan diubah menjadi hitam-putih oleh likebook. Foto berlisensi CC BY-SA tetap memakai lisensi yang sama.</p>
      </section>
    </div>
  );
}
