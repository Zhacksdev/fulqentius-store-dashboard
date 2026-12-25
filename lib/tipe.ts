export const KATEGORI = {
  GAME: "Game",
  VOUCHER: "Voucher game",
  PULSA: "Pulsa reguler",
  DATA: "Paket data",
  TELP: "Telepon dan SMS",
  MASA_AKTIF: "Masa aktif",
  PLN: "Token PLN",
  EMONEY: "E-money",
  FOLLOWERS: "Followers",
  LAIN: "Belum terpetakan",
} as const;
export type Kategori = keyof typeof KATEGORI;

export const TIER = ["BRONZE", "GOLD", "RESELLER"] as const;
export type Tier = (typeof TIER)[number];
export const MARGIN: Record<Tier, number> = { BRONZE: 0.015, GOLD: 0.01, RESELLER: 0.005 };

export type Status = "PENDING" | "SUKSES" | "GAGAL" | "REFUND";

/** Satu baris order. Tanggal ditulis YYYY-MM-DD dan nominal dalam rupiah bulat. */
export type Transaksi = {
  inv: string;
  tgl: string;
  kode: string;
  item: string;
  kat: Kategori;
  /** id_pelanggan, atau nomor WA tersamar jika berkas tidak punya id */
  pel: string | null;
  wa?: string;
  daftar: string | null;
  tier: Tier | null;
  jual: number;
  modal: number;
  laba: number;
  status: Status;
};

export type BarisKarantina = Omit<Transaksi, "tgl"> & { tgl: string | null; dq: string };

export type DataOrder = {
  rows: Transaksi[];
  kar: BarisKarantina[];
  /** kolom opsional yang tersedia pada data */
  has: { pel: boolean; tier: boolean; status: boolean; daftar: boolean };
  /** jumlah baris yang terbaca, termasuk yang dikarantina */
  raw: number;
  /** false untuk data simulasi */
  asli: boolean;
  nama: string;
};

export type Filter = {
  /** "all", "cus", atau "YYYY-MM|YYYY-MM" */
  periode: string;
  dari: string;
  sampai: string;
  kat: string;
  tier: string;
};
