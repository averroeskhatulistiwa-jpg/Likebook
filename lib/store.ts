"use client";

// Penyimpanan sementara di browser (localStorage) untuk MODE DEMO.
// Nanti diganti Supabase (database) + Midtrans/Xendit (pembayaran asli).

export type Order = {
  id: string;
  slug: string;
  title: string;
  versionId: string;
  versionName: string;
  email: string;
  name: string;
  method: string;
  subtotal: number;
  discount: number;
  total: number;
  status: "menunggu" | "lunas";
  createdAt: string;
  progress: number; // halaman terakhir dibaca
};

const ORDERS = "lb_orders";
const WAITLIST = "lb_waitlist";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("lb-store"));
}

export function getOrders(): Order[] {
  return read<Order[]>(ORDERS, []);
}

export function saveOrder(order: Order) {
  write(ORDERS, [order, ...getOrders().filter((o) => o.id !== order.id)]);
}

export function updateOrder(id: string, patch: Partial<Order>) {
  write(
    ORDERS,
    getOrders().map((o) => (o.id === id ? { ...o, ...patch } : o)),
  );
}

export function getWaitlist(): string[] {
  return read<string[]>(WAITLIST, []);
}

export function addWaitlist(email: string) {
  const list = getWaitlist();
  if (!list.includes(email)) write(WAITLIST, [...list, email]);
}

export function resetDemo() {
  window.localStorage.removeItem(ORDERS);
  window.localStorage.removeItem(WAITLIST);
  window.dispatchEvent(new Event("lb-store"));
}

export function newOrderId() {
  return "LB-" + Date.now().toString(36).toUpperCase().slice(-6);
}

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}
