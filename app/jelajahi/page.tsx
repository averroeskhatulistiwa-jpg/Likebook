import { Suspense } from "react";
import Catalog from "./Catalog";

export const metadata = { title: "Jelajahi tokoh — likebook" };

export default function Page() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}
