"use client";

import { coupons as builtin } from "./data";
import { getCustomCoupons } from "./store";

/** Cari kupon aktif: kupon buatan di dashboard menang atas kupon bawaan. */
export function findCoupon(code: string): number {
  const c = code.trim().toUpperCase();
  if (!c) return 0;
  const custom = getCustomCoupons().find((x) => x.code === c);
  if (custom) return custom.active ? custom.pct : 0;
  return builtin[c] ?? 0;
}
