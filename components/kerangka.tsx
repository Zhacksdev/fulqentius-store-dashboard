"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { tanggalPanjang } from "@/lib/format";
import { opsiPeriode } from "@/lib/hitung";
import { KATEGORI, TIER, type Kategori } from "@/lib/tipe";
import { Ikon, type NamaIkon } from "./ikon";
import { useDashboard } from "./penyedia";
import { Tooltip } from "./tooltip";

const HALAMAN: { href: string; ikon: NamaIkon; judul: string }[] = [
  { href: "/", ikon: "ringkasan", judul: "Ringkasan Kinerja" },
  { href: "/produk", ikon: "produk", judul: "Produk dan Kategori" },
  { href: "/pelanggan", ikon: "pelanggan", judul: "Pelanggan dan Tier" },
  { href: "/operasional", ikon: "operasional", judul: "Operasional" },
  { href: "/kualitas", ikon: "kualitas", judul: "Kualitas Data" },
];

export function Kerangka({ children }: { children: ReactNode }) {
  const jalur = usePathname();
  const { data, hasil } = useDashboard();
  const kualitas = jalur === "/kualitas";

  return (
    <>
      <div className="app">
        <aside>
          <div className="logo">Fulqentius Store</div>
          <nav aria-label="Halaman dashboard">
            {HALAMAN.map((h) => (
              <Link key={h.href} href={h.href} aria-current={h.href === jalur ? "page" : undefined}>
                <Ikon nama={h.ikon} />
                {h.judul}
              </Link>
            ))}
          </nav>
          <KartuData kualitas={kualitas} />
        </aside>
        <main>
          <div className="bar">
            <div>
              <h1>{HALAMAN.find((h) => h.href === jalur)?.judul ?? "Halaman tidak ditemukan"}</h1>
              <span className="src">
                {kualitas
                  ? "Skor dihitung dari seluruh data"
                  : `${tanggalPanjang(hasil.A)} – ${tanggalPanjang(hasil.B)} · ${hasil.s.length} transaksi sukses`}
              </span>
            </div>
            {!kualitas && <BarisFilter />}
          </div>
          <div>{children}</div>
          {!kualitas && (
            <footer>
              Omzet, laba, dan transaksi hanya menghitung status SUKSES. Pelanggan aktif dan repeat order memakai
              jendela 30 hari sampai akhir periode.
              {!data.asli &&
                " Laba dihitung per transaksi, sehingga lebih rendah Rp14.000 dari total laporan Excel (selisih Oktober Rp10.000 dan Desember Rp4.000)."}
            </footer>
          )}
        </main>
      </div>
      <Tooltip />
    </>
  );
}

function KartuData({ kualitas }: { kualitas: boolean }) {
  const { data, awal, galat, muat, pakaiAwal, pakaiContoh } = useDashboard();
  const berkas = useRef<HTMLInputElement>(null);
  return (
    <div className="data">
      <b>{data.asli ? "Data asli" : kualitas ? "Data laporan" : "Data simulasi"}</b>
      <p>
        {data.asli
          ? `${data.nama}: ${data.raw} baris, ${data.kar.length} dikarantina.${data === awal ? "" : " Berkas hanya dibaca di peramban ini."}`
          : kualitas
            ? "Skor diambil dari Tabel 12.4 laporan, bukan simulasi."
            : "Total omzet, jumlah transaksi, dan omzet November dari laporan. Rincian lainnya simulasi."}
      </p>
      <div>
        <button type="button" onClick={() => berkas.current?.click()}>
          Muat Excel/CSV asli
        </button>
        {data !== awal ? (
          <button type="button" onClick={pakaiAwal}>
            Kembali ke data awal
          </button>
        ) : (
          awal.asli && (
            <button type="button" onClick={pakaiContoh}>
              Lihat data simulasi
            </button>
          )
        )}
      </div>
      {galat && (
        <span className="galat" role="alert">
          {galat}
        </span>
      )}
      <input
        ref={berkas}
        type="file"
        accept=".xlsx,.xls,.csv"
        multiple
        hidden
        onChange={async (e) => {
          const input = e.currentTarget;
          await muat(Array.from(input.files ?? []));
          input.value = ""; // berkas yang sama bisa dimuat ulang
        }}
      />
    </div>
  );
}

function BarisFilter() {
  const { data, filter, ubahFilter, aturUlang } = useDashboard();
  const kategori = (Object.keys(KATEGORI) as Kategori[]).filter((k) => data.rows.some((r) => r.kat === k));
  return (
    <div className="filters">
      <label>
        Periode
        <select value={filter.periode} onChange={(e) => ubahFilter({ periode: e.target.value })}>
          {opsiPeriode(data).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
      {filter.periode === "cus" && (
        <>
          <label>
            Dari
            <input type="date" value={filter.dari} onChange={(e) => ubahFilter({ dari: e.target.value })} />
          </label>
          <label>
            Sampai
            <input type="date" value={filter.sampai} onChange={(e) => ubahFilter({ sampai: e.target.value })} />
          </label>
        </>
      )}
      <label>
        Kategori
        <select value={filter.kat} onChange={(e) => ubahFilter({ kat: e.target.value })}>
          <option value="">Semua</option>
          {kategori.map((k) => (
            <option key={k} value={k}>
              {KATEGORI[k]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tier
        <select value={filter.tier} disabled={!data.has.tier} onChange={(e) => ubahFilter({ tier: e.target.value })}>
          <option value="">Semua</option>
          {data.has.tier && TIER.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <button type="button" onClick={aturUlang}>
        Atur ulang
      </button>
      <button type="button" onClick={() => print()}>
        Cetak / PDF
      </button>
    </div>
  );
}
