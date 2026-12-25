"use client";

import { Kartu, Kosong, Kpi, LihatTabel, Tabel } from "@/components/kartu";
import { useDashboard } from "@/components/penyedia";
import { Treemap } from "@/components/treemap";
import { jumlah, jumlahHari, kelompok, persen, rp, tanggalPanjang } from "@/lib/format";
import { KATEGORI, type Transaksi } from "@/lib/tipe";

const rekap = (a: Transaksi[]) => ({
  omzet: jumlah(a, (r) => r.jual),
  laba: jumlah(a, (r) => r.laba),
  n: a.length,
});

export default function Produk() {
  const { hasil } = useDashboard();
  const { A, B, s } = hasil;
  if (!s.length) return <Kosong>Tidak ada transaksi pada filter ini.</Kosong>;

  const { omzet } = rekap(s);
  const kategori = [...kelompok(s, (r) => r.kat)]
    .map(([k, a]) => ({ nama: KATEGORI[k], ...rekap(a) }))
    .sort((a, b) => b.omzet - a.omzet);
  const produk = [...kelompok(s, (r) => r.item)]
    .map(([nama, a]) => ({ nama, ...rekap(a) }))
    .sort((a, b) => b.omzet - a.omzet);
  const modalHarian = [...kelompok(s, (r) => r.tgl)]
    .map(([tgl, a]) => ({ tgl, modal: jumlah(a, (r) => r.modal) }))
    .sort((a, b) => b.modal - a.modal);
  const modal = jumlah(s, (r) => r.modal);

  return (
    <>
      <div className="row k4">
        <Kpi
          label="Kategori teratas"
          nilai={kategori[0].nama}
          ket={persen(kategori[0].omzet / omzet) + " dari omzet"}
        />
        <Kpi label="Produk terjual" nilai={produk.length} ket="Jenis produk pada periode ini" />
        <Kpi
          label="Kebutuhan saldo Digiflazz"
          nilai={rp((modal / jumlahHari(A, B)) * 7)}
          ket="Rata-rata harga modal per 7 hari"
        />
        <Kpi
          label="Puncak kebutuhan harian"
          nilai={rp(modalHarian[0].modal)}
          ket={tanggalPanjang(modalHarian[0].tgl)}
        />
      </div>
      <div className="row w11">
        <Kartu judul="Omzet per kategori" sumber="mart_produk_terlaris">
          <Treemap
            isi={kategori.map((k) => ({
              nama: k.nama,
              v: k.omzet,
              ket: persen(k.omzet / omzet),
              tip: `${k.nama}\nOmzet ${rp(k.omzet)} (${persen(k.omzet / omzet)})\nLaba ${rp(k.laba)}\nMargin ${persen(k.laba / k.omzet, 2)}\n${k.n} transaksi`,
            }))}
          />
          <LihatTabel
            judul={["Kategori", "Omzet", "Laba", "Margin"]}
            baris={kategori.map((k) => [k.nama, rp(k.omzet), rp(k.laba), persen(k.laba / k.omzet, 2)])}
            rata="-nnn"
          />
        </Kartu>
        <Kartu judul="Margin per produk" sumber="mart_produk_terlaris">
          <div className="scroll tall" tabIndex={0} aria-label="Tabel margin per produk">
            <Tabel
              judul={["Produk", "Trx", "Omzet", "Laba", "Margin"]}
              baris={produk.map((p) => [p.nama, p.n, rp(p.omzet), rp(p.laba), persen(p.laba / p.omzet, 2)])}
              rata="-nnnn"
            />
          </div>
        </Kartu>
      </div>
    </>
  );
}
