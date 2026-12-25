import type { Metadata } from "next";
import { Young_Serif, Roboto_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";

const serif = Young_Serif({ weight: "400", subsets: ["latin"], variable: "--font-serif" });
const mono = Roboto_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "likebook: belajar dari mereka yang mengubah dunia",
  description: "E-book biografi singkat yang bisa langsung kamu praktikkan.",
};

// Pasang tema tersimpan sebelum halaman tampil, supaya tidak berkedip.
// ?teks=mono atau ?teks=times: bandingkan dua font teks (uji coba, berlaku selama tab terbuka).
const themeScript = `try{var t=localStorage.getItem('lb_theme');document.documentElement.dataset.theme=t==='dark'?'dark':'cream';var f=new URLSearchParams(location.search).get('teks');if(f)sessionStorage.setItem('lb_teks',f);if(sessionStorage.getItem('lb_teks')==='mono')document.documentElement.dataset.teks='mono'}catch(e){}document.documentElement.classList.add('js')`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" translate="no" data-theme="cream" data-top="1" className={`${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Motion />
        <div className="demo-bar">Mode demo: pembayaran masih simulasi.</div>
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
