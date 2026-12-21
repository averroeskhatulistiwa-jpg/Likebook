"use client";

import { useEffect } from "react";
import { currentSource, track } from "@/lib/store";

// Catat 1 kunjungan halaman produk (untuk Analitik & konversi di dashboard).
export default function TrackView({ slug }: { slug: string }) {
  useEffect(() => {
    const src = currentSource();
    if (src !== "Langsung" || !sessionStorage.getItem("lb_src")) sessionStorage.setItem("lb_src", src);
    track("view", slug, sessionStorage.getItem("lb_src") ?? src);
  }, [slug]);
  return null;
}
