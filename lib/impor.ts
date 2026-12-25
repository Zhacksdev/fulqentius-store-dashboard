/* Membaca Excel/CSV penjualan. Berkas pilihan pengguna dibaca di peramban dan tidak pernah dikirim ke server. */

import {
  KATEGORI,
  type BarisKarantina,
  type DataOrder,
  type Kategori,
  type Status,
  type Tier,
  type Transaksi,
} from "./tipe";

const keAngka = (v: unknown) => {
  if (typeof v === "number") return Math.round(v);
  const s = String(v ?? "")
    .trim()
    .replace(/[.,]\d{1,2}$/, "")
    .replace(/[^\d-]/g, "");
  return s && s !== "-" ? +s : NaN;
};

const BULAN: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  mei: 5,
  may: 5,
  jun: 6,
  jul: 7,
  agu: 8,
  ags: 8,
  aug: 8,
  sep: 9,
  okt: 10,
  oct: 10,
  nov: 11,
  des: 12,
  dec: 12,
};

function keTanggal(v: unknown): string | null {
  if (v == null || v === "") return null;
  // nomor seri tanggal Excel
  if (typeof v === "number")
    return v > 2e4 && v < 8e4 ? new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10) : null;
  const s = String(v).trim();
  let y = "",
    m = 0,
    d = 0;
  let x: RegExpMatchArray | null;
  if ((x = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) [y, m, d] = [x[1], +x[2], +x[3]];
  else if ((x = s.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/))) [d, m, y] = [+x[1], +x[2], x[3]];
  else if ((x = s.match(/(\d{1,2})[\s-]+([a-z]{3})[a-z]*[\s,-]+(\d{2,4})/i)))
    [d, m, y] = [+x[1], BULAN[x[2].toLowerCase()] ?? 0, x[3]];
  if (!m || m > 12 || d > 31 || d < 1) return null;
  if (y.length < 4) y = "20" + y;
  return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}

const POLA_KATEGORI: [RegExp, Kategori][] = [
  [/follower|like|view|subscri/i, "FOLLOWERS"],
  [/token|pln|listrik/i, "PLN"],
  [/dana|gopay|go-pay|ovo|shopee ?pay|link ?aja|e-?money|e-?toll/i, "EMONEY"],
  [/masa aktif/i, "MASA_AKTIF"],
  [/voucher|google play|steam|garena shell|unipin/i, "VOUCHER"],
  [/telepon|telp|nelpon|sms|menit/i, "TELP"],
  [/\d ?gb|\d ?mb|paket data|kuota|internet/i, "DATA"],
  [
    /mobile ?legend|\bml\b|weekly|diamond|\bdm\b|free ?fire|\bff\b|pubg|genshin|valorant|roblox|robux|\buc\b|skin|starlight|honor|game/i,
    "GAME",
  ],
  [/pulsa|telkomsel|tsel|indosat|isat|axis|\bxl\b|three|\btri\b|smartfren/i, "PULSA"],
];
const tebakKategori = (nama: string): Kategori => POLA_KATEGORI.find(([p]) => p.test(nama))?.[1] ?? "LAIN";

/* Judul kolom dicocokkan berurutan; kolom yang sudah terpakai tidak dipakai lagi. */
const JUDUL = {
  inv: /invoice|no.?trx|trx.?id|ref.?id/,
  daftar: /daftar/,
  tgl: /tanggal|tgl|waktu|date/,
  modal: /pokok|modal|hpp|beli/,
  laba: /laba|profit|untung|margin/,
  jual: /harga|omzet|nominal/,
  kode: /kode.?produk|sku/,
  item: /item|nama.?produk|produk|layanan/,
  kat: /kategori/,
  tier: /tier|member|role/,
  pel: /id.?pelanggan|pelanggan|customer|nomor.?wa|no.?hp/,
  status: /status/,
};
type Kolom = keyof typeof JUDUL;

function petakan(judul: unknown[]) {
  const t = judul.map((x) => String(x ?? "").toLowerCase());
  const terpakai = new Set<number>();
  const peta: Partial<Record<Kolom, number>> = {};
  for (const k of Object.keys(JUDUL) as Kolom[]) {
    const i = t.findIndex((x, i) => !terpakai.has(i) && JUDUL[k].test(x));
    if (i >= 0) {
      peta[k] = i;
      terpakai.add(i);
    }
  }
  return peta;
}

function bacaCsv(teks: string) {
  const t = teks.replace(/^\uFEFF/, "");
  const kepala = t.split("\n")[0];
  const pemisah = [";", "\t", ","].sort((a, b) => kepala.split(b).length - kepala.split(a).length)[0];
  const hasil: string[][] = [];
  let baris: string[] = [];
  let sel = "";
  let kutip = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (kutip) {
      if (x !== '"') sel += x;
      else if (t[i + 1] === '"') {
        sel += '"';
        i++;
      } else kutip = false;
    } else if (x === '"') kutip = true;
    else if (x === pemisah) {
      baris.push(sel);
      sel = "";
    } else if (x === "\n") {
      baris.push(sel.replace(/\r$/, ""));
      hasil.push(baris);
      baris = [];
      sel = "";
    } else sel += x;
  }
  if (sel || baris.length) hasil.push([...baris, sel]);
  return hasil;
}

