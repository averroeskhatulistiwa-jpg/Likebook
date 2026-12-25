import Link from "next/link";
import { ViewTransition } from "react";
import { portrait, type Figure } from "@/lib/figures";

export default function FigureCard({ f }: { f: Figure }) {
  return (
    <Link href={`/kilas/${f.slug}`} className="fig" draggable={false}>
      <ViewTransition name={`potret-${f.slug}`} share="morph" default="none">
        <img src={portrait(f.slug)} alt={`Potret ${f.name}`} loading="lazy" draggable={false} />
      </ViewTransition>
      <div className="fig-body">
        <div className="fig-meta"><span>{f.field}</span><span>{f.years}</span></div>
        <div className="ys">{f.name}</div>
        <div className="fig-more"><div><p>{f.hook}</p></div></div>
      </div>
    </Link>
  );
}
