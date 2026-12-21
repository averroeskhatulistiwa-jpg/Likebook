"use client";

import { useEffect, useState } from "react";
import {
  getCustomCoupons, getEmails, getEvents, getOrders, getSettings, getSubscribers, getWaitlist,
  defaultSettings, type Coupon, type EmailDraft, type LbEvent, type Order, type Settings, type Subscriber,
} from "./store";

type Data = {
  orders: Order[]; waitlist: string[]; subscribers: Subscriber[]; events: LbEvent[];
  coupons: Coupon[]; emails: EmailDraft[]; settings: Settings; ready: boolean;
};

const empty: Data = { orders: [], waitlist: [], subscribers: [], events: [], coupons: [], emails: [], settings: defaultSettings, ready: false };

// Membaca data demo dari browser dan ikut berubah saat ada perubahan.
export function useStoreData(): Data {
  const [data, setData] = useState<Data>(empty);

  useEffect(() => {
    const load = () =>
      setData({
        orders: getOrders(), waitlist: getWaitlist(), subscribers: getSubscribers(), events: getEvents(),
        coupons: getCustomCoupons(), emails: getEmails(), settings: getSettings(), ready: true,
      });
    load();
    window.addEventListener("lb-store", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("lb-store", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return data;
}
