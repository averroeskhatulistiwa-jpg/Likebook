import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/data";
import { baskerville } from "@/lib/font-buku";
import Pembaca from "./Pembaca";
import "../buku.css";
import "./pembaca.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return { title: p ? `Baca ${p.title} | likebook` : "likebook" };
}

export default async function Page({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  return (
    <div className={`bk ${baskerville.variable}`}>
      <Pembaca slug={p.slug} judul={p.title} sampul={p.cover} />
    </div>
  );
}
