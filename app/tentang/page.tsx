import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/data";
import WaitlistForm from "@/components/WaitlistForm";
import { CircleScene, OpenBook, Person } from "@/components/Doodles";

export const metadata: Metadata = {
  title: "Tentang likebook — Belajar dari mereka yang mengubah dunia",
  description: "Kenalan dengan likebook: e-book biografi visual yang singkat, faktanya dicek, dan ditutup dengan aksi nyata.",
};

const INK = "#111111";
const topics = [
  ["pola pikir", "#FFC83D"], ["keberanian", "#FF90E8"], ["kegagalan", "#26C6B0"], ["kreativitas", "#FF6A3D"],
  ["fokus", "#FFC83D"], ["desain", "#FF90E8"], ["startup", "#26C6B0"], ["kepemimpinan", "#FF6A3D"],
  ["investasi", "#FFC83D"], ["disiplin", "#FF90E8"], ["inovasi", "#26C6B0"], ["filantropi", "#FF6A3D"],
  ["sains", "#FFC83D"], ["teknologi", "#FF90E8"], ["tokoh Indonesia", "#26C6B0"], ["kebiasaan", "#FF6A3D"],
  ["negosiasi", "#FFC83D"], ["presentasi", "#FF90E8"], ["produk", "#26C6B0"], ["mimpi besar", "#FF6A3D"],
] as const;
const shapes = ["50%", "4px", "50% 50% 4px 4px", "4px 50% 4px 50%"];

