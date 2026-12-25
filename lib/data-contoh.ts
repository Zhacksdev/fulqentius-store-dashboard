/* Data simulasi, dipakai jika CSV di folder data/ tidak ada atau dipilih lewat tombol.

   Dari laporan: 377 transaksi, omzet 16.550.142, November 161 transaksi / 7.899.659,
   laba per transaksi Oktober 22.786 dan Desember 19.300 (30 transaksi),
   total laba 251.991 - 14.000 = 237.991.
   Pembagian bulan lain dan seluruh rincian baris dibangkitkan secara simulasi.
   Pembangkit acaknya memakai benih tetap, jadi hasilnya selalu sama di server dan peramban. */

import { akhirBulan, jumlah } from "./format";
import { MARGIN, type DataOrder, type Kategori, type Status, type Tier, type Transaksi } from "./tipe";

/** kode, nama, kategori, harga, bobot bulan biasa, bobot November */
type Produk = [kode: string, nama: string, kat: Kategori, harga: number, biasa: number, november: number];

export const PRODUK: Produk[] = [
  ["ML-WDP", "Mobile Legends Weekly Diamond Pass", "GAME", 27900, 20, 46],
  ["ML-5D", "Mobile Legends 5 Diamond", "GAME", 1600, 5, 4],
  ["ML-86D", "Mobile Legends 86 Diamond", "GAME", 19900, 9, 14],
  ["ML-172D", "Mobile Legends 172 Diamond", "GAME", 39500, 6, 11],
  ["ML-257D", "Mobile Legends 257 Diamond", "GAME", 58800, 4, 12],
  ["ML-706D", "Mobile Legends 706 Diamond", "GAME", 156500, 2, 8],
  ["FF-70D", "Free Fire 70 Diamond", "GAME", 9200, 6, 4],
  ["FF-140D", "Free Fire 140 Diamond", "GAME", 18300, 4, 3],
  ["VC-GP50", "Voucher Google Play 50.000", "VOUCHER", 50600, 3, 2],
  ["TSEL-P10", "Pulsa Telkomsel 10.000", "PULSA", 10900, 7, 4],
  ["TSEL-P25", "Pulsa Telkomsel 25.000", "PULSA", 25500, 5, 3],
  ["ISAT-P20", "Pulsa Indosat 20.000", "PULSA", 20400, 4, 2],
  ["TSEL-D5", "Paket Data Telkomsel 5 GB", "DATA", 33500, 5, 3],
  ["XL-D10", "Paket Data XL 10 GB", "DATA", 48200, 3, 2],
  ["TSEL-T100", "Paket Telepon Telkomsel 100 Menit", "TELP", 15400, 2, 1],
  ["TSEL-MA30", "Masa Aktif Telkomsel 30 Hari", "MASA_AKTIF", 11200, 2, 1],
  ["PLN-20", "Token PLN 20.000", "PLN", 20700, 5, 3],
  ["PLN-50", "Token PLN 50.000", "PLN", 50800, 5, 3],
  ["PLN-100", "Token PLN 100.000", "PLN", 100900, 3, 2],
  ["DANA-50", "Top Up DANA 50.000", "EMONEY", 50900, 5, 3],
  ["GOPAY-100", "Top Up GoPay 100.000", "EMONEY", 101300, 3, 2],
  ["IG-F500", "Followers Instagram 500", "FOLLOWERS", 14500, 2, 1],
];

export const GANGGUAN: [kode: string, sejak: string][] = [
  ["TSEL-MA30", "2024-12-18"],
  ["XL-D10", "2024-12-27"],
  ["ISAT-P20", "2024-12-30"],
];

const NOVEMBER = "2024-11";
/** bulan daftar dan jumlah pelanggan baru */
const PENDAFTARAN: [string, number][] = [
  ["2024-03", 6],
  ["2024-05", 8],
  ["2024-07", 8],
  ["2024-08", 5],
  ["2024-09", 4],
  ["2024-10", 3],
  ["2024-11", 11],
  ["2024-12", 2],
];
/** bulan, transaksi sukses, omzet, laba, transaksi gagal atau refund */
const BULANAN: [string, number, number, number, number][] = [
  ["2024-07", 52, 2118650, 30420, 0],
  ["2024-08", 49, 1947300, 27960, 1],
  ["2024-09", 46, 1656433, 23820, 1],
  ["2024-10", 39, 1585400, 22786, 1],
  ["2024-11", 161, 7899659, 113705, 5],
  ["2024-12", 30, 1342700, 19300, 1],
];

