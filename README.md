# likebook-web

Website toko e-book **likebook** (seri "Belajar dari Mereka"). Desain: monokrom (tinta #0a0a0a, kertas #f5f4f1, bisa ganti tema), judul Young Serif, teks Roboto Mono.

## Jalankan di komputer
```bash
npm install
npm run dev   # buka http://localhost:3000
```

## Halaman
| URL | Isi |
|---|---|
| `/` | Beranda: potret dari huruf, Kilas Tokoh, isi buku, Vol. 01, daftar volume, waitlist |
| `/app` | Aplikasi baca dan dengar: beranda, `/app/cari`, halaman tiap karya, `/app/kredit` (data di `lib/karya.ts`) |
| `/kilas/[tokoh]` | Kilas Tokoh: bacaan gratis satu menit (data di `lib/figures.ts`) |
| `/jelajahi` | Katalog + cari + filter kategori + "Ingatkan saya" |
| `/produk/think-different-steve-jobs` | Detail produk, pilih versi, kode promo, daftar isi, FAQ |
| `/checkout` | Data pembeli → bayar (simulasi) → selesai |
| `/perpustakaan` | Rak buku yang dibeli, unduhan offline, riwayat pesanan, masuk via email |
| `/baca/think-different-steve-jobs` | Layar baca: Baca/Dengar, Peta Titik, Jurnal Aksi, Mode Fokus (Prolog gratis) |
| `/admin` | KPI, grafik 7 hari, pesanan, waitlist, produk, kupon |

## Mode demo
Data pesanan & waitlist disimpan di **browser** (localStorage), pembayaran masih **simulasi**.
Kode promo demo: `LIKEBOOK10` (diskon 10%). Harga di `lib/data.ts` masih **contoh**.

## Isi e-book & baca offline
Repo ini publik, jadi naskah disimpan **terkunci** (AES-256-GCM) di `content/buku/`. Yang bisa membukanya hanya server.

| Variabel server | Gunanya |
|---|---|
| `BOOK_KEY` | Kunci naskah, 64 huruf hex. Tanpa ini isi buku tidak tampil |
| `BOOK_ACCESS_CODES` | Kode akses pembaca, pisahkan dengan koma |

Memperbarui naskah (simpan file aslinya di luar repo):
```bash
BOOK_KEY=... node scripts/bangun-buku.mjs /lokasi/naskah.md
```
Skrip berhenti kalau ada halaman yang hilang, dobel, atau tertukar.

- Tanpa lisensi, API hanya mengirim Prolog. Lisensi = cookie bertanda tangan dari `/api/lisensi`. Saat pembayaran asli aktif, panggil `buatLisensi()` setelah status lunas dikonfirmasi server.
- Tombol Unduh menyimpan teks, foto, dan halaman baca di perangkat (`lib/baca.ts` + `public/sw.js`). Service worker baru dipasang saat pembaca menekan Unduh. Uji dengan `npm run build && npm start`, bukan `npm run dev`.
- Titik, catatan, dan posisi baca tersimpan di perangkat pembaca, belum tersinkron antarperangkat.
- Teks memakai Times New Roman yang sudah ada di perangkat. Cadangannya Tinos (font bebas, ukuran huruf sama), karena berkas Times New Roman tidak boleh disebar tanpa lisensi.

## Tahap berikutnya
1. Supabase: database pesanan/produk + login email (magic link)
2. Midtrans atau Xendit: QRIS, e-wallet, VA + webhook "lunas"
3. Resend: email link unduhan
4. Simpan PDF di storage privat + link unduh bertanda tangan

## Catatan hak cipta
Sampul Vol. 01 di repo ini versi sementara (tanpa foto). Foto Albert Watson baru boleh dipasang setelah lisensinya dibeli, dan jangan di-commit ke repo publik.
