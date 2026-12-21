import type { Metadata } from "next";
import DashShell from "./DashShell";

export const metadata: Metadata = {
  title: "Dashboard penjual — likebook",
  robots: { index: false, follow: false },
};

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return <DashShell>{children}</DashShell>;
}
