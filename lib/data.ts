// Semua data toko ada di sini. Ganti angka harga & teks di file ini saja.

export type Version = {
  id: string;
  name: string;
  desc: string;
  price: number; // Rupiah
};

export type Product = {
  slug: string;
  volume: string;
  title: string;
  subtitle: string;
  figure: string;
  category: string;
  pages: number;
  format: string;
  cover: string;
  blurb: string;
  description: string[];
  versions: Version[];
  toc: { name: string; pages: string; highlight?: "klimaks" | "aksi" }[];
  faq: { q: string; a: string }[];
};

// HARGA CONTOH: harga final belum ditetapkan. Ubah angka di bawah.
export const products: Product[] = [
  {
    slug: "think-different-steve-jobs",
    volume: "01",
    title: "Think Different",
    subtitle: "Rahasia Pola Pikir Sang Revolusioner, Steve Jobs",
    figure: "Steve Jobs",
    category: "Teknologi",
    pages: 76,
    format: "PDF",
    cover: "/cover-vol01.jpg",
    blurb:
      "Prolog, delapan babak kisah hidup, dan Bagian Aksi untuk dipraktikkan. Visual, mudah dicerna, dan faktanya sudah dicek.",
    description: [
      "Mengapa satu orang bisa mengubah enam industri? E-book visual ini membedah pola pikir Steve Jobs lewat delapan babak kisah hidupnya.",
      "Dari garasi di Los Altos sampai panggung iPhone 2007, setiap babak ditutup dengan pelajaran yang bisa langsung kamu pakai.",
      "Di akhir buku ada Bagian Aksi: langkah kecil untuk mempraktikkan pola pikir itu minggu ini juga.",
    ],
    versions: [
      { id: "pdf", name: "E-book PDF", desc: "76 halaman visual", price: 49000 },
      { id: "pdf-aksi", name: "PDF + Lembar Aksi", desc: "Bonus template praktik", price: 69000 },
    ],
    toc: [
      { name: "Prolog", pages: "1–5" },
      { name: "Babak 1", pages: "6–13" },
      { name: "Babak 2", pages: "14–23" },
      { name: "Babak 3", pages: "24–30" },
      { name: "Babak 4", pages: "31–36" },
      { name: "Babak 5", pages: "37–43" },
      { name: "Babak 6", pages: "44–51" },
      { name: "Babak 7: Klimaks", pages: "52–62", highlight: "klimaks" },
      { name: "Babak 8", pages: "63–69" },
      { name: "Bagian Aksi", pages: "70–76", highlight: "aksi" },
    ],
    faq: [
      { q: "Formatnya apa?", a: "PDF, bisa dibaca di HP, tablet, dan laptop." },
      { q: "Kapan e-book dikirim?", a: "Langsung setelah pembayaran berhasil. Tautannya dikirim ke email kamu dan muncul di Perpustakaanku." },
      { q: "Bagaimana kalau tautannya hilang?", a: "Masuk dengan email yang sama, semua pembelian tersimpan di Perpustakaanku." },
      { q: "Apakah uang bisa kembali?", a: "Produk digital tidak bisa dikembalikan setelah diunduh. Hubungi kami kalau ada kendala file." },
    ],
  },
];

export const comingSoon = [
  { no: "02", field: "Bisnis", color: "#0a0a0a" },
  { no: "03", field: "Sains", color: "#e8e6e1" },
  { no: "04", field: "Seni & Desain", color: "#5c5a55" },
  { no: "05", field: "Kepemimpinan", color: "#cfccc4" },
  { no: "06", field: "Teknologi", color: "#201f1e" },
  { no: "07", field: "Tokoh Indonesia", color: "#a8a59e" },
];

export const categories = ["Semua", "Teknologi", "Bisnis", "Sains", "Seni & Desain", "Kepemimpinan", "Tokoh Indonesia"];

export const paymentMethods = [
  { id: "qris", name: "QRIS", sub: "Semua bank & dompet digital" },
  { id: "gopay", name: "GoPay", sub: "Dompet digital" },
  { id: "ovo", name: "OVO", sub: "Dompet digital" },
  { id: "dana", name: "DANA", sub: "Dompet digital" },
  { id: "shopeepay", name: "ShopeePay", sub: "Dompet digital" },
  { id: "va", name: "Virtual Account", sub: "BCA, BNI, Mandiri, BRI" },
];

// Kode promo demo. Nanti dipindah ke database.
export const coupons: Record<string, number> = { LIKEBOOK10: 10 };

export function rupiah(n: number) {
  return "Rp" + n.toLocaleString("id-ID");
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

// Sumber pengunjung: tambahkan ?ref=instagram di link bio supaya tercatat di Analitik.
