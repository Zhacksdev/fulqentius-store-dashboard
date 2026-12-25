import type { ReactNode } from "react";

const GAMBAR = {
  ringkasan: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  produk: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />,
  pelanggan: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5a3.4 3.4 0 010 6.4M18 15c2 .7 3 2.5 3 5" />
    </>
  ),
  operasional: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  kualitas: <path d="M12 3l8 3v6c0 4.5-3.3 7.7-8 9-4.7-1.3-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" />,
  omzet: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  laba: <path d="M4 17l6-6 4 4 6-8M15 7h5v5" />,
  trx: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
} satisfies Record<string, ReactNode>;

export type NamaIkon = keyof typeof GAMBAR;

export const Ikon = ({ nama }: { nama: NamaIkon }) => (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
    {GAMBAR[nama]}
  </svg>
);
