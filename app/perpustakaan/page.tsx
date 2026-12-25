import type { Metadata } from "next";
import { baskerville } from "@/lib/font-buku";
import Rak from "./Rak";
import "../baca/buku.css";
import "./rak.css";

export const metadata: Metadata = {
  title: "Koleksiku — likebook",
  description: "Rak e-book kamu. Unduh sekali, baca kapan saja, juga tanpa internet.",
};

export default function Page() {
  return <div className={`bk ${baskerville.variable}`}><Rak /></div>;
}
