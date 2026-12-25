/* Filter periode, kategori, dan tier, serta KPI yang dipakai beberapa halaman. */

import {
  akhirBulan,
  bulanTahun,
  daftarBulan,
  jumlahHari,
  kelompok,
  tambahBulan,
  tambahHari,
  tanggalPanjang,
} from "./format";
import type { DataOrder, Filter, Transaksi } from "./tipe";

/** Tanggal awal bulan pertama dan akhir bulan terakhir pada data. */
export const batas = (d: DataOrder): [string, string] => [
  d.rows[0].tgl.slice(0, 7) + "-01",
  akhirBulan(d.rows[d.rows.length - 1].tgl.slice(0, 7)),
];

export const filterAwal = (d: DataOrder): Filter => {
  const [dari, sampai] = batas(d);
  return { periode: "all", dari, sampai, kat: "", tier: "" };
};

export function opsiPeriode(d: DataOrder): [nilai: string, label: string][] {
  const [a, b] = batas(d);
  const bulan = daftarBulan(a, b);
  const kuartal = kelompok(bulan, (m) => m.slice(0, 4) + "-" + Math.ceil(+m.slice(5) / 3));
  return [
    ["all", tanggalPanjang(a) + " – " + tanggalPanjang(b)],
    ...[...kuartal].map(([k, v]): [string, string] => [
      v[0] + "|" + v[v.length - 1],
      `Kuartal ${k.slice(5)} ${k.slice(0, 4)}`,
    ]),
    ...bulan.map((m): [string, string] => [m + "|" + m, bulanTahun(m)]),
    ["cus", "Rentang sendiri…"],
  ];
}

export const sukses = (a: Transaksi[]) => a.filter((r) => r.status === "SUKSES");

export type Hasil = {
  /** periode terpilih */
  A: string;
  B: string;
  /** sesuai kategori dan tier, tanpa batas periode */
  dim: Transaksi[];
  /** semua status pada periode */
  semua: Transaksi[];
  /** hanya SUKSES pada periode */
  s: Transaksi[];
  /** transaksi SUKSES periode sebelumnya, atau null jika di luar data */
  lalu: Transaksi[] | null;
  labelLalu: string;
};

export function hitung(d: DataOrder, f: Filter): Hasil {
  const [a, b] = batas(d);
  let A = a;
  let B = b;
  if (f.periode === "cus") {
    A = f.dari || a;
    B = f.sampai || b;
    if (A > B) [A, B] = [B, A];
  } else if (f.periode !== "all") {
    const [x, y] = f.periode.split("|");
    A = x + "-01";
    B = akhirBulan(y);
  }

  // bulan penuh dibandingkan dengan bulan penuh, selain itu dengan jumlah hari yang sama
  const bulanPenuh = A.slice(8) === "01" && B === akhirBulan(B.slice(0, 7));
  const pb = tambahHari(A, -1);
  const pa = bulanPenuh
    ? tambahBulan(A.slice(0, 7), -daftarBulan(A, B).length) + "-01"
    : tambahHari(A, -jumlahHari(A, B));

  const dim = d.rows.filter((r) => (!f.kat || r.kat === f.kat) && (!f.tier || r.tier === f.tier));
  const potong = (x: string, y: string) => dim.filter((r) => r.tgl >= x && r.tgl <= y);
  const semua = potong(A, B);
  return {
    A,
    B,
    dim,
    semua,
    s: sukses(semua),
    lalu: pa >= a ? sukses(potong(pa, pb)) : null,
    labelLalu: bulanTahun(pa) === bulanTahun(pb) ? bulanTahun(pa) : tanggalPanjang(pa) + " – " + tanggalPanjang(pb),
  };
}

/** Pelanggan aktif dan repeat order dalam 30 hari terakhir periode (Tabel 11.3). */
export function repeatOrder(h: Hasil) {
  const a = tambahHari(h.B, -29);
  const per = kelompok(
    sukses(h.dim).filter((r) => r.pel && r.tgl >= a && r.tgl <= h.B),
    (r) => r.pel,
  );
  const ulang = [...per.values()].filter((x) => x.length > 1).length;
  return { aktif: per.size, ulang, rate: per.size ? ulang / per.size : 0 };
}

export const gagalAtauRefund = (h: Hasil) => h.semua.filter((r) => r.status === "GAGAL" || r.status === "REFUND");
