# Dashboard Kinerja Fulqentius Store

Dashboard penjualan dengan Next.js (App Router) dan TypeScript.

## Menjalankan

Perlu Node.js 20.9 atau lebih baru.

```
npm install
npm run dev
```

Buka http://localhost:3000. Untuk versi produksi, jalankan `npm run build` lalu `npm start`.

## Susunan

| Folder | Isi |
|---|---|
| `app/` | Lima halaman: `/`, `/produk`, `/pelanggan`, `/operasional`, `/kualitas` |
| `components/` | Menu, filter, kartu, tabel, grafik, treemap |
| `lib/` | Data simulasi, pembaca Excel/CSV, filter, dan perhitungan KPI |
| `data/` | Hasil normalisasi riwayat order. Hanya CSV v2 yang ikut ke Git dan tampil di web; Excel-nya tidak ikut karena memuat nomor pelanggan |
| `versi-html/` | Versi HTML sebelumnya |

## Data

Angka awal berasal dari `data/riwayat-order-dashboard-v2.csv`. Jika berkas itu tidak ada, dashboard
memakai data simulasi. Pada versi produksi, CSV dibaca saat `npm run build`, jadi build ulang setelah
CSV berubah.

Untuk melihat data lain, klik **Muat Excel/CSV asli**. Berkas yang dipilih dibaca di peramban dan
tidak dikirim ke server.
