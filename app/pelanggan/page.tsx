"use client";

import { Batang, Kartu, Kosong, Kpi, Tabel } from "@/components/kartu";
import { useDashboard } from "@/components/penyedia";
import { bulanTahun, daftarBulan, jumlah, kelompok, persen, rp, tambahBulan, tanggalPanjang } from "@/lib/format";
import { batas, repeatOrder, sukses } from "@/lib/hitung";
import { MARGIN, TIER, type Transaksi } from "@/lib/tipe";

const banyakPelanggan = (a: Transaksi[]) => new Set(a.map((r) => r.pel)).size;

export default function Pelanggan() {
  const { data, hasil } = useDashboard();
  if (!data.has.pel)
    return (
      <Kosong>
        Halaman ini belum bisa dihitung karena data yang dimuat tidak memiliki kolom id_pelanggan. Tambahkan kolom ID
        Pelanggan dan Tier, lalu muat ulang.
      </Kosong>
    );

  const s = hasil.s.filter((r) => r.pel);
  const ulang = repeatOrder(hasil);
  const omzet = jumlah(s, (r) => r.jual);
  const pelanggan = [...kelompok(s, (r) => r.pel)]
    .map(([id, a]) => ({
      id,
      wa: a[0].wa ?? "–",
      tier: a[0].tier ?? "–",
      n: a.length,
      omzet: jumlah(a, (r) => r.jual),
      akhir: a[a.length - 1].tgl,
    }))
    .sort((a, b) => b.omzet - a.omzet);
  const tier = TIER.map((t) => {
    const a = s.filter((r) => r.tier === t);
    return {
      t,
      n: a.length,
      pelanggan: banyakPelanggan(a),
      omzet: jumlah(a, (r) => r.jual),
      laba: jumlah(a, (r) => r.laba),
    };
  });

  return (
    <>
      <div className="row k4">
        <Kpi
          label="Pelanggan aktif"
          nilai={ulang.aktif}
          ket={"Bertransaksi dalam 30 hari s.d. " + tanggalPanjang(hasil.B)}
        />
        <Kpi
          label="Repeat order rate"
          nilai={persen(ulang.rate)}
          ket={`${ulang.ulang} pelanggan ≥ 2 transaksi · target ≥ 50%`}
        />
        <Kpi label="Pelanggan bertransaksi" nilai={pelanggan.length} ket="Sepanjang periode" />
        <Kpi
          label="Omzet per pelanggan"
          nilai={pelanggan.length ? rp(omzet / pelanggan.length) : "–"}
          ket="Rata-rata sepanjang periode"
        />
      </div>
      <div className="row w11">
        <Kartu judul="Omzet per tier" sumber="mart_repeat_order">
          {data.has.tier ? (
            <>
              <Batang
                warna="y"
                format={rp}
                isi={tier.map((x) => ({
                  label: x.t,
                  v: x.omzet,
                  tip: `Omzet ${rp(x.omzet)}\nLaba ${rp(x.laba)}\n${x.n} transaksi`,
                }))}
              />
              <div className="scroll" style={{ marginTop: 16 }}>
                <Tabel
                  judul={["Tier", "Pelanggan", "Trx", "Laba", "Margin", "Acuan"]}
                  baris={tier.map((x) => [
                    x.t,
                    x.pelanggan,
                    x.n,
                    rp(x.laba),
                    x.omzet ? persen(x.laba / x.omzet, 2) : "–",
                    persen(MARGIN[x.t]),
                  ])}
                  rata="-nnnnn"
                />
              </div>
            </>
          ) : (
            <Kosong>Data yang dimuat tidak memiliki kolom tier.</Kosong>
          )}
        </Kartu>
        <Kartu judul="Kohort bulan daftar" sumber="mart_repeat_order">
          <Kohort />
        </Kartu>
      </div>
      <Kartu judul="Pelanggan dengan omzet tertinggi" sumber="mart_repeat_order · nomor tersamar">
        <div className="scroll">
          <Tabel
            judul={["ID pelanggan", "Nomor WA", "Tier", "Transaksi", "Omzet", "Transaksi terakhir"]}
            baris={pelanggan.slice(0, 8).map((p) => [p.id, p.wa, p.tier, p.n, rp(p.omzet), tanggalPanjang(p.akhir)])}
            rata="---nnn"
          />
        </div>
      </Kartu>
    </>
  );
}

function Kohort() {
  const { data, hasil } = useDashboard();
  const mulai = batas(data)[0].slice(0, 7);
  const akhir = hasil.B.slice(0, 7);
  const kohort = [
    ...kelompok(
      sukses(hasil.dim).filter((r) => r.daftar && r.tgl <= hasil.B),
      (r) => r.daftar!.slice(0, 7),
    ),
  ]
    .filter(([m]) => m >= mulai)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  if (!kohort.length) return <Kosong>Kohort membutuhkan kolom tanggal daftar.</Kosong>;

  const kolom = daftarBulan(mulai, akhir).map((_, i) => i);
  return (
    <>
      <p className="sub" style={{ margin: "0 0 8px" }}>
        Persentase pelanggan yang bertransaksi pada bulan ke-n sejak mendaftar
      </p>
      <div className="scroll">
        <table className="koh">
          <thead>
            <tr>
              <th>Daftar</th>
              <th className="n">Plg</th>
              {kolom.map((i) => (
                <th key={i} style={{ textAlign: "center" }}>
                  B+{i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {kohort.map(([m, a]) => {
              const total = banyakPelanggan(a);
              return (
                <tr key={m}>
                  <td style={{ whiteSpace: "nowrap" }}>{bulanTahun(m)}</td>
                  <td className="n">{total}</td>
                  {kolom.map((i) => {
                    const t = tambahBulan(m, i);
                    if (t > akhir)
                      return (
                        <td key={i} className="h">
                          –
                        </td>
                      );
                    const q = banyakPelanggan(a.filter((r) => r.tgl.slice(0, 7) === t)) / total;
                    return (
                      <td
                        key={i}
                        className="h"
                        tabIndex={0}
                        data-tip={`Daftar ${bulanTahun(m)}\n${persen(q, 0)} bertransaksi di ${bulanTahun(t)}`}
                        style={{
                          background: `color-mix(in oklab,var(--y) ${Math.round(q * 85)}%,var(--track))`,
                          color: q > 0.6 ? "#17170f" : undefined,
                        }}
                      >
                        {persen(q, 0)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
