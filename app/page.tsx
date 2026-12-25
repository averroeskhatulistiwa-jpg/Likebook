import Link from "next/link";
import { comingSoon, products, rupiah } from "@/lib/data";
import { figures } from "@/lib/figures";
import Cover from "@/components/Cover";
import FigureCard from "@/components/FigureCard";
import Split from "@/components/Split";
import WaitlistForm from "@/components/WaitlistForm";
import WordPortrait from "@/components/home/WordPortrait";

const d = (s: number) => ({ ["--d" as string]: `${s}s` });
const MANIFESTO = "Tidak ada yang lahir hebat. Yang ada hanyalah cara berpikir yang dilatih setiap hari. Kabar baiknya, cara berpikir bisa dipelajari.".split(" ");

export default function Home() {
  const p = products[0];
  const from = Math.min(...p.versions.map((v) => v.price));

  return (
    <>
      {/* Pembuka */}
      <section className="hero band" data-theme="dark">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <Split as="h1" className="ys h-xl" text="Belajar dari mereka yang mengubah dunia" />
            <p className="lead" data-reveal="" style={{ ...d(0.45), margin: 0 }}>
              E-book biografi visual yang singkat. Satu tokoh, satu pola pikir, satu aksi nyata untuk hidupmu sendiri.
            </p>
            <div className="hero-actions" data-reveal="" style={d(0.6)}>
              <Link href={`/produk/${p.slug}`} className="btn btn-primary">Mulai dari Vol. 01 <span className="arr">→</span></Link>
              <Link href="/kilas" className="btn">Belajar gratis</Link>
            </div>
          </div>
          <WordPortrait />
        </div>
      </section>

      {/* Pita nama tokoh */}
      <div className="marquee band ys" data-theme="dark" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <div key={k}>{figures.map((f) => <div key={f.slug} style={{ display: "flex", alignItems: "center" }}><span>{f.name}</span><i /></div>)}</div>
          ))}
        </div>
      </div>

      {/* Pernyataan: menyala kata demi kata */}
      <section className="mani" data-progress="pin">
        <div className="mani-stick wrap">
          <p className="ys big" style={{ ["--n" as string]: MANIFESTO.length }}>
            {MANIFESTO.map((w, i) => <span key={i} style={{ ["--i" as string]: i }}>{w} </span>)}
          </p>
          <p className="lead note" style={{ margin: 0 }}>Itu yang kami rangkum di setiap e-book likebook.</p>
        </div>
      </section>

      {/* Kilas Tokoh: edukasi gratis */}
      <section className="rail band" data-theme="dark" data-progress="pin">
        <div className="rail-stick">
          <div className="wrap rail-head">
            <Split className="ys h-lg" text="Kenalan dulu, gratis" />
            <div style={{ display: "grid", gap: 14, justifyItems: "start", maxWidth: 420 }} data-reveal="">
              <p style={{ margin: 0 }}>Kilas Tokoh adalah bacaan tiga menit tentang satu tokoh dunia: kisahnya, pola pikirnya, dan tiga langkah untuk mencobanya.</p>
              <Link href="/kilas" className="link">Lihat semua kilas <span className="arr">→</span></Link>
            </div>
          </div>
          <div className="rail-track" data-lenis-prevent-touch="">
            {figures.map((f) => <FigureCard key={f.slug} f={f} />)}
          </div>
          <div className="wrap"><div className="rail-prog" /></div>
        </div>
      </section>

      {/* Isi satu volume */}
      <section className="anat" data-progress="pin" data-steps="3" data-step="0">
        <div className="anat-stick wrap">
          <div className="anat-in">
            <div className="anat-steps">
              {[
                ["Kisahnya", "Perjalanan hidup sang tokoh dalam delapan babak pendek, dari awal yang biasa sampai momen puncaknya."],
                ["Pola pikirnya", "Di setiap babak, kami menggarisbawahi cara berpikir yang membuatnya berbeda, dengan bahasa sehari-hari."],
                ["Aksimu", "Buku ditutup dengan Bagian Aksi: langkah kecil yang bisa kamu kerjakan minggu ini juga."],
              ].map(([t, b]) => (
                <div key={t} className="anat-step"><h3 className="ys">{t}</h3><div><p>{b}</p></div></div>
              ))}
            </div>
            <div className="leafs" aria-hidden="true">
              <div className="leafp">
                <div className="pg"><span>Kisah</span><span>{p.figure}</span></div>
                <ol>
                  {[["1971", "Dikenalkan kepada Steve Wozniak"], ["1976", "Memulai Apple di Los Altos"], ["1985", "Keluar dari Apple"], ["1997", "Kembali, lalu memangkas produk"], ["2007", "Memperkenalkan iPhone"]].map(([y, t]) => <li key={y}><b>{y}</b><span>{t}</span></li>)}
                </ol>
              </div>
              <div className="leafp">
                <div className="pg"><span>Pola pikir</span><span>{p.figure}</span></div>
                <p className="ys" style={{ margin: 0, fontSize: "clamp(19px, 2.5vw, 38px)", lineHeight: 1.25 }}>Fokus bukan soal bekerja lebih keras. Fokus adalah <mark>memilih apa yang tidak dikerjakan.</mark></p>
                <p className="hide-s" style={{ margin: 0, fontSize: 13 }}>Saat kembali ke Apple, Jobs memangkas sekitar 70% lini produk hingga tersisa empat.</p>
              </div>
              <div className="leafp">
                <div className="pg"><span>Bagian Aksi</span><span>Minggu ini</span></div>
                <div>
                  {["Tulis semua hal yang sedang kamu kerjakan.", "Lingkari dua yang paling penting.", "Tunda satu hal lain, tanpa rasa bersalah."].map((t, i) => (
                    <div key={t} className="tick" style={{ ["--i" as string]: i }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="11" /><path d="m7 12.500 3.500 3.500L17 9" /></svg>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Volume pertama */}
      <section className="band" style={{ background: "var(--surface-2)" }} data-tilt-area="">
        <div className="wrap pad feat">
          <div data-reveal="" style={{ display: "grid" }}><Cover product={p} /></div>
          <div style={{ display: "grid", gap: 28, justifyItems: "start" }}>
            <p style={{ margin: 0 }} data-reveal="">Volume pertama</p>
            <Split className="ys h-lg" text={`${p.title}`} />
            <p className="lead" style={{ margin: 0 }} data-reveal="">{p.subtitle}. {p.blurb}</p>
            <div className="stats" style={{ width: "100%" }} data-reveal="">
              <div className="stat"><b><span data-count={p.pages}>0</span></b>halaman visual</div>
              <div className="stat"><b><span data-count="8">0</span></b>babak kisah</div>
              <div className="stat"><b><span data-count="36">0</span></b>klaim dicek</div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }} data-reveal="">
              <Link href={`/produk/${p.slug}`} className="btn btn-primary">Lihat bukunya <span className="arr">→</span></Link>
              <span className="price-tag">mulai {rupiah(from)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Alasan: kartu bertumpuk */}
      <section className="wrap pad">
        <Split className="ys h-lg" text="Biografi yang benar-benar selesai kamu baca" />
        <div className="stack" style={{ marginTop: "clamp(36px, 5vw, 80px)" }}>
          {[
            ["36", "Faktanya sudah dicek", "Setiap klaim penting di Vol. 01 kami telusuri ke sumbernya. Tujuh di antaranya ternyata keliru di versi yang sering beredar, dan sudah kami betulkan."],
            ["76", "Visual, tidak melelahkan", "Tata letak seperti majalah, foto pilihan, dan teks pendek. Nyaman dibaca di HP, tablet, maupun laptop."],
            ["10", "Cukup sepuluh menit sehari", "Babaknya pendek, jadi mudah dicicil. Baca satu babak di perjalanan, lalu praktikkan satu langkah sebelum tidur."],
          ].map(([n, t, b], i) => (
            <article key={n} className="stack-card spot" style={{ ["--i" as string]: i }}>
              <div><h3 className="ys h-md">{t}</h3><p className="lead" style={{ margin: 0 }}>{b}</p></div>
              <div className="huge ys" aria-hidden="true">{n}</div>
            </article>
          ))}
        </div>
      </section>

      {/* Daftar volume */}
      <section id="koleksi" className="wrap" style={{ paddingBottom: "clamp(88px, 12vw, 190px)" }}>
        <div className="rail-head" style={{ marginBottom: "clamp(28px, 4vw, 60px)" }}>
          <Split className="ys h-lg" text="Satu rak, banyak cara jadi hebat" />
          <Link href="/jelajahi" className="link">Buka koleksi <span className="arr">→</span></Link>
        </div>
        <ol className="vols">
          <li className="vol" data-reveal=""><Link href={`/produk/${p.slug}`}><span>{p.volume}</span><span className="ys">{p.figure}</span><span>mulai {rupiah(from)}</span></Link></li>
          {comingSoon.map((c) => (
            <li key={c.no} className="vol" data-reveal=""><Link href="/jelajahi"><span>{c.no}</span><span className="ys">{c.field}</span><span>Segera hadir</span></Link></li>
          ))}
        </ol>
      </section>

      {/* Cara beli */}
      <section id="cara" className="wrap" style={{ paddingBottom: "clamp(88px, 12vw, 190px)" }}>
        <Split className="ys h-lg" text="Dari penasaran sampai praktik" />
        <ol className="steps" style={{ marginTop: "clamp(28px, 4vw, 60px)" }}>
          {[["Pilih tokoh", "Buka koleksi dan pilih kisah yang ingin kamu pelajari."], ["Bayar", "Pakai QRIS, dompet digital, atau transfer bank."], ["Baca", "E-book langsung muncul di Perpustakaanku."], ["Praktikkan", "Kerjakan Bagian Aksi, lalu lanjut ke tokoh berikutnya."]].map(([t, b], i) => (
            <li key={t} data-reveal="" style={d(i * 0.12)}><h3 className="ys">{t}</h3><p style={{ margin: "10px 0 0" }}>{b}</p></li>
          ))}
        </ol>
      </section>

      {/* Penutup */}
      <section className="band" data-theme="dark">
        <div className="wrap pad" style={{ display: "grid", gap: "clamp(32px, 4vw, 64px)", justifyItems: "start" }}>
          <Split className="ys h-xl" text="Semua kisah besar dimulai dari halaman pertama" />
          <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 560 }} data-reveal="">
            <p style={{ margin: 0 }}>Kami kabari saat volume baru terbit. Satu email setiap rilis.</p>
            <WaitlistForm />
          </div>
        </div>
      </section>
    </>
  );
}
