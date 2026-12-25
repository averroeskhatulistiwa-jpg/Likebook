"use client";

import { useState } from "react";
import type { Range } from "@/lib/analytics";

export function Head({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="dash-head">
      <div>
        <h1 className="ys" style={{ fontSize: "clamp(32px, 3.6vw, 56px)", lineHeight: 1.05, letterSpacing: "-.015em" }}>{title}</h1>
        {sub && <p className="muted" style={{ margin: "10px 0 0", fontSize: 14 }}>{sub}</p>}
      </div>
      {children && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>{children}</div>}
    </div>
  );
}

export function Kpi({ label, value, sub, delta, tone }: { label: string; value: string; sub?: string; delta?: number | null; tone?: string }) {
  return (
    <div className={`card kpi ${tone ?? ""}`}>
      <div className="lbl">{label}</div>
      <div className="ys kpi-val">{value}</div>
      <div style={{ fontSize: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {delta !== undefined && (
          <span className="kpi-delta">
            {delta === null ? "baru" : `${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)}%`}
          </span>
        )}
        {sub && <span>{sub}</span>}
      </div>
    </div>
  );
}

export function RangePicker({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const opts: [Range, string][] = [[7, "7 hari"], [30, "30 hari"], [90, "90 hari"], [365, "1 tahun"]];
  return (
    <div className="seg" role="group" aria-label="Pilih periode">
      {opts.map(([r, l]) => (
        <button key={r} type="button" aria-pressed={value === r} onClick={() => onChange(r)}>{l}</button>
      ))}
    </div>
  );
}

type Point = { label: string; value: number };

/** Grafik batang 1 seri + tooltip saat disentuh/hover. */
export function BarChart({ data, format, height = 200, label }: { data: Point[]; format: (n: number) => string; height?: number; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = 1000;
  const H = height;
  const pad = 22;
  const bw = W / data.length;
  const gap = data.length > 60 ? 1 : 2;
  const ticks = [0, Math.floor(data.length / 2), data.length - 1];
  const h = hover !== null ? data[hover] : null;

  return (
    <figure className="chart" style={{ margin: 0 }}>
      <div style={{ position: "relative" }} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H + pad}`} preserveAspectRatio="none" style={{ width: "100%", height: H + pad, display: "block" }} role="img" aria-label={label}>
          <line x1={0} x2={W} y1={H * 0.5} y2={H * 0.5} className="grid" />
          <line x1={0} x2={W} y1={H} y2={H} className="axis" />
          {data.map((d, i) => {
            const bh = d.value ? Math.max(3, (d.value / max) * (H - 8)) : 0;
            return (
              <g key={i}>
                <rect x={i * bw + gap / 2} y={H - bh} width={Math.max(1, bw - gap)} height={bh} rx={Math.min(3, bw / 3)}
                  style={{ animationDelay: `${(i / data.length) * 0.5}s` }}
                  className={`bar ${hover === i ? "on" : ""} ${hover !== null && hover !== i ? "dim" : ""}`} />
                <rect x={i * bw} y={0} width={bw} height={H} fill="transparent"
                  onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
              </g>
            );
          })}
        </svg>
        <div className="chart-x">
          {ticks.map((t) => <span key={t} style={{ left: `${((t + 0.5) / data.length) * 100}%` }}>{data[t]?.label}</span>)}
        </div>
        <div className="chart-max">{format(max)}</div>
        {h && hover !== null && (
          <div className="tip" style={{ left: `${Math.min(85, Math.max(15, ((hover + 0.5) / data.length) * 100))}%` }}>
            <b>{format(h.value)}</b>
            <span>{h.label}</span>
          </div>
        )}
      </div>
      <details className="table-view">
        <summary>Lihat sebagai tabel</summary>
        <table className="table">
          <tbody>{data.filter((d) => d.value).map((d) => <tr key={d.label}><td>{d.label}</td><td>{format(d.value)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

/** Daftar batang horizontal untuk perbandingan antar kategori (1 warna). */
export function HBars({ rows, format }: { rows: { label: string; value: number; note?: string }[]; format: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <Empty text="Belum ada data." />;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {rows.map((r) => (
        <div key={r.label} className="hbar" title={`${r.label}: ${format(r.value)}`}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13 }}>
            <span>{r.label}</span>
            <span><b style={{ fontWeight: 500 }}>{format(r.value)}</b>{r.note ? `, ${r.note}` : ""}</span>
          </div>
          <div className="hbar-track"><div className="hbar-fill" style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Panel({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="card panel">
      <div className="panel-head">
        <h2 className="ys" style={{ fontSize: 23 }}>{title}</h2>
        {action}
      </div>
      <div style={{ padding: 22 }}>{children}</div>
    </section>
  );
}

export function Empty({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <p style={{ margin: 0 }}>{text}</p>
      {children}
    </div>
  );
}

export function Badge({ children, tone = "" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
