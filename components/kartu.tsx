"use client";

import type { CSSProperties, ReactNode } from "react";
import { bulanTahun, daftarBulan, kelompok, namaBulan, persen } from "@/lib/format";
import { batas, sukses } from "@/lib/hitung";
import type { Transaksi } from "@/lib/tipe";
import { Ikon, type NamaIkon } from "./ikon";
import { useDashboard } from "./penyedia";

export type Warna = "y" | "g" | "o";
const warna = (c: Warna) => ({ "--c": `var(--${c})` }) as CSSProperties;

export function Kartu(p: {
  judul: string;
  /** nama tabel mart asal data */
  sumber?: string;
  /** angka dari laporan, bukan simulasi */
  laporan?: boolean;
  /** pengganti keterangan sumber di kanan judul */
  kanan?: ReactNode;
  children: ReactNode;
}) {
  const { data } = useDashboard();
  return (
    <section className="card">
      <div className="top">
        <h2>{p.judul}</h2>
        {p.kanan ?? (
          <span className="src">
            {p.sumber}
            {data.asli ? "" : p.laporan ? " · angka laporan" : " · simulasi"}
          </span>
        )}
      </div>
      {p.children}
    </section>
  );
}

export const Kpi = (p: { label: string; nilai: ReactNode; ket: ReactNode; belum?: boolean; lebar?: boolean }) => (
  <div className={p.lebar ? "card kpi dua" : "card kpi"}>
    <span>{p.label}</span>
    <b className={p.belum ? "na" : undefined}>{p.nilai}</b>
    <small>{p.ket}</small>
  </div>
);

/** Kartu utama. Batang berwarna = bulan dalam periode, batang berarsir = di luar periode. */
export function KpiUtama(p: {
  label: string;
  ikon: NamaIkon;
  warna: Warna;
  format: (n: number) => string;
  nilai: (a: Transaksi[]) => number;
  /** keterangan jika tidak ada periode pembanding */
  ket: string;
}) {
  const { data, hasil } = useDashboard();
  const kini = p.nilai(hasil.s);
  const lalu = hasil.lalu ? p.nilai(hasil.lalu) : 0;
  const delta = lalu ? (kini - lalu) / lalu : 0;

  const [a, b] = batas(data);
  const per = kelompok(sukses(hasil.dim), (r) => r.tgl.slice(0, 7));
  const bulan = daftarBulan(a, b)
    .slice(-12)
    .map((m) => ({ m, v: p.nilai(per.get(m) ?? []) }));
  const maks = Math.max(1, ...bulan.map((x) => x.v));

  return (
    <section className="card big" style={warna(p.warna)}>
      <div className="top">
        <h2>
          <i>
            <Ikon nama={p.ikon} />
          </i>
          {p.label}
        </h2>
        {Math.abs(delta) >= 5e-4 && (
          <Lencana jenis={delta < 0 ? "no" : "ok"}>{(delta < 0 ? "↘ " : "↗ ") + persen(Math.abs(delta))}</Lencana>
        )}
      </div>
      <b>{p.format(kini)}</b>
      <small>{lalu ? `${hasil.labelLalu}: ${p.format(lalu)}` : p.ket}</small>
      <div className="mini">
        {bulan.map(({ m, v }) => (
          <div
            key={m}
            tabIndex={0}
            className={m >= hasil.A.slice(0, 7) && m <= hasil.B.slice(0, 7) ? undefined : "off"}
            data-tip={`${bulanTahun(m)}\n${p.label} ${p.format(v)}`}
          >
            <u>
              <i style={{ height: `${(v / maks) * 100}%` }} />
            </u>
            {namaBulan(m)}
          </div>
        ))}
      </div>
    </section>
  );
}

export const Lencana = ({ jenis, children }: { jenis?: "ok" | "no" | "wa"; children: ReactNode }) => (
  <span className={jenis ? `st ${jenis}` : "st"}>{children}</span>
);

export const Kosong = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;

/** rata: satu huruf per kolom, "n" untuk kolom angka rata kanan */
export const Tabel = ({ judul, baris, rata = "" }: { judul: string[]; baris: ReactNode[][]; rata?: string }) => (
  <table>
    <thead>
      <tr>
        {judul.map((x, i) => (
          <th key={x} className={rata[i] === "n" ? "n" : undefined}>
            {x}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {baris.map((r, j) => (
        <tr key={j}>
          {r.map((y, i) => (
            <td key={i} className={rata[i] === "n" ? "n" : undefined}>
              {y}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export const LihatTabel = (p: Parameters<typeof Tabel>[0]) => (
  <details>
    <summary>Lihat sebagai tabel</summary>
    <div className="scroll tall">
      <Tabel {...p} />
    </div>
  </details>
);

export function Batang(p: {
  isi: { label: string; v: number; tip?: string }[];
  format: (n: number) => string;
  warna: Warna;
}) {
  const maks = Math.max(1, ...p.isi.map((x) => x.v));
  return (
    <div className="bars" style={warna(p.warna)}>
      {p.isi.map((x) => (
        <div key={x.label} tabIndex={0} data-tip={`${x.label}\n${x.tip ?? p.format(x.v)}`}>
          <span>{x.label}</span>
          <b>{p.format(x.v)}</b>
          <i>
            <u className={x.v ? undefined : "nol"} style={{ width: `${(x.v / maks) * 100}%` }} />
          </i>
        </div>
      ))}
    </div>
  );
}

export function Pilihan<T extends string>(p: { opsi: [T, string][]; nilai: T; ubah: (v: T) => void }) {
  return (
    <div className="seg">
      {p.opsi.map(([v, t]) => (
        <button key={v} type="button" aria-pressed={v === p.nilai} onClick={() => p.ubah(v)}>
          {t}
        </button>
      ))}
    </div>
  );
}
