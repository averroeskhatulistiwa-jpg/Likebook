"use client";

import { useEffect, useState } from "react";
import { getOrders, getWaitlist, type Order } from "./store";

// Membaca data demo dari browser dan ikut berubah saat ada pesanan baru.
export function useStoreData() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [waitlist, setWaitlist] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      setOrders(getOrders());
      setWaitlist(getWaitlist());
      setReady(true);
    };
    load();
    window.addEventListener("lb-store", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("lb-store", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return { orders, waitlist, ready };
}
