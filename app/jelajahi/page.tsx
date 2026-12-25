import Catalog from "./Catalog";

export const metadata = { title: "Koleksi e-book biografi | likebook" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const initialQ = typeof q === "string" ? q : "";
  // key: pencarian baru dari menu harus mengisi ulang kotak cari
  return <Catalog key={initialQ} initialQ={initialQ} />;
}
