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
| `data/` | Hasil normalisasi riwayat order. Tidak ikut ke Git atau ke web karena Excel-nya memuat nomor pelanggan |
| `versi-html/` | Versi HTML sebelumnya |

## Data

Angka awal adalah data simulasi. Untuk data nyata, klik **Muat Excel/CSV asli** lalu pilih
`data/riwayat-order-dashboard-v2.csv`. Berkas dibaca di peramban dan tidak dikirim ke server.
