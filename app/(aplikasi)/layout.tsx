import { KepalaApp, TabBawah } from "./Rangka";
import { PemutarProvider } from "./Pemutar";
import LayarPemutar from "./LayarPemutar";
import "./aplikasi.css";

// Rangka aplikasi: pemutar tinggal di sini, jadi suara tidak putus saat pindah halaman.
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PemutarProvider>
      <div className="ap">
        <KepalaApp />
        <div className="ap-isi">{children}</div>
        <LayarPemutar />
        <TabBawah />
      </div>
    </PemutarProvider>
  );
}