/** Nomor WhatsApp tampil tersamar, misalnya 62812****7890. */
const samarkan = (v: unknown) => {
  const p = String(v).trim();
  const d = p.replace(/\D/g, "");
  return d.length >= 9 && !/^PLG/i.test(p) ? d.slice(0, 5) + "****" + d.slice(-4) : p;
};

const bacaTier = (v: string): Tier | null =>
  !v ? null : /RESELL/.test(v) ? "RESELLER" : /GOLD/.test(v) ? "GOLD" : "BRONZE";
const bacaStatus = (v: string): Status =>
  /REFUND/.test(v) ? "REFUND" : /GAGAL|FAIL|CANCEL/.test(v) ? "GAGAL" : /PEND/.test(v) ? "PENDING" : "SUKSES";

export async function muatBerkas(files: File[]): Promise<DataOrder> {
  const lembar: unknown[][][] = [];
  for (const f of files) {
    if (/\.csv$/i.test(f.name)) {
      lembar.push(bacaCsv(await f.text()));
      continue;
    }
    const XLSX = await import("xlsx");
    const buku = XLSX.read(await f.arrayBuffer(), { type: "array" });
    for (const n of buku.SheetNames)
      lembar.push(XLSX.utils.sheet_to_json<unknown[]>(buku.Sheets[n], { header: 1, raw: true }));
  }

  const rows: Transaksi[] = [];
  const kar: BarisKarantina[] = [];
  const has = { pel: false, tier: false, status: false, daftar: false };
  const terlihat = new Set<string>();
  let raw = 0;

  for (const isi of lembar) {
    // judul kolom boleh berada di 25 baris pertama
    let peta: Partial<Record<Kolom, number>> = {};
    let awal = -1;
    for (let i = 0; i < Math.min(isi.length, 25); i++) {
      peta = petakan(Array.from(isi[i] ?? []));
      if (peta.inv != null && peta.jual != null && peta.tgl != null) {
        awal = i;
        break;
      }
    }
    if (awal < 0) continue;
    for (const k of ["pel", "tier", "status", "daftar"] as const) if (peta[k] != null) has[k] = true;

    let tglTerakhir: string | null = null;
    for (const r of isi.slice(awal + 1)) {
      const ambil = (k: Kolom) => (peta[k] == null ? null : r[peta[k]]);
      const besar = (k: Kolom) => String(ambil(k) ?? "").toUpperCase();
      const inv = String(ambil("inv") ?? "").trim();
      if (!inv || /total|jumlah/i.test(inv)) continue;
      raw++;

      tglTerakhir = keTanggal(ambil("tgl")) ?? tglTerakhir;
      const item = String(ambil("item") ?? ambil("kode") ?? "Tanpa nama").trim();
      const jual = keAngka(ambil("jual"));
      const m = keAngka(ambil("modal"));
      const l = keAngka(ambil("laba"));
      const modal = isNaN(m) ? jual - l : m;
      const laba = isNaN(l) ? jual - m : l;
      const pel = ambil("pel");
      const kat = besar("kat").replace(/[ -]/g, "_");
      const x: Omit<Transaksi, "tgl"> = {
        inv,
        item,
        kode: String(ambil("kode") ?? ""),
        kat: kat in KATEGORI ? (kat as Kategori) : tebakKategori(item),
        jual,
        modal,
        laba,
        pel: pel ? samarkan(pel) : null,
        daftar: keTanggal(ambil("daftar")),
        tier: bacaTier(besar("tier")),
        status: bacaStatus(besar("status")),
      };

      const dq = terlihat.has(inv)
        ? "DQ-01"
        : !tglTerakhir || !(jual > 0) || !(modal > 0)
          ? "DQ-07"
          : x.status === "SUKSES" && laba !== jual - modal
            ? "DQ-09"
            : null;
      terlihat.add(inv);
      if (dq || !tglTerakhir) kar.push({ ...x, tgl: tglTerakhir, dq: dq ?? "DQ-07" });
      else rows.push({ ...x, tgl: tglTerakhir });
    }
  }

  if (!rows.length)
    throw Error(
      "Tidak ada baris transaksi yang terbaca. Judul kolom minimal: Tanggal, Invoice, Item, Harga, dan Harga Pokok atau Laba.",
    );
  rows.sort((a, b) => (a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : 0));
  return { rows, kar, has, raw, asli: true, nama: files.map((f) => f.name).join(", ") };
}
