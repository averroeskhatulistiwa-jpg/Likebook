import type { Metadata } from "next";
import Link from "next/link";
import { comingSoon, products } from "@/lib/data";
import Split from "@/components/Split";
import WaitlistForm from "@/components/WaitlistForm";
import Ribbon from "./Ribbon";
import Tasks from "./Tasks";

export const metadata: Metadata = {
  title: "Tentang likebook: buku kecil tentang orang-orang besar",
  description: "Kenalan dengan likebook: e-book biografi visual yang singkat, faktanya dicek, dan ditutup dengan aksi nyata.",
};

const CHAPTERS = [
  { id: "prolog", label: "Prolog" },
  { id: "isi", label: "Daftar isi" },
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
  ["E-book", "Buku dalam bentuk file digital (PDF). Bisa dibaca di HP, tablet, atau laptop, tanpa aplikasi khusus."],
  ["Volume", "Satu buku tentang satu tokoh. Vol. 01 tentang Steve Jobs, volume berikutnya tokoh lain."],
  ["Babak", "Bagian cerita, seperti episode film. Satu volume punya 8 babak, dari awal perjalanan sampai puncaknya."],
  ["Bagian Aksi", "Halaman terakhir berisi langkah kecil untuk mempraktikkan pola pikir sang tokoh minggu ini juga."],
  ["Cara beli", "Pilih buku, bayar pakai QRIS, dompet digital, atau transfer bank, lalu tautan unduhan dikirim ke email dan muncul di Perpustakaanku."],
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
              likebook adalah seri e-book biografi yang singkat, penuh gambar, dan langsung bisa dipraktikkan. Satu buku, satu tokoh, satu pola pikir yang bisa kamu pakai hari ini.
            </p>
            <div data-reveal="" style={{ ...d(0.3), display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
              <a href="#isi" className="btn btn-primary">Buka daftar isi <span className="arr">↓</span></a>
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

      {/* DAFTAR ISI */}
      <section id="isi" className="chap invert">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Daftar isi</span>
          <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Halaman ini juga sebuah buku." /></div>
          <nav aria-label="Daftar isi halaman tentang">
            {CHAPTERS.slice(2).map((c, i) => (
              <a key={c.id} href={`#${c.id}`} className="toc-line" data-reveal="left" style={d(i * 0.07)}>
                <span className="ys">{c.label}</span>
                <span className="dots" aria-hidden="true" />
                <span>{String(i + 3).padStart(2, "0")}</span>
              </a>
            ))}
          </nav>
        </div>
        <span className="folio">2</span>
      </section>

      {/* BABAK 1 — kenapa ada */}
      <section id="babak-1" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", display: "flex", flexWrap: "wrap", gap: 48 }}>
          <div style={{ flex: "1 1 520px", maxWidth: 680 }}>
            <span className="chap-tag" data-reveal="">Babak 1: Mengapa kami ada</span>
            <p className="drop" data-reveal="" style={{ fontSize: 18, marginTop: 24 }}>
              Banyak dari kita kagum pada orang sukses, tapi jarang tahu cara berpikir mereka. Biografi yang ada tebalnya ratusan halaman, jarang selesai dibaca, dan begitu ditutup, semangatnya ikut hilang. likebook dibuat untuk memperbaiki itu.
            </p>
            <blockquote className="pull" data-reveal="left" style={d(0.1)}>
              Kami tidak ingin kamu sekadar kagum. Kami ingin kamu bergerak.
            </blockquote>
            <p data-reveal="" style={{ fontSize: 16, marginTop: 24 }}>
              Karena itu setiap volume kami tulis ringkas, kami susun visual seperti majalah, dan kami tutup dengan tugas kecil yang bisa kamu kerjakan minggu ini.
            </p>
          </div>
          <aside style={{ flex: "0 1 280px", alignSelf: "center" }} data-reveal="right">
            <div className="margin-note">
              <div className="lbl" style={{ marginBottom: 6 }}>Catatan pinggir</div>
              Tidak perlu jadi kutu buku. Satu volume bisa dicicil 10 menit sehari, dari HP, sambil menunggu kelas atau di perjalanan.
            </div>
          </aside>
        </div>
        <span className="folio">3</span>
      </section>

      {/* BABAK 2 — isi satu volume, halaman membalik */}
      <section id="babak-2" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Babak 2: Isi satu volume</span>
          <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Tiga lembar yang membuat satu kisah jadi milikmu." /></div>
          <div className="spread">
            {[
              ["", "1", "Kisahnya", "Perjalanan hidup sang tokoh dalam 8 babak pendek, dari awal yang biasa sampai momen puncaknya.", "Prolog sampai Babak 8"],
              ["", "2", "Pola pikirnya", "Di tiap babak kami garis bawahi cara berpikir yang membuat dia berbeda, dengan bahasa sehari-hari.", "Sorotan tiap babak"],
              ["", "3", "Aksimu", "Bagian Aksi di akhir buku: langkah kecil untuk mencoba pola pikir itu di hidupmu sendiri.", "Hal. 70–76 di Vol. 01"],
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
        <span className="folio">4</span>
      </section>

      {/* BABAK 3 — rak buku */}
      <section id="babak-3" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Babak 3: Rak buku</span>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16, margin: "14px 0 36px" }}>
            <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Satu rak, banyak cara jadi hebat." /></div>
            <p data-reveal="" style={{ margin: 0, fontSize: 14, maxWidth: 360 }}>Vol. 01 tentang Steve Jobs. Volume berikutnya dari bidang bisnis, sains, seni, kepemimpinan, sampai tokoh Indonesia.</p>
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
        <span className="folio">5</span>
      </section>

      {/* KLIMAKS — fakta dicek */}
      <section id="klimaks" className="chap invert">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 380px" }}>
            <span className="chap-tag" data-reveal="">Klimaks: Fakta dicek</span>
            <div className="ys" style={{ fontSize: "clamp(120px,20vw,260px)", lineHeight: 1, margin: "18px 0 24px", fontVariantNumeric: "lining-nums" }}>
              <span data-count="36">0</span><span className="fn">1 2 3</span>
            </div>
            <p data-reveal="" style={{ fontSize: 16, maxWidth: 440 }}>klaim penting di Vol. 01 kami cek ke sumbernya, satu per satu. 7 di antaranya ternyata keliru di versi yang sering beredar, dan sudah kami betulkan. Contohnya ada di catatan kaki.</p>
          </div>
          <ol className="footnotes" style={{ flex: "1 1 360px", margin: 0, paddingLeft: 22 }}>
            {[
              "Garasi tempat Apple dimulai ada di Los Altos, California.",
              "Steve Jobs dan Steve Wozniak dikenalkan oleh teman mereka, Bill Fernandez, pada 1971.",
              "Saat Jobs kembali ke Apple, lini produknya dipangkas sekitar 70% hingga tersisa 4 produk.",
            ].map((t, i) => <li key={t} data-reveal="right" style={d(0.15 + i * 0.12)}>{t}</li>)}
          </ol>
        </div>
        <span className="folio">6</span>
      </section>

      {/* BAGIAN AKSI — interaktif */}
      <section id="aksi" className="chap" style={{ background: "var(--surface-2)" }}>
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
          <div style={{ flex: "1 1 380px" }}>
            <span className="chap-tag" data-reveal="">Bagian Aksi</span>
            <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Jangan cuma dibaca. Coba sekarang." /></div>
            <p data-reveal="" style={{ fontSize: 15, maxWidth: 460, margin: 0 }}>Begini rasanya Bagian Aksi di setiap volume likebook. Centang tiga tugas kecil ini.</p>
          </div>
          <div style={{ flex: "1 1 380px" }} data-reveal="zoom"><Tasks /></div>
        </div>
        <span className="folio">7</span>
      </section>

      {/* CATATAN KAKI — istilah untuk pemula */}
      <section id="catatan" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)" }}>
          <span className="chap-tag" data-reveal="">Catatan kaki</span>
          <div style={{ margin: "14px 0 clamp(28px, 4vw, 60px)" }}><Split className="ys h-lg" text="Istilah yang perlu kamu tahu." /></div>
          <dl style={{ margin: 0, display: "grid", gap: 0 }}>
            {FAQ.map(([k, v], i) => (
              <div key={k} data-reveal="" style={{ ...d(i * 0.06), display: "grid", gridTemplateColumns: "minmax(110px, 200px) 1fr", gap: 20, padding: "24px 0", borderTop: "1px solid var(--line)" }}>
                <dt className="ys" style={{ fontSize: 26 }}>{k}</dt>
                <dd style={{ margin: 0, fontSize: 15 }}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <span className="folio">8</span>
      </section>

      {/* PENUTUP */}
      <section id="tunggu" className="chap">
        <div className="wrap" style={{ paddingTop: "clamp(88px, 11vw, 170px)", paddingBottom: "clamp(72px, 8vw, 130px)", textAlign: "center", display: "grid", justifyItems: "center", gap: 20 }}>
          <span className="chap-tag" data-reveal="">Tamat?</span>
          <Split className="ys h-xl" text="Belum. Ini baru halaman pertamamu." />
          <div data-reveal="" style={{ ...d(0.15), display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <Link href={`/produk/${p.slug}`} className="btn btn-primary">Mulai dari Vol. 01</Link>
            <Link href="/jelajahi" className="btn">Lihat rak lengkap</Link>
          </div>
          <div data-reveal="" style={{ ...d(0.25), width: "100%", maxWidth: 620, marginTop: 28, textAlign: "left" }}>
            <p style={{ fontSize: 14, margin: "0 0 10px" }}>Mau dikabari saat volume baru terbit?</p>
            <WaitlistForm />
          </div>
        </div>
        <span className="folio">9</span>
      </section>
    </>
  );
}
