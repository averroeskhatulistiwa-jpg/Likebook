"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getProduct, paymentMethods, products, rupiah } from "@/lib/data";
import { findCoupon } from "@/lib/coupons";
import { currentSource, isEmail, newOrderId, saveOrder, track, updateOrder, type Order } from "@/lib/store";

export default function Checkout() {
  const params = useSearchParams();
  const product = getProduct(params.get("p") ?? "") ?? products[0];
  const version = product.versions.find((v) => v.id === params.get("v")) ?? product.versions[0];
  const code = (params.get("kode") ?? "").toUpperCase();
  const [pct, setPct] = useState(0);
  useEffect(() => setPct(findCoupon(code)), [code]);
  const discount = Math.round((version.price * pct) / 100);
  const total = version.price - discount;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [method, setMethod] = useState(paymentMethods[0].id);
  const [agree, setAgree] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [paying, setPaying] = useState(false);

  const methodName = paymentMethods.find((m) => m.id === method)!.name;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!isEmail(email)) err.email = "Email belum valid. E-book dikirim ke email ini.";
    if (name.trim().length < 2) err.name = "Tulis nama kamu (minimal 2 huruf).";
    if (!agree) err.agree = "Centang persetujuan dulu ya.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const o: Order = {
      id: newOrderId(), slug: product.slug, title: `${product.title} (Vol. ${product.volume})`,
      versionId: version.id, versionName: version.name, email: email.trim().toLowerCase(), name: name.trim(),
      method: methodName, subtotal: version.price, discount, total, status: "menunggu",
      createdAt: new Date().toISOString(), progress: 0,
      coupon: pct ? code : undefined, source: sessionStorage.getItem("lb_src") ?? currentSource(),
    };
    saveOrder(o);
    track("checkout", product.slug, o.source);
    setOrder(o);
    setStep(2);
  }

  function simulatePaid() {
    if (!order) return;
    setPaying(true);
    setTimeout(() => {
      updateOrder(order.id, { status: "lunas" });
      track("paid", order.slug, order.source);
      setOrder({ ...order, status: "lunas" });
      setPaying(false);
      setStep(3);
    }, 900);
  }

  // Tiap langkah dimulai dari atas halaman, bukan dari posisi scroll langkah sebelumnya.
  useEffect(() => {
    if (step > 1) window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  const stepLabels = ["Data & bayar", "Selesaikan pembayaran", "Selesai"];

  return (
    <div className="wrap" style={{ paddingTop: "calc(var(--nav-h) + 40px)", paddingBottom: 120, display: "grid", gap: 40 }}>
      <ol className="stepper" aria-label="Langkah pembayaran">
        {stepLabels.map((l, i) => (
          <li key={l} className={step >= i + 1 ? "on" : ""} aria-current={step === i + 1 ? "step" : undefined}>{l}</li>
        ))}
      </ol>

      <div className="checkout">
        <div key={step} className="tabpanel" style={{ paddingTop: 0 }}>
          {step === 1 && (
            <form onSubmit={submit} noValidate style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <h1 className="ys h-lg">Data pembeli</h1>
              <label className="field">
                Email (tautan e-book dikirim ke sini)
                <input className="input" type="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
                {errors.email && <span className="err">{errors.email}</span>}
              </label>
              <label className="field">
                Nama lengkap
                <input className="input" placeholder="Nama kamu" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
                {errors.name && <span className="err">{errors.name}</span>}
              </label>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={{ fontSize: 13, marginBottom: 8 }}>Metode pembayaran</legend>
                <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 210px), 1fr))", gap: 10 }}>
                  {paymentMethods.map((m) => {
                    const on = m.id === method;
                    return (
                      <button key={m.id} type="button" aria-pressed={on} onClick={() => setMethod(m.id)}
                        className="opt" style={{ minHeight: 72 }}>
                        <span>
                        <span style={{ fontWeight: 500 }}>{m.name}</span><br /><span style={{ fontSize: 12 }}>{m.sub}</span></span>
                        <span className="dot" />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label style={{ display: "flex", gap: 10, fontSize: 13, alignItems: "flex-start" }}>
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ margin: "3px 0 0", flex: "none" }} />
                Saya setuju dengan Syarat &amp; Ketentuan dan memahami produk digital tidak dapat dikembalikan setelah diunduh.
              </label>
              {errors.agree && <span className="err">{errors.agree}</span>}
              <button className="btn btn-primary btn-block" type="submit">Bayar {rupiah(total)} dengan {methodName}</button>
            </form>
          )}

          {step === 2 && order && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
              <h1 className="ys h-lg">Selesaikan pembayaran</h1>
              <p style={{ margin: 0 }}>Pesanan <b style={{ fontWeight: 500 }}>{order.id}</b>, {methodName}, total <b style={{ fontWeight: 500 }}>{rupiah(order.total)}</b></p>
              <div className="card" style={{ padding: 24, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                <div aria-hidden="true" className="qr" />
                <div style={{ maxWidth: 280, fontSize: 14 }}>
                  {method === "va" ? "Nomor Virtual Account akan muncul di sini." : "Kode QR / tautan pembayaran akan muncul di sini."}
                  <br /><b style={{ fontWeight: 500 }}>Mode demo:</b> belum terhubung ke Midtrans/Xendit, jadi tekan tombol di bawah untuk mensimulasikan bayar.
                </div>
              </div>
              <button type="button" className="btn btn-primary" onClick={simulatePaid} disabled={paying}>
                {paying ? "Memeriksa pembayaran…" : "Simulasikan pembayaran berhasil"}
              </button>
              <button type="button" className="btn" onClick={() => setStep(1)}>← Ubah data</button>
            </div>
          )}

          {step === 3 && order && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
              <span className="chip chip-fill">Pembayaran berhasil</span>
              <h1 className="ys h-lg">Terima kasih, {order.name}!</h1>
              <p style={{ margin: 0 }}>Tautan unduhan dikirim ke <b style={{ fontWeight: 500 }}>{order.email}</b> (di mode demo email belum benar-benar terkirim). E-book juga sudah ada di Perpustakaanku.</p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link href="/perpustakaan" className="btn btn-primary">Buka Perpustakaanku</Link>
                <Link href="/jelajahi" className="btn">Jelajahi tokoh lain</Link>
              </div>
            </div>
          )}
        </div>

        <aside className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="lbl">Ringkasan pesanan</div>
          <div style={{ display: "flex", gap: 12 }}>
            <img src={product.cover} alt="" style={{ width: 72, height: 90, objectFit: "cover", objectPosition: "top", border: "1px solid var(--line)", background: "#fff" }} />
            <div>
              <div className="ys" style={{ fontSize: 18, lineHeight: 1.2 }}>{product.title}: {product.figure}</div>
              <div style={{ fontSize: 12 }}>Vol. {product.volume}, {version.name}</div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, fontSize: 13, display: "grid", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Harga</span><span>{rupiah(version.price)}</span></div>
            {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Diskon ({code})</span><span>−{rupiah(discount)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 500, fontSize: 16, borderTop: "1px solid var(--line)", paddingTop: 8 }}><span>Total</span><span>{rupiah(total)}</span></div>
          </div>
          <div style={{ fontSize: 12 }}>Sudah termasuk biaya layanan. Struk dikirim ke email.</div>
        </aside>
      </div>
    </div>
  );
}
