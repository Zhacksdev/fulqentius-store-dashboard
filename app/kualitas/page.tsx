"use client";

import { Kartu, Kpi, Lencana, Tabel } from "@/components/kartu";
import { useDashboard } from "@/components/penyedia";
import { tanggalPanjang } from "@/lib/format";
import { aturanKualitas, DIMENSI, type Dimensi } from "@/lib/kualitas";

export default function Kualitas() {
  const { data } = useDashboard();
  const aturan = aturanKualitas(data);

  return (
    <>
      <div className="row k4">
        {(Object.keys(DIMENSI) as Dimensi[]).map((d) => {
          const terukur = aturan.filter((x) => x.dimensi === d && x.skor !== null);
          if (!terukur.length)
            return <Kpi key={d} label={DIMENSI[d].nama} nilai="Belum terukur" ket={DIMENSI[d].perlu} belum />;
          const terendah = terukur.reduce((a, x) => (x.skor! < a.skor! ? x : a));
          return <Kpi key={d} label={DIMENSI[d].nama} nilai={terendah.teksSkor} ket={"Terendah: " + terendah.kode} />;
        })}
        {data.asli ? (
          <Kpi
            label="Baris karantina"
            nilai={data.kar.length}
            ket={`Dari ${data.raw} baris, tidak dihitung dalam KPI`}
            lebar
          />
        ) : (
          <Kpi
            label="Baris karantina"
            nilai="Belum berjalan"
            ket="Terisi setelah ELT memeriksa DQ-01 s.d. DQ-16"
            belum
            lebar
          />
        )}
      </div>
      <div className="row">
        <Kartu judul="Skor per aturan kualitas" sumber={data.asli ? "mart_kualitas_data" : "Tabel 12.4"} laporan>
          <div className="scroll">
            <Tabel
              judul={["Aturan", "Isi aturan", "Skor", "Target", "Status", "Temuan"]}
              baris={aturan.map((x) => [
                <span key="kode" style={{ whiteSpace: "nowrap" }}>
                  {x.kode}
                </span>,
                x.isi,
                x.teksSkor,
                x.target,
                x.memenuhi === null ? (
                  <Lencana key="status">Belum terukur</Lencana>
                ) : (
                  <Lencana key="status" jenis={x.memenuhi ? "ok" : "no"}>
                    {x.memenuhi ? "Memenuhi" : "Belum memenuhi"}
                  </Lencana>
                ),
                x.temuan,
              ])}
              rata="--nn--"
            />
          </div>
        </Kartu>
        {data.kar.length > 0 && (
          <Kartu judul="Isi karantina" sumber="karantina_kualitas">
            <div className="scroll tall">
              <Tabel
                judul={["Invoice", "Aturan", "Tanggal"]}
                baris={data.kar.map((x) => [x.inv, x.dq, x.tgl ? tanggalPanjang(x.tgl) : "–"])}
              />
            </div>
          </Kartu>
        )}
      </div>
    </>
  );
}
