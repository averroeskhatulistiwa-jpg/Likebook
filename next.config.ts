import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Daftar Kilas pindah ke aplikasi. Artikelnya (/kilas/nama-tokoh) tetap di alamat lama.
  redirects: async () => [{ source: "/kilas", destination: "/app", permanent: false }],
};

export default nextConfig;
