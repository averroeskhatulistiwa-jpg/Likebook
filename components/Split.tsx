import { createElement, Fragment } from "react";

/** Judul yang muncul kata demi kata. Teksnya tetap terbaca normal oleh pembaca layar dan Google. */
export default function Split({ as = "h2", text, className = "", delay = 0, id }: { as?: "h1" | "h2" | "h3" | "p"; text: string; className?: string; delay?: number; id?: string }) {
  return createElement(
    as,
    { className: `split ${className}`, id, style: delay ? { ["--d" as string]: `${delay}s` } : undefined },
    text.split(" ").map((w, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="w"><span style={{ ["--i" as string]: i }}>{w}</span></span>
      </Fragment>
    )),
  );
}
