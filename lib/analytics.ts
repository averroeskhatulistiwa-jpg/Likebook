import type { LbEvent, Order } from "./store";

export const DAY = 864e5;
export type Range = 7 | 30 | 90 | 365;

export function dayKey(d: Date | string) {
  const x = typeof d === "string" ? new Date(d) : d;
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}

export function inRange(iso: string, days: number, offset = 0) {
  const t = new Date(iso).getTime();
  const end = Date.now() - offset * days * DAY;
  return t > end - days * DAY && t <= end;
}

export const paid = (o: Order[]) => o.filter((x) => x.status === "lunas");
export const sum = (o: Order[]) => o.reduce((s, x) => s + x.total, 0);

/** Deret harian untuk grafik: nilai per hari selama `days` hari terakhir. */
export function series(orders: Order[], days: number, value: (o: Order[]) => number = sum) {
  const map = new Map<string, Order[]>();
  for (const o of orders) {
    const k = dayKey(o.createdAt);
    map.set(k, [...(map.get(k) ?? []), o]);
  }
  return [...Array(days)].map((_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * DAY);
    const k = dayKey(d);
    return { key: k, label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }), value: value(map.get(k) ?? []) };
  });
}

export function countEvents(ev: LbEvent[], t: LbEvent["t"], days: number) {
  return ev.filter((e) => e.t === t && inRange(e.at, days)).length;
}

/** Perubahan dibanding periode sebelumnya, dalam persen (null kalau tidak bisa dihitung). */
export function delta(now: number, before: number) {
  if (!before) return now ? null : 0;
  return Math.round(((now - before) / before) * 100);
}

export function groupBy<T>(list: T[], key: (x: T) => string) {
  const m = new Map<string, T[]>();
  for (const x of list) m.set(key(x), [...(m.get(key(x)) ?? []), x]);
  return m;
}

export function toCSV(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
