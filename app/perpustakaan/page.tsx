import type { Metadata } from "next";
import Rak from "./Rak";
import "./rak.css";

export const metadata: Metadata = {
  title: "Koleksiku | likebook",
  description: "Rak e-book kamu. Unduh sekali, baca kapan saja, juga tanpa internet.",
};

export default function Page() {
  return <Rak />;
}
