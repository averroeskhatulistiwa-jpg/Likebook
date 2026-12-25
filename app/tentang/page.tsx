import type { Metadata } from "next";
import Link from "next/link";
import { comingSoon, products } from "@/lib/data";
import Split from "@/components/Split";
import WaitlistForm from "@/components/WaitlistForm";
import Ribbon from "./Ribbon";
import Tasks from "./Tasks";

export const metadata: Metadata = {
  title: "Tentang likebook: buku kecil tentang orang-orang besar",
  description: "E-book biografi singkat yang bisa langsung kamu praktikkan.",
};

const CHAPTERS = [
  { id: "prolog", label: "Prolog" },
  { id: "babak-1", label: "Babak 1: Mengapa kami ada" },
  { id: "babak-2", label: "Babak 2: Isi satu volume" },
  { id: "babak-3", label: "Babak 3: Rak buku" },
  { id: "klimaks", label: "Klimaks: Fakta dicek" },
  { id: "aksi", label: "Bagian Aksi" },
  { id: "catatan", label: "Catatan kaki" },
];
const LIGHT = ["#FFFFFF", "#e8e6e1", "#cfccc4", "#a8a59e"];
const d = (s: number) => ({ ["--d" as string]: `${s}s` });

const FAQ = [
  ["E-book", "Buku digital untuk HP, tablet, dan laptop."],
  ["Volume", "Satu buku tentang satu tokoh."],
  ["Babak", "Bagian cerita, seperti episode film."],
  ["Bagian Aksi", "Langkah kecil di akhir buku."],
];

