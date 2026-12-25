import { Suspense } from "react";
import Checkout from "./Checkout";

export const metadata = { title: "Pembayaran | likebook" };

export default function Page() {
  return (
    <Suspense>
      <Checkout />
    </Suspense>
  );
}
