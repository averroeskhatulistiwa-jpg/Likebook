import { ViewTransition } from "react";
import type { Product } from "@/lib/data";

/** Buku 3D yang sedikit menoleh mengikuti kursor (lihat data-tilt di Motion.tsx). */
export default function Cover({ product: p }: { product: Product }) {
  return (
    <div className="tilt">
      <div className="tilt-in" data-tilt="">
        <ViewTransition name={`sampul-${p.slug}`} share="morph" default="none">
          <img src={p.cover} alt={`Sampul Vol. ${p.volume}: ${p.title}, ${p.figure}`} className="cover" />
        </ViewTransition>
      </div>
    </div>
  );
}
