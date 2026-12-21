// Dipasang ulang tiap pindah halaman, jadi tiap halaman masuk dengan animasi halus.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
