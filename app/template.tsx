import { ViewTransition } from "react";

// Dipasang ulang tiap pindah halaman: halaman lama memudar, halaman baru naik halus.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
