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
  coupon?: string; // kode promo yang dipakai
  source?: string; // asal pengunjung (ref / referrer)
  demo?: boolean; // true = data contoh, bisa dihapus dari Pengaturan
};

export type LbEvent = { t: "view" | "checkout" | "paid"; slug: string; at: string; src: string; demo?: boolean };
export type Coupon = { code: string; pct: number; active: boolean; createdAt: string };
export type EmailDraft = { id: string; subject: string; body: string; audience: "semua" | "pembeli" | "waitlist"; at: string };
export type Settings = { storeName: string; feePct: number; checklist: Record<string, boolean> };
export type Subscriber = { email: string; at: string; demo?: boolean };

const ORDERS = "lb_orders";
const WAITLIST = "lb_waitlist";
const WAITLIST_AT = "lb_waitlist_at";
const EVENTS = "lb_events";
const COUPONS = "lb_coupons";
const EMAILS = "lb_emails";
const SETTINGS = "lb_settings";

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
  if (list.includes(email)) return;
  const at = read<Record<string, string>>(WAITLIST_AT, {});
  at[email] = new Date().toISOString();
  window.localStorage.setItem(WAITLIST_AT, JSON.stringify(at));
  write(WAITLIST, [...list, email]);
}

/** Pendaftar waitlist + tanggal daftar (untuk grafik pertumbuhan audiens). */
export function getSubscribers(): Subscriber[] {
  const at = read<Record<string, string>>(WAITLIST_AT, {});
  return getWaitlist().map((email) => ({ email, at: at[email] ?? new Date(0).toISOString(), demo: email.endsWith("@contoh.id") }));
}

// ---- Jejak kunjungan (untuk analitik & konversi) ----
export function getEvents(): LbEvent[] {
  return read<LbEvent[]>(EVENTS, []);
}

export function currentSource(): string {
  if (typeof window === "undefined") return "Langsung";
  const ref = new URLSearchParams(window.location.search).get("ref");
  if (ref) return ref.toLowerCase();
  try {
    const host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    if (host && host !== window.location.hostname) return host;
  } catch {}
  return "Langsung";
}

export function track(t: LbEvent["t"], slug: string, src = currentSource()) {
  const list = getEvents();
  list.push({ t, slug, at: new Date().toISOString(), src });
  write(EVENTS, list.slice(-5000));
}

// ---- Kupon buatan sendiri (digabung dengan kupon bawaan di data.ts) ----
export function getCustomCoupons(): Coupon[] {
  return read<Coupon[]>(COUPONS, []);
}
export function saveCoupons(list: Coupon[]) {
  write(COUPONS, list);
}

// ---- Draf email ----
export function getEmails(): EmailDraft[] {
  return read<EmailDraft[]>(EMAILS, []);
}
export function saveEmails(list: EmailDraft[]) {
  write(EMAILS, list);
}

// ---- Pengaturan dashboard ----
export const defaultSettings: Settings = { storeName: "likebook", feePct: 0, checklist: {} };
export function getSettings(): Settings {
  return { ...defaultSettings, ...read<Partial<Settings>>(SETTINGS, {}) };
}
export function saveSettings(s: Settings) {
  write(SETTINGS, s);
}

export function resetDemo() {
  [ORDERS, WAITLIST, WAITLIST_AT, EVENTS, COUPONS, EMAILS].forEach((k) => window.localStorage.removeItem(k));
  window.dispatchEvent(new Event("lb-store"));
}

// ---- Data contoh (supaya dashboard bisa dicoba tanpa penjualan asli) ----
const NAMES = ["Rizky", "Salsa", "Bima", "Nadia", "Fajar", "Ayu", "Dimas", "Putri", "Raka", "Intan", "Yoga", "Citra", "Arif", "Laras", "Bayu", "Dewi", "Hana", "Gilang", "Tiara", "Rafi"];
const SOURCES = ["instagram", "tiktok", "Langsung", "whatsapp", "google.com", "x.com", "lynk.id"];
const METHODS = ["QRIS", "GoPay", "OVO", "DANA", "ShopeePay", "Virtual Account"];

export function hasSample() {
  return getOrders().some((o) => o.demo);
}

export function seedSample(product: { slug: string; title: string; volume: string; versions: { id: string; name: string; price: number }[] }) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const now = Date.now();
  const orders: Order[] = [];
  const events: LbEvent[] = [];
  const subs: string[] = [];
  const subsAt: Record<string, string> = {};
  for (let d = 89; d >= 0; d--) {
    const growth = 0.4 + (90 - d) / 60; // makin ramai mendekati hari ini
    const views = Math.round((8 + rnd() * 14) * growth);
    for (let i = 0; i < views; i++) {
      const at = new Date(now - d * 864e5 - rnd() * 864e5 * 0.9).toISOString();
      const src = pick(SOURCES);
      events.push({ t: "view", slug: product.slug, at, src, demo: true });
      if (rnd() < 0.22) {
        events.push({ t: "checkout", slug: product.slug, at, src, demo: true });
        if (rnd() < 0.62) {
          events.push({ t: "paid", slug: product.slug, at, src, demo: true });
          const v = rnd() < 0.65 ? product.versions[0] : product.versions[product.versions.length - 1];
          const n = pick(NAMES);
          const email = `${n.toLowerCase()}${Math.floor(rnd() * 90 + 10)}@contoh.id`;
          const useCoupon = rnd() < 0.2;
          const discount = useCoupon ? Math.round(v.price * 0.1) : 0;
          orders.push({
            id: "CT-" + (100000 + orders.length).toString(36).toUpperCase(), slug: product.slug,
            title: `${product.title} (Vol. ${product.volume})`, versionId: v.id, versionName: v.name, email, name: n,
            method: pick(METHODS), subtotal: v.price, discount, total: v.price - discount,
            status: rnd() < 0.94 ? "lunas" : "menunggu", createdAt: at, progress: Math.floor(rnd() * 76),
            coupon: useCoupon ? "LIKEBOOK10" : undefined, source: src, demo: true,
          });
        }
      }
    }
    if (rnd() < 0.55) {
      const e = `${pick(NAMES).toLowerCase()}.${Math.floor(rnd() * 900 + 100)}@contoh.id`;
      if (!subs.includes(e)) { subs.push(e); subsAt[e] = new Date(now - d * 864e5).toISOString(); }
    }
  }
  const realOrders = getOrders().filter((o) => !o.demo);
  window.localStorage.setItem(ORDERS, JSON.stringify([...realOrders, ...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))));
  window.localStorage.setItem(EVENTS, JSON.stringify([...getEvents().filter((e) => !e.demo), ...events]));
  const wl = getWaitlist().filter((e) => !e.endsWith("@contoh.id"));
  window.localStorage.setItem(WAITLIST, JSON.stringify([...wl, ...subs]));
  window.localStorage.setItem(WAITLIST_AT, JSON.stringify({ ...read<Record<string, string>>(WAITLIST_AT, {}), ...subsAt }));
  window.dispatchEvent(new Event("lb-store"));
}

export function clearSample() {
  window.localStorage.setItem(ORDERS, JSON.stringify(getOrders().filter((o) => !o.demo)));
  window.localStorage.setItem(EVENTS, JSON.stringify(getEvents().filter((e) => !e.demo)));
  window.localStorage.setItem(WAITLIST, JSON.stringify(getWaitlist().filter((e) => !e.endsWith("@contoh.id"))));
  window.dispatchEvent(new Event("lb-store"));
}

export function newOrderId() {
  return "LB-" + Date.now().toString(36).toUpperCase().slice(-6);
}

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}
