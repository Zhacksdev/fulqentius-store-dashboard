"use client";

import { Grafik } from "@/components/grafik";
import { Batang, Kartu, Kosong, Kpi, KpiUtama, LihatTabel, Pilihan } from "@/components/kartu";
import { useDashboard } from "@/components/penyedia";
import {
  angka,
  bulanTahun,
  daftarBulan,
  daftarHari,
  desimal,
  jumlah,
  jumlahHari,
  kelompok,
  namaBulan,
  persen,
  rp,
  tanggalPanjang,
} from "@/lib/format";
import { gagalAtauRefund, repeatOrder } from "@/lib/hitung";

const UKURAN = {
  omzet: { nama: "omzet", warna: "y", target: { v: 3e6, label: "Target 3 jt/bulan" } },
  laba: { nama: "laba kotor", warna: "g", target: { v: 45e3, label: "Target 45 rb/bulan" } },
} as const;

export default function Ringkasan() {
  const { data, filter, hasil, ukuran, butir, setUkuran, setButir } = useDashboard();
  const { A, B, s, lalu, semua, labelLalu } = hasil;
  const n = s.length;
  const omzet = jumlah(s, (r) => r.jual);
  const laba = jumlah(s, (r) => r.laba);
  const omzetLalu = lalu ? jumlah(lalu, (r) => r.jual) : 0;
  const labaLalu = lalu ? jumlah(lalu, (r) => r.laba) : 0;
  const nBulan = daftarBulan(A, B).length;
  const tanpaDimensi = !filter.kat && !filter.tier;
  const seluruhLaporan = !data.asli && tanpaDimensi && nBulan === 6 && jumlahHari(A, B) === 184;
  const rata = (v: number, f: (n: number) => string) =>
    nBulan > 1 ? `Rata-rata ${f(v / nBulan)}/bulan` : "Tidak ada periode pembanding";

  const harian = butir === "hari";
  const nama = harian ? tanggalPanjang : bulanTahun;
  const per = kelompok(s, (r) => (harian ? r.tgl : r.tgl.slice(0, 7)));
  const tren = (harian ? daftarHari(A, B) : daftarBulan(A, B)).map((k) => {
    const a = per.get(k) ?? [];
    return { k, omzet: jumlah(a, (r) => r.jual), laba: jumlah(a, (r) => r.laba), n: a.length };
  });
  const u = UKURAN[ukuran];

  const terlaris = [...kelompok(s, (r) => r.item)]
    .map(([label, a]) => ({
      label,
      v: a.length,
      tip: `${a.length} transaksi\nOmzet ${rp(jumlah(a, (r) => r.jual))}`,
    }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 5);
  const ulang = repeatOrder(hasil);
  const gagal = gagalAtauRefund(hasil).length;

  return (
    <>
      <div className="row k3 bigs">
        <KpiUtama
          label="Omzet"
          ikon="omzet"
          warna="y"
          format={rp}
          nilai={(a) => jumlah(a, (r) => r.jual)}
          ket={rata(omzet, rp)}
        />
        <KpiUtama
          label="Laba kotor"
          ikon="laba"
          warna="g"
          format={rp}
          nilai={(a) => jumlah(a, (r) => r.laba)}
          ket={seluruhLaporan ? "Laporan Excel: Rp251.991, lebih Rp14.000" : rata(laba, rp)}
        />
        <KpiUtama
          label="Jumlah transaksi"
          ikon="trx"
          warna="o"
          format={angka}
          nilai={(a) => a.length}
          ket={rata(n, desimal)}
        />
      </div>

      <div className="row w53">
        <Kartu
          judul={"Tren " + u.nama}
          kanan={
            <div className="segs">
              <Pilihan
                opsi={[
                  ["omzet", "Omzet"],
                  ["laba", "Laba"],
                ]}
                nilai={ukuran}
                ubah={setUkuran}
              />
              <Pilihan
                opsi={[
                  ["bulan", "Bulanan"],
                  ["hari", "Harian"],
                ]}
                nilai={butir}
                ubah={setButir}
              />
            </div>
          }
        >
          <Grafik
            label={"Tren " + u.nama}
            warna={u.warna}
            bentuk={harian ? "garis" : "kapsul"}
            tinggi={290}
            target={!harian && tanpaDimensi ? u.target : undefined}
            data={tren.map((x) => ({
              label: harian ? +x.k.slice(8) + " " + namaBulan(x.k) : namaBulan(x.k),
              v: x[ukuran],
              tip: `${nama(x.k)}\nOmzet ${rp(x.omzet)}\nLaba ${rp(x.laba)}\n${x.n} transaksi`,
            }))}
          />
          <LihatTabel
            judul={["Periode", "Omzet", "Laba", "Transaksi"]}
            baris={tren.map((x) => [nama(x.k), rp(x.omzet), rp(x.laba), x.n])}
            rata="-nnn"
          />
          <span className="src">
            mart_kpi_bulanan
            {!data.asli && " · total, omzet November, serta laba Oktober dan Desember dari laporan; sisanya simulasi"}
          </span>
        </Kartu>
        <Kartu judul="5 produk terlaris" sumber="mart_produk_terlaris">
          {terlaris.length ? (
            <>
              <p className="sub" style={{ margin: "-8px 0 14px" }}>
                Jumlah transaksi
              </p>
              <Batang isi={terlaris} format={angka} warna="o" />
            </>
          ) : (
            <Kosong>Tidak ada transaksi pada filter ini.</Kosong>
          )}
        </Kartu>
      </div>

      <div className="row k3">
        <Kpi
          label="AOV"
          nilai={n ? rp(omzet / n) : "–"}
          ket={lalu?.length && n ? `${labelLalu}: ${rp(omzetLalu / lalu.length)}` : "Omzet ÷ transaksi"}
        />
        <Kpi
          label="Margin laba kotor"
          nilai={omzet ? persen(laba / omzet, 2) : "–"}
          ket={omzetLalu ? `${labelLalu}: ${persen(labaLalu / omzetLalu, 2)}` : "Laba ÷ omzet"}
        />
        {data.has.pel ? (
          <Kpi
            label="Repeat order rate"
            nilai={persen(ulang.rate)}
            ket={`${ulang.ulang} dari ${ulang.aktif} pelanggan aktif · target ≥ 50%`}
          />
        ) : (
          <Kpi label="Repeat order rate" nilai="Belum terukur" ket="Data tidak memuat id_pelanggan" belum />
        )}
        {data.has.status ? (
          <Kpi
            label="Tingkat transaksi gagal"
            nilai={semua.length ? persen(gagal / semua.length) : "–"}
            ket={`${gagal} dari ${semua.length} transaksi · target ≤ 2%`}
          />
        ) : (
          <Kpi label="Tingkat transaksi gagal" nilai="Belum terukur" ket="Data tidak memuat status" belum />
        )}
        {data.asli ? (
          <>
            <Kpi label="Baris terbaca" nilai={angka(data.raw)} ket="Dari berkas yang dimuat" />
            <Kpi label="Baris karantina kualitas" nilai={data.kar.length} ket="Tidak dihitung dalam KPI" />
          </>
        ) : (
          <>
            <Kpi label="Akurasi laporan bulanan" nilai="4 dari 6 bulan" ket="Okt dan Des tidak cocok · target 100%" />
            <Kpi
              label="Baris karantina kualitas"
              nilai="Belum berjalan"
              ket="Laporan asli memuat 2 invoice ganda"
              belum
            />
          </>
        )}
      </div>
    </>
  );
}
