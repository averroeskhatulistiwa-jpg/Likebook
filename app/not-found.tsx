import Link from "next/link";
import Split from "@/components/Split";

export default function NotFound() {
  return (
    <div className="wrap page-head" style={{ minHeight: "80svh", display: "grid", alignContent: "center", justifyItems: "start", gap: 28 }}>
      <Split as="h1" className="ys h-xl" text="Halaman ini belum ditulis" />
      <p className="lead" style={{ margin: 0 }}>Mungkin tautannya salah, atau tokohnya memang belum terbit.</p>
      <Link href="/" className="btn btn-primary">Kembali ke beranda</Link>
    </div>
  );
}
