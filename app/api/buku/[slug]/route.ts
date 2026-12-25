import { cookies } from "next/headers";
import { bukaBuku, cekLisensi, cuplikan, namaCookie, punyaBuku } from "@/lib/buku-server";

// Isi buku: lengkap untuk pemilik lisensi, Prolog saja untuk yang lain.
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const headers = { "Cache-Control": "private, no-store" };
  if (!punyaBuku(slug)) return Response.json({ pesan: "Buku tidak ditemukan." }, { status: 404, headers });

  const buku = bukaBuku(slug);
  if (!buku) return Response.json({ pesan: "Isi buku belum diaktifkan di server." }, { status: 503, headers });

  const lisensi = (await cookies()).get(namaCookie(slug))?.value;
  return Response.json(cekLisensi(slug, lisensi) ? buku : cuplikan(buku), { headers });
}
