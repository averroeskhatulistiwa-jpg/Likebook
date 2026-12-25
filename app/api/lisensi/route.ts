import { cookies } from "next/headers";
import { buatLisensi, cekKode, namaCookie, punyaBuku, umurCookie } from "@/lib/buku-server";

// Tukar kode akses dengan lisensi baca (cookie yang tidak bisa dibaca JavaScript).
export async function POST(request: Request) {
  const badan = (await request.json().catch(() => null)) as { slug?: unknown; kode?: unknown } | null;
  const slug = typeof badan?.slug === "string" ? badan.slug : "";
  const kode = typeof badan?.kode === "string" ? badan.kode.slice(0, 100) : "";
  if (!punyaBuku(slug)) return Response.json({ pesan: "Buku tidak ditemukan." }, { status: 404 });
  if (!cekKode(kode)) return Response.json({ pesan: "Kode belum cocok. Cek lagi huruf dan angkanya." }, { status: 403 });

  const lisensi = buatLisensi(slug);
  if (!lisensi) return Response.json({ pesan: "Isi buku belum diaktifkan di server." }, { status: 503 });
  (await cookies()).set(namaCookie(slug), lisensi, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/buku", maxAge: umurCookie,
  });
  return Response.json({ ok: true });
}
