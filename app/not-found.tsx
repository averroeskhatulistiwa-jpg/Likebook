import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ padding: "96px 24px", textAlign: "center" }}>
      <h1 className="ys" style={{ fontSize: 48 }}>Halaman tidak ditemukan</h1>
      <p>Mungkin tokohnya belum terbit.</p>
      <Link href="/" className="btn btn-primary">Kembali ke beranda</Link>
    </div>
  );
}
