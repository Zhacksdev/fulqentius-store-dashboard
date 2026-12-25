import { persen } from "./format";
import type { BarisKarantina, DataOrder, Transaksi } from "./tipe";

export const DIMENSI = {
  Completeness: { nama: "Kelengkapan", perlu: "Belum ada data" },
  Uniqueness: { nama: "Keunikan", perlu: "Belum ada data" },
  Validity: { nama: "Validitas", perlu: "Belum ada data" },
  Accuracy: { nama: "Akurasi", perlu: "Perlu harga modal dan mutasi saldo" },
  Consistency: { nama: "Konsistensi", perlu: "Perlu total laporan pembanding" },
  Timeliness: { nama: "Ketepatan waktu", perlu: "Perlu jadwal ELT berjalan" },
} as const;
export type Dimensi = keyof typeof DIMENSI;

export type Aturan = {
  kode: string;
  dimensi: Dimensi;
  isi: string;
  /** 0 sampai 1, atau null jika belum terukur */
  skor: number | null;
  teksSkor: string;
  target: string;
  memenuhi: boolean | null;
  temuan: string;
};

const baku = (
  kode: string,
  dimensi: Dimensi,
  isi: string,
  skor: number | null,
  teksSkor: string,
  target: string,
  memenuhi: boolean | null,
  temuan: string,
): Aturan => ({ kode, dimensi, isi, skor, teksSkor, target, memenuhi, temuan });

/** Skor pada Tabel 12.4 laporan. */
const ATURAN_LAPORAN: Aturan[] = [
  baku(
    "DQ-01",
    "Uniqueness",
    "Tidak ada nomor invoice yang sama",
    0.9947,
    "99,47%",
    "100%",
    false,
    "2 invoice tercatat dua kali",
  ),
  baku("DQ-02", "Uniqueness", "Satu nomor WhatsApp satu id_pelanggan", null, "–", "100%", null, "Diukur setelah MDM"),
  baku(
    "DQ-03",
    "Completeness",
    "id_pelanggan, kode_produk, kode_status terisi",
    0,
    "0%",
    "100%",
    false,
    "Laporan tidak punya kolom pelanggan",
  ),
  baku(
    "DQ-05",
    "Validity",
    "Format invoice dan tanggal seragam",
    null,
    "–",
    "100%",
    false,
    "Format berubah antarbulan",
  ),
  baku(
    "DQ-07",
    "Validity",
    "Nominal bilangan bulat lebih dari 0",
    0,
    "0%",
    "100%",
    false,
    "amount_received bertipe teks",
  ),
  baku(
    "DQ-11",
    "Consistency",
    "Total laporan sama dengan jumlah transaksi",
    0.667,
    "66,7%",
    "100%",
    false,
    "Oktober dan Desember tidak cocok",
  ),
  baku("DQ-14", "Validity", "Kode produk terdaftar di master", 0, "0%", "100%", false, "102 penulisan nama produk"),
  baku(
    "DQ-15",
    "Timeliness",
    "Data kemarin tersedia sebelum 06.00 WIB",
    null,
    "–",
    "H+1",
    false,
    "Hingga sekitar 30 hari",
  ),
  baku(
    "DQ-16",
    "Timeliness",
    "Harga dan status diperbarui 24 jam",
    null,
    "–",
    "100%",
    null,
    "550 produk gangguan belum sinkron",
  ),
];

/** Skor laporan untuk data simulasi, atau dihitung dari berkas yang dimuat. */
export function aturanKualitas(d: DataOrder): Aturan[] {
  if (!d.asli) return ATURAN_LAPORAN;
  const semua: (Transaksi | BarisKarantina)[] = [...d.rows, ...d.kar];
  const kena = (dq: string) => d.kar.filter((x) => x.dq === dq).length;
  const buat = (kode: string, dimensi: Dimensi, isi: string, salah: number, ket: string) => {
    const skor = 1 - salah / Math.max(1, semua.length);
    return baku(kode, dimensi, isi, skor, persen(skor, 2), "100%", salah === 0, `${salah} ${ket}`);
  };
  return [
    buat("DQ-01", "Uniqueness", "Tidak ada nomor invoice yang sama", kena("DQ-01"), "baris ganda"),
    buat("DQ-03", "Completeness", "id_pelanggan terisi", semua.filter((x) => !x.pel).length, "baris kosong"),
    buat("DQ-07", "Validity", "Tanggal dan nominal valid", kena("DQ-07"), "baris"),
    buat("DQ-09", "Accuracy", "laba = harga_jual − harga_modal", kena("DQ-09"), "baris selisih"),
    buat("DQ-14", "Validity", "Kode produk terisi", semua.filter((x) => !x.kode).length, "baris tanpa kode"),
  ];
}
