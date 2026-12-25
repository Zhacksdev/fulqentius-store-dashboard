import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { Kerangka } from "@/components/kerangka";
import { Penyedia } from "@/components/penyedia";
import { dataAwal } from "@/lib/data-awal";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Dashboard Kinerja Fulqentius Store",
  description: "Dashboard penjualan produk digital Fulqentius Store.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={inter.variable}>
      <body>
        <Penyedia dariServer={await dataAwal()}>
          <Kerangka>{children}</Kerangka>
        </Penyedia>
      </body>
    </html>
  );
}
