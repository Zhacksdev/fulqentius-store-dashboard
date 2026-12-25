/* Data yang tampil saat dashboard dibuka. Hanya dipanggil dari komponen server. */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { muatBerkas } from "./impor";
import type { DataOrder } from "./tipe";

const NAMA = "riwayat-order-dashboard-v2.csv";

/** null jika berkas tidak ada, misalnya pada hasil clone, karena `data/` tidak ikut ke Git. */
export async function dataAwal(): Promise<DataOrder | null> {
  let teks: string;
  try {
    teks = await readFile(path.join(process.cwd(), "data", NAMA), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  return muatBerkas([new File([teks], NAMA)]);
}
