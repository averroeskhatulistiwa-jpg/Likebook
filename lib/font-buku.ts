import { Libre_Baskerville } from "next/font/google";

// Font khusus e-book. Judul: Libre Baskerville. Teks: Times New Roman (lihat app/baca/buku.css).
export const baskerville = Libre_Baskerville({
  weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-judul-buku",
});
