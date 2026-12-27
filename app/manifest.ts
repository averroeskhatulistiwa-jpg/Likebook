import type { MetadataRoute } from "next";

// Supaya likebook bisa dipasang di layar utama HP dan dibuka seperti aplikasi, juga saat offline.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "likebook",
    short_name: "likebook",
    description: "Baca dan dengar kisah tokoh dunia.",
    lang: "id",
    start_url: "/app",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/ikon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/ikon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/ikon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
