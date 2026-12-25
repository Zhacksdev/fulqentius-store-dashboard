/* Format angka dan tanggal Indonesia, serta pembantu agregasi. */

const nf = new Intl.NumberFormat("id-ID");
export const angka = (n: number) => nf.format(n);
export const rp = (n: number) => "Rp" + nf.format(Math.round(n));
export const desimal = (n: number, d = 1) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
export const persen = (n: number, d = 1) => desimal(n * 100, d) + "%";
export const singkat = (n: number) =>
  n >= 1e6
    ? desimal(n / 1e6, n % 1e6 ? 1 : 0) + " jt"
    : n >= 1e4
      ? nf.format(Math.round(n / 1e3)) + " rb"
      : nf.format(n);

const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
/** "2024-11" atau "2024-11-05" menjadi "Nov" */
export const namaBulan = (t: string) => BLN[+t.slice(5, 7) - 1];
/** menjadi "Nov 2024" */
export const bulanTahun = (t: string) => namaBulan(t) + " " + t.slice(0, 4);
/** menjadi "5 Nov 2024" */
export const tanggalPanjang = (t: string) => +t.slice(8) + " " + bulanTahun(t);

const HARI = 864e5;
const ms = (t: string) => Date.parse(t + "T00:00:00Z");
export const tambahHari = (t: string, n: number) => new Date(ms(t) + n * HARI).toISOString().slice(0, 10);
/** jumlah hari dari a sampai b, keduanya ikut dihitung */
export const jumlahHari = (a: string, b: string) => Math.round((ms(b) - ms(a)) / HARI) + 1;
export const tambahBulan = (m: string, n: number) =>
  new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
export const akhirBulan = (m: string) => tambahHari(tambahBulan(m, 1) + "-01", -1);

export const daftarBulan = (a: string, b: string) => {
  const o: string[] = [];
  for (let m = a.slice(0, 7); m <= b.slice(0, 7) && o.length < 240; m = tambahBulan(m, 1)) o.push(m);
  return o;
};
export const daftarHari = (a: string, b: string) =>
  Array.from({ length: jumlahHari(a, b) }, (_, i) => tambahHari(a, i));

export const jumlah = <T>(a: readonly T[], f: (x: T) => number) => a.reduce((s, x) => s + f(x), 0);
export const kelompok = <T, K>(a: readonly T[], f: (x: T) => K) => {
  const m = new Map<K, T[]>();
  for (const x of a) {
    const k = f(x);
    const isi = m.get(k);
    if (isi) isi.push(x);
    else m.set(k, [x]);
  }
  return m;
};
