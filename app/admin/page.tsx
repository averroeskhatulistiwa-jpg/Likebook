import { redirect } from "next/navigation";

// Halaman admin lama dipindah ke /dashboard.
export default function Admin() {
  redirect("/dashboard");
}
