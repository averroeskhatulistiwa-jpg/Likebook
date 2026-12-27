import type { Metadata } from "next";
import { Suspense } from "react";
import Cari from "./Cari";

export const metadata: Metadata = { title: "Cari | likebook", description: "Cari e-book dan kilas tokoh menurut nama, judul, atau bidang." };

export default function Page() {
  return <Suspense><Cari /></Suspense>;
}
