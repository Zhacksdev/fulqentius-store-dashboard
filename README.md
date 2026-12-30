# Fulqentius Store dashboard

Sales dashboard for a game top-up store. It shows revenue, margin, customers and data quality from the store's order history, and it can load another Excel or CSV file without uploading it anywhere.

**Live demo:** [fulqentius-store-dashboard.vercel.app](https://fulqentius-store-dashboard.vercel.app)

![Dashboard overview with revenue, gross profit and transaction counts per month](docs/preview.jpg)

## Pages

| Page | What it answers |
|---|---|
| Overview (`/`) | How revenue, gross profit and orders change over time, and which products sell most |
| Products (`/produk`) | How much revenue each category brings, and how much margin each product makes |
| Customers (`/pelanggan`) | How revenue splits by tier, who spends the most, and when customers signed up |
| Operations (`/operasional`) | Which categories fail or get refunded most often |
| Data quality (`/kualitas`) | Which rows break a quality rule, and why they were set aside |

## Design decisions

- **Files stay on your computer.** The browser reads the Excel or CSV file you choose. Nothing is sent to a server.
- **Bad rows are kept visible.** Duplicate invoices, missing dates or prices, and profits that do not add up move to a quarantine list with the rule they broke.
- **Phone numbers are masked** when a file is loaded.
- **The charts are plain SVG.** There is no chart library; the only extra dependency is SheetJS, for reading Excel files.

## Built with

Next.js 16 (App Router), React 19, TypeScript.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`. The starting data comes from `data/riwayat-order-dashboard-v2.csv` and is read at build time, so rebuild after changing it. Without that file the dashboard shows simulated data.
