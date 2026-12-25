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
| `/kilas` | Kilas Tokoh: bacaan gratis tiga menit (data di `lib/figures.ts`) |
| `/jelajahi` | Katalog + cari + filter kategori + "Ingatkan saya" |
| `/produk/think-different-steve-jobs` | Detail produk, pilih versi, kode promo, daftar isi, FAQ |
| `/checkout` | Data pembeli → bayar (simulasi) → selesai |
| `/perpustakaan` | Buku yang dibeli, progres baca, riwayat pesanan, masuk via email |
| `/admin` | KPI, grafik 7 hari, pesanan, waitlist, produk, kupon |

## Mode demo
Data pesanan & waitlist disimpan di **browser** (localStorage), pembayaran masih **simulasi**.
Kode promo demo: `LIKEBOOK10` (diskon 10%). Harga di `lib/data.ts` masih **contoh**.

## Tahap berikutnya
1. Supabase: database pesanan/produk + login email (magic link)
2. Midtrans atau Xendit: QRIS, e-wallet, VA + webhook "lunas"
3. Resend: email link unduhan
4. Simpan PDF di storage privat + link unduh bertanda tangan

## Catatan hak cipta
Sampul Vol. 01 di repo ini versi sementara (tanpa foto). Foto Albert Watson baru boleh dipasang setelah lisensinya dibeli, dan jangan di-commit ke repo publik.
