"use client";

import { Grafik } from "@/components/grafik";
import { Batang, Kartu, Kosong, Kpi, Lencana, LihatTabel, Tabel } from "@/components/kartu";
import { useDashboard } from "@/components/penyedia";
import { GANGGUAN, PRODUK } from "@/lib/data-contoh";
import {
  angka,
  bulanTahun,
  daftarBulan,
  daftarHari,
  jumlah,
  jumlahHari,
  kelompok,
  namaBulan,
  persen,
  rp,
  tanggalPanjang,
} from "@/lib/format";
import { gagalAtauRefund } from "@/lib/hitung";
import { KATEGORI } from "@/lib/tipe";

export default function Operasional() {
  const { data } = useDashboard();
  return (
    <>
      {data.has.status ? (
        <GagalDanRefund />
      ) : (
        <Kosong>
          Tingkat gagal dan refund belum bisa dihitung karena data yang dimuat tidak memiliki kolom status.
        </Kosong>
      )}
      {!data.asli && <ProdukGangguan />}
    </>
  );
}

function GagalDanRefund() {
  const { hasil } = useDashboard();
  const { A, B, semua } = hasil;
  const gagal = gagalAtauRefund(hasil);
  const refund = gagal.filter((r) => r.status === "REFUND");
  const tingkat = semua.length ? gagal.length / semua.length : 0;

  const harian = jumlahHari(A, B) <= 62;
  const nama = harian ? tanggalPanjang : bulanTahun;
  const per = kelompok(refund, (r) => (harian ? r.tgl : r.tgl.slice(0, 7)));
  const tren = (harian ? daftarHari(A, B) : daftarBulan(A, B)).map((k) => {
    const a = per.get(k) ?? [];
    return { k, v: jumlah(a, (r) => r.jual), n: a.length };
  });
  const kategori = [...kelompok(gagal, (r) => r.kat)]
    .map(([k, a]) => ({ label: KATEGORI[k], v: a.length }))
    .sort((a, b) => b.v - a.v);

  return (
    <>
      <div className="row k4">
        <Kpi
          label="Tingkat transaksi gagal"
          nilai={semua.length ? persen(tingkat) : "–"}
          ket={
            !semua.length ? (
              "Tidak ada transaksi"
            ) : tingkat > 0.02 ? (
              <Lencana jenis="no">Di atas target ≤ 2%</Lencana>
            ) : (
              <Lencana jenis="ok">Memenuhi target ≤ 2%</Lencana>
            )
          }
        />
        <Kpi label="Transaksi gagal" nilai={gagal.length - refund.length} ket="Status GAGAL" />
        <Kpi label="Transaksi refund" nilai={refund.length} ket="Status REFUND" />
        <Kpi label="Nilai refund" nilai={rp(jumlah(refund, (r) => r.jual))} ket="Dikembalikan ke saldo member" />
      </div>
      <div className="row w53">
        <Kartu judul={"Nilai refund per " + (harian ? "hari" : "bulan")} sumber="mart_operasional">
          <Grafik
            label="Nilai refund"
            warna="o"
            bentuk={harian ? "kolom" : "kapsul"}
            tinggi={260}
            data={tren.map((x) => ({
              label: harian ? +x.k.slice(8) + " " + namaBulan(x.k) : namaBulan(x.k),
              v: x.v,
              tip: `${nama(x.k)}\nRefund ${rp(x.v)}\n${x.n} transaksi`,
            }))}
          />
          {!harian && <p className="sub">Pilih satu bulan pada filter periode untuk melihat nilai per hari.</p>}
          <LihatTabel
            judul={["Periode", "Refund", "Transaksi"]}
            baris={tren.filter((x) => x.n).map((x) => [nama(x.k), rp(x.v), x.n])}
            rata="-nn"
          />
        </Kartu>
        <Kartu judul="Gagal dan refund per kategori" sumber="mart_operasional">
          {kategori.length ? (
            <Batang isi={kategori} format={angka} warna="o" />
          ) : (
            <Kosong>Tidak ada transaksi gagal pada filter ini.</Kosong>
          )}
        </Kartu>
      </div>
    </>
  );
}

function ProdukGangguan() {
  const { filter } = useDashboard();
  const daftar = GANGGUAN.flatMap(([kode, sejak]) => {
    const p = PRODUK.find((x) => x[0] === kode);
    return p && (!filter.kat || p[2] === filter.kat) ? [{ kode, nama: p[1], kat: p[2], sejak }] : [];
  });
  return (
    <div className="row w53">
      <Kartu judul="Daftar produk gangguan" sumber="mart_operasional">
        {daftar.length ? (
          <div className="scroll">
            <Tabel
              judul={["Kode", "Produk", "Kategori", "Gangguan sejak", "Status"]}
              baris={daftar.map((x) => [
                <span key="kode" style={{ whiteSpace: "nowrap" }}>
                  {x.kode}
                </span>,
                x.nama,
                KATEGORI[x.kat],
                tanggalPanjang(x.sejak),
                <Lencana key="status" jenis="wa">
                  Nonaktif sementara
                </Lencana>,
              ])}
            />
          </div>
        ) : (
          <Kosong>Tidak ada produk gangguan pada kategori ini.</Kosong>
        )}
      </Kartu>
      <div>
        <Kpi
          label="Produk gangguan di Digiflazz"
          nilai="550"
          ket="Dari katalog Digiflazz pada BAB I. Belum disinkronkan otomatis ke menu bot."
        />
      </div>
    </div>
  );
}