function Row({ items, rev, t }: { items: readonly (readonly [string, string])[]; rev?: boolean; t: string }) {
  const list = [...items, ...items];
  return (
    <div className="marquee">
      <div className={`marquee-track ${rev ? "rev" : ""}`} style={{ ["--t" as string]: t }}>
        {list.map(([name, c], i) => (
          <span className="topic" key={i}>
            <i style={{ background: c, borderRadius: shapes[i % 4] }} />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

const steps = [
  { t: "Baca kisahnya", x: 250, y: 20 },
  { t: "Tangkap pola pikirnya", x: 550, y: 20 },
  { t: "Praktikkan aksinya", x: 550, y: 220 },
  { t: "Bagikan ceritamu", x: 250, y: 220 },
];

const faq = [
  ["Apa itu e-book?", "Buku dalam bentuk file digital (PDF). Kamu bisa membacanya di HP, tablet, atau laptop, tanpa perlu kertas dan tanpa aplikasi khusus."],
  ["Bedanya dengan biografi biasa?", "Biografi biasa bisa ratusan halaman dan isinya cerita saja. likebook ringkas, penuh visual, dan tiap volume ditutup dengan Bagian Aksi supaya kamu langsung praktik."],
  ["Saya bukan kutu buku. Cocok?", "Justru dibuat untukmu. Teksnya pendek, bahasanya santai, dan bisa dibaca 10 menit sehari sambil jalan."],
  ["Gimana cara belinya?", "Pilih buku, bayar pakai QRIS, e-wallet, atau transfer bank, lalu link unduhan dikirim ke email dan muncul di Perpustakaanku."],
  ["Faktanya bisa dipercaya?", "Setiap klaim penting kami cek ke sumbernya. Di Vol. 01 ada 36 klaim yang dicek, dan 7 di antaranya kami koreksi dari versi yang sering beredar."],
];

export default function Tentang() {
  const p = products[0];
  return (
    <>
      {/* HERO */}
      <section className="section" style={{ position: "relative", overflow: "hidden" }}>
        <div aria-hidden="true">
          <span className="sticker bg-pink" data-speed="0.25" style={{ left: "6%", top: "18%", ["--r" as string]: "-8deg" }}>Vol. 01</span>
          <span className="sticker bg-tosca" data-speed="0.4" style={{ left: "12%", bottom: "16%", ["--r" as string]: "6deg", ["--bd" as string]: "-2s" }}>76 halaman</span>
          <span className="sticker bg-kuning" data-speed="0.3" style={{ right: "7%", top: "22%", ["--r" as string]: "7deg", ["--bd" as string]: "-4s" }}>Aha!</span>
          <span className="sticker bg-oranye" data-speed="0.5" style={{ right: "12%", bottom: "14%", ["--r" as string]: "-5deg", ["--bd" as string]: "-1s" }}>Bagian Aksi →</span>
        </div>
        <div className="wrap hero" style={{ position: "relative" }}>
          <div className="lbl" data-reveal="">Tentang likebook</div>
          <h1 className="ys" data-reveal="" style={{ ["--d" as string]: ".1s" }}>Dari kisah mereka, jadi langkahmu</h1>
          <p data-reveal="" style={{ ["--d" as string]: ".2s" }}>
            likebook adalah toko e-book biografi yang singkat, penuh gambar, dan langsung bisa dipraktikkan. Kamu tidak perlu jadi kutu buku untuk belajar dari orang hebat.
          </p>
          <div className="hero-actions" data-reveal="" style={{ ["--d" as string]: ".3s" }}>
            <Link href={`/produk/${p.slug}`} className="btn btn-primary">Lihat Vol. 01</Link>
            <a href="#apa" className="btn">Kenalan dulu ↓</a>
          </div>
        </div>
      </section>

      {/* BENTO: kenalan */}
      <section id="apa" className="section">
        <div className="wrap pad">
          <div className="bento">
            <div className="card lift b-4" data-reveal="" style={{ padding: 28, display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
              <div style={{ flex: "1 1 240px" }}>
                <h2 className="ys" style={{ fontSize: 30 }}>Apa itu likebook?</h2>
                <p style={{ fontSize: 14 }}>
                  Satu volume = satu tokoh sukses. Kami ceritakan perjalanan hidupnya dalam babak-babak pendek, lalu kami ambil pola pikirnya, dan kami ubah jadi langkah kecil yang bisa kamu coba minggu ini.
                </p>
              </div>
              <div style={{ flex: "0 1 220px", position: "relative" }}>
                <div className="card" data-speed="0.06" style={{ background: "#fff", transform: "rotate(-4deg) translate3d(0,var(--py,0),0)" }}>
                  <img src={p.cover} alt="Contoh sampul Vol. 01" className="cover" />
                </div>
                <span className="price-tag" data-reveal="pop" style={{ position: "absolute", right: -6, bottom: 18, ["--d" as string]: ".4s" }}>PDF · 76 hal.</span>
              </div>
            </div>
            <div className="card lift b-2 bg-kuning" data-reveal="" style={{ padding: 28, ["--d" as string]: ".1s" }}>
              <h3 className="ys" style={{ fontSize: 26 }}>Untuk siapa?</h3>
              <ul style={{ margin: "14px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 10, fontSize: 14 }}>
                {["Pelajar & mahasiswa", "Pekerja muda", "Calon pengusaha", "Siapa pun yang mau bertumbuh"].map((t) => (
                  <li key={t} style={{ display: "flex", gap: 10 }}><span aria-hidden="true">●</span>{t}</li>
                ))}
              </ul>
            </div>
            <div className="card lift b-2" data-reveal="" style={{ padding: 28 }}>
              <h3 className="ys" style={{ fontSize: 26 }}>Isinya apa?</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
                {[["Prolog", "bg-pink"], ["8 babak kisah", "bg-tosca"], ["Klimaks", "bg-kuning"], ["Bagian Aksi", "bg-oranye"]].map(([t, c], i) => (
                  <span key={t} className={`chip ${c}`} data-reveal="pop" style={{ borderColor: INK, ["--d" as string]: `${0.1 + i * 0.1}s` }}>{t}</span>
                ))}
              </div>
              <p style={{ fontSize: 14, marginBottom: 0 }}>Alurnya seperti film: ada awal, jatuh bangun, puncak, lalu pelajaran.</p>
            </div>
            <div className="card lift b-4" data-reveal="" style={{ padding: 28, ["--d" as string]: ".1s" }}>
              <h3 className="ys" style={{ fontSize: 26 }}>Bedanya dengan biografi biasa</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 12, marginTop: 14, fontSize: 14 }}>
                <div style={{ border: "2px dashed var(--fg)", borderRadius: 14, padding: 16 }}>
                  <div className="lbl">Biografi biasa</div>
                  <p style={{ margin: "8px 0 0" }}>Ratusan halaman teks · selesai dibaca lalu lupa · fakta jarang dicek</p>
                </div>
                <div className="bg-tosca" style={{ border: `2px solid ${INK}`, borderRadius: 14, padding: 16 }}>
                  <div className="lbl">likebook</div>
                  <p style={{ margin: "8px 0 0" }}>76 halaman visual · ditutup dengan aksi nyata · 36 klaim dicek ke sumbernya</p>
                </div>
              </div>
            </div>
            <div className="card lift b-3" data-reveal="left" style={{ padding: 20 }}>
              <span className="bubble" style={{ fontSize: 12, textTransform: "none", letterSpacing: 0 }}>Alih-alih baca biografi 600 halaman…</span>
              <CircleScene bg="#26C6B0" variant="stack" />
            </div>
            <div className="card lift b-3" data-reveal="right" style={{ padding: 20 }}>
              <CircleScene bg="#FFC83D" variant="read" />
              <span className="bubble" style={{ fontSize: 12, textTransform: "none", letterSpacing: 0 }}>…cukup 76 halaman visual, lalu langsung praktik!</span>
            </div>
          </div>
        </div>
      </section>

      {/* SIKLUS BELAJAR */}
      <section className="section">
        <div className="wrap pad" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, textAlign: "center" }}>
          <h2 className="ys" data-reveal="" style={{ fontSize: "clamp(30px,4vw,48px)", maxWidth: 680 }}>Kamu punya mimpi besar? Mulai dari satu kisah.</h2>
          <div data-reveal="zoom" style={{ width: "100%", maxWidth: 820 }}>
            <svg viewBox="0 0 800 240" role="img" aria-label="Siklus belajar likebook: baca kisahnya, tangkap pola pikirnya, praktikkan aksinya, bagikan ceritamu, lalu ulangi" style={{ width: "100%", height: "auto", overflow: "visible" }}>
              <path d="M 120 20 H 680 A 100 100 0 0 1 680 220 H 120 A 100 100 0 0 1 120 20 Z" fill="#FFC83D" stroke={INK} strokeWidth={3} />
              <path d="M 120 44 H 680 A 76 76 0 0 1 680 196 H 120 A 76 76 0 0 1 120 44 Z" fill="none" stroke={INK} strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />
              <g className="loop-dot">
                <circle r={14} fill="#FF90E8" stroke={INK} strokeWidth={3} />
              </g>
              {steps.map((s, i) => (
                <g key={s.t}>
                  <rect x={s.x - 125} y={s.y - 17} width={250} height={34} rx={17} fill="#fff" stroke={INK} strokeWidth={2.5} />
                  <text x={s.x} y={s.y + 5} textAnchor="middle" fontSize={14} fontFamily="var(--font-mono), monospace" fontWeight={500} fill={INK}>{`${i + 1}. ${s.t}`}</text>
                </g>
              ))}
              <OpenBook x={400} y={92} w={150} />
            </svg>
          </div>
          <div className="loop-list">{steps.map((s, i) => <span key={s.t}>{i + 1}. {s.t}</span>)}</div>
          <h3 className="ys" data-reveal="" style={{ fontSize: "clamp(24px,3vw,34px)", maxWidth: 620 }}>Kami ingin kamu mencoba, sebanyak mungkin, dan menemukan pola pikir yang cocok buatmu.</h3>
          <p data-reveal="" style={{ maxWidth: 520, margin: 0, fontSize: 14 }}>Tidak perlu ahli bisnis atau teknologi. Cukup rasa penasaran dan 10 menit sehari.</p>
          <Link href="/jelajahi" className="btn btn-primary" data-reveal="pop">Lihat koleksinya</Link>
        </div>
      </section>

      {/* ANGKA */}
      <section className="section invert">
        <div className="wrap pad" style={{ textAlign: "center" }}>
          <div className="ys" style={{ fontSize: "clamp(96px,18vw,220px)", lineHeight: 1 }} data-count="36">0</div>
          <p data-reveal="" style={{ maxWidth: 520, margin: "16px auto 0" }}>klaim penting di Vol. 01 kami cek ke sumbernya satu per satu. 7 di antaranya ternyata keliru di versi yang sering beredar, dan sudah kami betulkan.</p>
          <div className="stats" style={{ maxWidth: 640, margin: "40px auto 0" }}>
            <div className="stat" data-reveal="" style={{ ["--d" as string]: ".05s" }}><b data-count="76">0</b><span style={{ fontSize: 12 }}>halaman visual</span></div>
            <div className="stat" data-reveal="" style={{ ["--d" as string]: ".15s" }}><b data-count="8">0</b><span style={{ fontSize: 12 }}>babak kisah</span></div>
            <div className="stat" data-reveal="" style={{ ["--d" as string]: ".25s" }}><b data-count="7">0</b><span style={{ fontSize: 12 }}>halaman Bagian Aksi</span></div>
          </div>
        </div>
      </section>

      {/* TOPIK */}
      <section className="section" style={{ overflow: "hidden" }}>
        <div className="pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="wrap" style={{ textAlign: "center", marginBottom: 24 }}>
            <h2 className="ys" data-reveal="" style={{ fontSize: "clamp(30px,4vw,48px)" }}>Pelajaran tanpa batas</h2>
            <p data-reveal="" style={{ margin: "8px 0 0", fontSize: 14 }}>Topik yang akan kamu temui di seri Belajar dari Mereka.</p>
          </div>
          <Row items={topics.slice(0, 10)} t="46s" />
          <Row items={topics.slice(10)} rev t="52s" />
          <Row items={[...topics.slice(5, 15)]} t="40s" />
        </div>
      </section>

      {/* RISIKO KECIL */}
      <section className="section">
        <div className="wrap pad" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 280px))", gap: 14 }}>
            <div className="card" data-reveal="left" style={{ padding: "16px 18px" }}><h3 className="ys" style={{ fontSize: 22 }}>Takut mulai? Itu wajar.</h3></div>
            <div className="card lift" data-reveal="right" style={{ padding: 14, gridRow: "span 2" }}><CircleScene bg="#FF90E8" variant="spark" /><span className="bubble" style={{ fontSize: 11, textTransform: "none", letterSpacing: 0 }}>…mulai dari satu buku.</span></div>
            <div className="card lift" data-reveal="left" style={{ padding: 14, ["--d" as string]: ".1s" }}><span className="bubble" style={{ fontSize: 11, textTransform: "none", letterSpacing: 0 }}>Alih-alih menunggu siap…</span><CircleScene bg="#FFC83D" variant="doubt" /></div>
            <div className="card" data-reveal="right" style={{ padding: "16px 18px", gridColumn: 2, ["--d" as string]: ".1s" }}><h3 className="ys" style={{ fontSize: 22 }}>Langkah kecil. Itu seru!</h3></div>
          </div>
          <h2 className="ys" data-reveal="" style={{ fontSize: "clamp(28px,3.6vw,44px)", textAlign: "center", maxWidth: 640 }}>Kisah mereka sudah terbukti. Sekarang giliranmu.</h2>
          <Link href={`/produk/${p.slug}`} className="btn btn-primary" data-reveal="pop">Mulai dari Vol. 01</Link>
        </div>
      </section>

      {/* FAQ orang awam */}
      <section className="section">
        <div className="wrap pad" style={{ maxWidth: 820 }}>
          <div className="lbl" data-reveal="">Pertanyaan yang sering muncul</div>
          <h2 className="ys" data-reveal="" style={{ fontSize: "clamp(30px,4vw,44px)", margin: "10px 0 24px" }}>Masih bingung? Wajar, kita jawab.</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {faq.map(([q, a], i) => (
              <details key={q} className="card faq-item" data-reveal="" style={{ ["--d" as string]: `${i * 0.06}s` }}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ADEGAN PENUTUP */}
      <section className="section" style={{ position: "relative", overflow: "hidden", background: "#8EA9F0" }}>
        <div style={{ position: "relative", height: "clamp(380px, 46vw, 620px)" }}>
          <svg data-speed="-0.08" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ position: "absolute", inset: "-40px 0 0 0", width: "100%", height: "calc(100% + 40px)" }} aria-hidden="true">
            <g stroke={INK} strokeWidth={3} fill="none">
              <path d="M1080 140 q20 -14 40 0 t40 0 M1180 190 q20 -14 40 0 t40 0 t40 0 M200 120 q20 -14 40 0 t40 0" />
            </g>
            <path d="M0 330 Q260 230 520 300 T1040 250 T1440 280 V600 H0 Z" fill="#26C6B0" stroke={INK} strokeWidth={3} />
          </svg>
          <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} role="img" aria-label="Ilustrasi orang-orang membaca e-book likebook di taman">
            <g stroke={INK} strokeWidth={3}>
              <path d="M0 470 H1440 V560 H0 Z" fill="#FFC83D" />
              {[180, 520, 860, 1200].map((x) => <path key={x} d={`M${x} 470 L${x + 90} 560`} fill="none" />)}
              <path d="M0 560 H1440 V600 H0 Z" fill="#26C6B0" />
              {/* pohon */}
              <path d="M330 470 V330" fill="none" strokeWidth={6} />
              <circle cx={330} cy={300} r={58} fill="#FF90E8" />
              <circle cx={296} cy={330} r={34} fill="#FF90E8" />
              <circle cx={366} cy={326} r={38} fill="#FF90E8" />
            </g>
            <g data-speed="0.04">
              <OpenBook x={930} y={352} w={240} />
            </g>
            <Person x={150} y={476} head="#FF6A3D" shirt="#FF90E8" hold="phone" />
            <Person x={620} y={486} head="#FF90E8" shirt="#FFFFFF" hold="book" scale={1.15} />
            <Person x={1250} y={480} head="#FFC83D" shirt="#26C6B0" hold="phone" flip />
          </svg>
          <span className="bubble" data-reveal="pop" style={{ position: "absolute", left: "6%", top: "30%" }}>Aha!</span>
          <span className="bubble" data-reveal="pop" style={{ position: "absolute", left: "38%", top: "14%", ["--d" as string]: ".25s" }}>Coba ah!</span>
          <span className="bubble" data-reveal="pop" style={{ position: "absolute", right: "6%", top: "30%", ["--d" as string]: ".5s" }}>Berhasil!</span>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="section">
        <div className="wrap" style={{ padding: "64px 24px", display: "flex", flexWrap: "wrap", gap: 28, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ flex: "1 1 360px" }} data-reveal="">
            <h2 className="ys" style={{ fontSize: "clamp(26px,3vw,36px)" }}>Dapat kabar tiap ada tokoh baru</h2>
            <p style={{ margin: "8px 0 0", fontSize: 14 }}>Satu email per rilis. Tanpa spam.</p>
          </div>
          <WaitlistForm />
        </div>
      </section>
    </>
  );
}