type Pelanggan = { id: string; wa: string; daftar: string; tier: Tier; bobot: number };
type Baris = Omit<Transaksi, "tier" | "daftar"> & { tier: Tier; daftar: string };

const dua = (n: number) => String(n).padStart(2, "0");

export function dataContoh(): DataOrder {
  let benih = 20241;
  const acak = () => {
    benih = (benih + 0x6d2b79f5) | 0;
    let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pilih = <T>(a: T[], bobot: (x: T) => number) => {
    let r = acak() * jumlah(a, bobot);
    for (const x of a) if ((r -= bobot(x)) < 0) return x;
    return a[a.length - 1];
  };

  const pelanggan: Pelanggan[] = [];
  for (const [bulan, n] of PENDAFTARAN)
    for (let i = 0; i < n; i++) {
      const k = pelanggan.length + 1;
      pelanggan.push({
        id: "PLG-" + String(k).padStart(5, "0"),
        wa: "628" + (11 + Math.floor(acak() * 48)) + "****" + String(Math.floor(acak() * 1e4)).padStart(4, "0"),
        daftar: bulan + "-" + dua(1 + Math.floor(acak() * (bulan > "2024-06" ? 9 : 27))),
        tier: [4, 11, 19].includes(k) ? "GOLD" : k === 8 ? "RESELLER" : "BRONZE",
        bobot: 0.35 + 2.6 * acak() ** 3,
      });
    }

  const buat = (bulan: string): Baris => {
    const ramai = bulan === NOVEMBER;
    const p = pilih(PRODUK, (x) => x[ramai ? 5 : 4]);
    const hari =
      ramai && acak() < 0.62 ? 9 + Math.floor(acak() * 12) : 1 + Math.floor(acak() * +akhirBulan(bulan).slice(8));
    const tgl = bulan + "-" + dua(hari);
    const c = pilih(
      pelanggan.filter((x) => x.daftar <= tgl),
      (x) => x.bobot * (x.daftar.slice(0, 7) === bulan ? 2.2 : 1),
    );
    const jual = Math.round((p[3] * (0.99 + acak() * 0.02)) / 50) * 50;
    return {
      inv: "",
      tgl,
      kode: p[0],
      item: p[1],
      kat: p[2],
      pel: c.id,
      wa: c.wa,
      daftar: c.daftar,
      tier: c.tier,
      jual,
      modal: 0,
      laba: 0,
      status: "SUKSES",
    };
  };

  const rows: Baris[] = [];
  for (const [bulan, n, omzet, laba, gagal] of BULANAN) {
    const a = Array.from({ length: n }, () => buat(bulan));

    // tukar baris sampai omzet mendekati angka laporan, lalu ratakan sisanya
    let total = jumlah(a, (x) => x.jual);
    for (let i = 0; i < 6000 && Math.abs(total - omzet) > 400; i++) {
      const j = Math.floor(acak() * n);
      const ganti = buat(bulan);
      const baru = total - a[j].jual + ganti.jual;
      if (Math.abs(baru - omzet) < Math.abs(total - omzet)) {
        a[j] = ganti;
        total = baru;
      }
    }
    let sisa = omzet - total;
    for (let i = 0; sisa; i++) {
      const q = Math.sign(sisa) * Math.min(Math.abs(sisa), Math.max(1, Math.ceil(Math.abs(sisa) / n)));
      a[i % n].jual += q;
      sisa -= q;
    }

    // bagi laba menurut margin tier sampai jumlahnya tepat
    const skala = laba / jumlah(a, (x) => x.jual * MARGIN[x.tier]);
    for (const x of a) x.laba = Math.round(x.jual * MARGIN[x.tier] * skala);
    let selisih = laba - jumlah(a, (x) => x.laba);
    for (let i = 0; selisih; i++) {
      a[i % n].laba += Math.sign(selisih);
      selisih -= Math.sign(selisih);
    }

    for (let i = 0; i < gagal; i++) {
      const status: Status = i % 3 === 1 ? "GAGAL" : "REFUND";
      a.push({ ...buat(bulan), status });
    }
    rows.push(...a);
  }

  rows.sort((a, b) => (a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : 0));
  const urut: Record<string, number> = {};
  for (const x of rows) {
    const d = x.tgl.replace(/-/g, "");
    urut[d] = (urut[d] || 0) + 1;
    x.inv = "TRX-" + d + "-" + String(urut[d]).padStart(4, "0");
    x.modal = x.jual - x.laba;
  }
  return {
    rows,
    kar: [],
    has: { pel: true, tier: true, status: true, daftar: true },
    raw: rows.length,
    asli: false,
    nama: "",
  };
}