export default function Tentang() {
  const p = products[0];
  const shelf = [
    { no: p.volume, label: `${p.figure}, ${p.title}`, bg: "#FFFFFF", h: 390, href: `/produk/${p.slug}` },
    ...comingSoon.map((c, i) => ({ no: c.no, label: `${c.field}`, bg: c.color, h: [330, 365, 300, 350, 318, 340][i], href: "#tunggu" })),
  ];

  return (
    <>
      <Ribbon chapters={CHAPTERS} />

      {/* PROLOG — buku yang terbuka */}
      <section id="prolog" className="chap">
        <div className="wrap" style={{ paddingTop: "calc(var(--nav-h) + 56px)", paddingBottom: 96, display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center" }}>
          <div style={{ flex: "1 1 420px" }}>
            <span className="chap-tag" data-reveal="">Prolog</span>
            <div style={{ marginTop: 18 }}><Split as="h1" className="ys h-lg" text="Buku kecil tentang orang‑orang besar." /></div>
            <p data-reveal="" style={{ ...d(0.2), fontSize: 16, maxWidth: 520, marginTop: 22 }}>
              Satu buku, satu tokoh, satu pola pikir yang bisa kamu pakai.
            </p>
            <div data-reveal="" style={{ ...d(0.3), display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
              <a href="#babak-1" className="btn btn-primary">Mulai membaca <span className="arr">↓</span></a>
              <Link href={`/produk/${p.slug}`} className="btn">Lihat Vol. 01</Link>
            </div>
          </div>
          <div style={{ flex: "1 1 520px" }} className="book-spread">
            <div className="book3d" role="img" aria-label="Sampul Vol. 01 terbuka, halaman pertama bertuliskan: setiap orang hebat pernah jadi pemula">
              <div className="page">
                <span className="lbl">Halaman 1</span>
                <p className="ys" style={{ fontSize: "clamp(16px,2.2vw,26px)", lineHeight: 1.25, margin: 0 }}>Setiap orang hebat pernah jadi pemula. Bedanya, mereka mulai.</p>
                <span style={{ fontSize: 12 }}>likebook</span>
              </div>
              <div className="lid" aria-hidden="true">
                <img src={p.cover} alt="" />
                <div className="back"><span className="lbl">Ex libris</span><span className="ys" style={{ fontSize: "clamp(16px,2vw,22px)" }}>Buku ini milik:</span><span style={{ borderBottom: "1px solid #0a0a0a", width: "80%" }} /></div>
              </div>
            </div>
          </div>
        </div>
        <span className="folio">1</span>
      </section>

      {/* BABAK 1 — kenapa ada */}
      <section id="babak-1" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", display: "flex", flexWrap: "wrap", gap: 48 }}>
          <div style={{ flex: "1 1 520px", maxWidth: 680 }}>
            <span className="chap-tag" data-reveal="">Babak 1: Mengapa kami ada</span>
            <p className="drop" data-reveal="" style={{ fontSize: 18, marginTop: 24 }}>
              Biografi biasanya tebal dan jarang selesai dibaca. likebook membuatnya singkat.
            </p>
            <blockquote className="pull" data-reveal="left" style={d(0.1)}>
              Jangan cuma kagum. Bergerak.
            </blockquote>
          </div>
          <aside style={{ flex: "0 1 280px", alignSelf: "center" }} data-reveal="right">
            <div className="margin-note">
              <div className="lbl" style={{ marginBottom: 6 }}>Catatan pinggir</div>
              Cukup 10 menit sehari, dari HP.
            </div>
          </aside>
        </div>
        <span className="folio">2</span>
      </section>

      {/* BABAK 2 — isi satu volume, halaman membalik */}
      <section id="babak-2" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Babak 2: Isi satu volume</span>
          <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Kisah, pola pikir, aksi." /></div>
          <div className="spread">
            {[
              ["", "1", "Kisahnya", "Hidup sang tokoh dalam delapan babak.", "Prolog sampai Babak 8"],
              ["", "2", "Pola pikirnya", "Cara berpikir yang membuatnya berbeda.", "Sorotan tiap babak"],
              ["", "3", "Aksimu", "Langkah kecil untuk minggu ini.", "Hal. 70–76 di Vol. 01"],
            ].map(([, no, t, desc, pg], i) => (
              <div key={no} className="leaf spot" data-reveal="flip" style={d(i * 0.22)}>
                <span className="no">{no}</span>
                <h3 className="ys" style={{ fontSize: 30 }}>{t}</h3>
                <p style={{ margin: 0, fontSize: 15 }}>{desc}</p>
                <span className="pg">{pg}</span>
              </div>
            ))}
          </div>
        </div>
        <span className="folio">3</span>
      </section>

      {/* BABAK 3 — rak buku */}
      <section id="babak-3" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Babak 3: Rak buku</span>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16, margin: "14px 0 36px" }}>
            <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Satu rak, banyak cara jadi hebat." /></div>
          </div>
          <div className="shelf">
            {shelf.map((b, i) => (
              <Link key={b.no} href={b.href} className="spine" data-reveal="rise" style={{ ...d(i * 0.08), height: b.h, background: b.bg, color: LIGHT.includes(b.bg) ? "#0a0a0a" : "#f5f4f1" }}
                aria-label={b.no === p.volume ? `Vol. ${b.no}: ${b.label}, volume pertama` : `Vol. ${b.no}, ${b.label}, segera hadir`}>
                <span className="n">{b.no}</span>
                <span className="v">{b.label}</span>
                <span className="n">{b.no === p.volume ? "baca" : "segera"}</span>
              </Link>
            ))}
          </div>
        </div>
        <span className="folio">4</span>
      </section>

      {/* KLIMAKS — fakta dicek */}
      <section id="klimaks" className="chap invert">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 380px" }}>
            <span className="chap-tag" data-reveal="">Klimaks: Fakta dicek</span>
            <div className="ys" style={{ fontSize: "clamp(120px,20vw,260px)", lineHeight: 1, margin: "18px 0 24px", fontVariantNumeric: "lining-nums" }}>
              <span data-count="36">0</span><span className="fn">1 2 3</span>
            </div>
            <p data-reveal="" style={{ fontSize: 16, maxWidth: 440 }}>klaim di Vol. 01 kami cek ke sumbernya. Tujuh yang keliru sudah kami betulkan.</p>
          </div>
          <ol className="footnotes" style={{ flex: "1 1 360px", margin: 0, paddingLeft: 22 }}>
            {[
              "Garasi Apple ada di Los Altos.",
              "Bill Fernandez mengenalkan Jobs dan Wozniak pada 1971.",
              "Jobs memangkas sekitar 70% produk Apple, tersisa empat.",
            ].map((t, i) => <li key={t} data-reveal="right" style={d(0.15 + i * 0.12)}>{t}</li>)}
          </ol>
        </div>
        <span className="folio">5</span>
      </section>

      {/* BAGIAN AKSI — interaktif */}
      <section id="aksi" className="chap" style={{ background: "var(--surface-2)" }}>
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
          <div style={{ flex: "1 1 380px" }}>
            <span className="chap-tag" data-reveal="">Bagian Aksi</span>
            <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Coba sekarang." /></div>
          </div>
          <div style={{ flex: "1 1 380px" }} data-reveal="zoom"><Tasks /></div>
        </div>
        <span className="folio">6</span>
      </section>

      {/* CATATAN KAKI — istilah untuk pemula */}
      <section id="catatan" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Catatan kaki</span>
          <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Istilah singkat." /></div>
          <dl style={{ margin: 0, display: "grid", gap: 0 }}>
            {FAQ.map(([k, v], i) => (
              <div key={k} data-reveal="" style={{ ...d(i * 0.06), display: "grid", gridTemplateColumns: "minmax(110px, 200px) 1fr", gap: 20, padding: "24px 0", borderTop: "1px solid var(--line)" }}>
                <dt className="ys" style={{ fontSize: 26 }}>{k}</dt>
                <dd style={{ margin: 0, fontSize: 15 }}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <span className="folio">7</span>
      </section>

      {/* PENUTUP */}
      <section id="tunggu" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", textAlign: "center", display: "grid", justifyItems: "center", gap: 20 }}>
          <span className="chap-tag" data-reveal="">Tamat?</span>
          <Split className="ys h-xl" text="Belum. Ini baru mulai." />
          <div data-reveal="" style={{ ...d(0.15), display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <Link href={`/produk/${p.slug}`} className="btn btn-primary">Mulai dari Vol. 01</Link>
            <Link href="/jelajahi" className="btn">Lihat rak lengkap</Link>
          </div>
          <div data-reveal="" style={{ ...d(0.25), width: "100%", maxWidth: 620, marginTop: 28, textAlign: "left" }}>
            <p style={{ fontSize: 14, margin: "0 0 10px" }}>Mau dikabari saat volume baru terbit?</p>
            <WaitlistForm />
          </div>
        </div>
        <span className="folio">8</span>
      </section>
    </>
  );
}
