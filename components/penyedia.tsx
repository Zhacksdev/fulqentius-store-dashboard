"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { dataContoh } from "@/lib/data-contoh";
import { filterAwal, hitung, type Hasil } from "@/lib/hitung";
import { muatBerkas } from "@/lib/impor";
import type { DataOrder, Filter } from "@/lib/tipe";

export type Ukuran = "omzet" | "laba";
export type Butir = "bulan" | "hari";

type Dashboard = {
  data: DataOrder;
  /** data yang tampil saat dashboard dibuka */
  awal: DataOrder;
  filter: Filter;
  hasil: Hasil;
  ukuran: Ukuran;
  butir: Butir;
  galat: string;
  ubahFilter: (f: Partial<Filter>) => void;
  setUkuran: (u: Ukuran) => void;
  setButir: (b: Butir) => void;
  aturUlang: () => void;
  muat: (files: File[]) => Promise<void>;
  pakaiAwal: () => void;
  pakaiContoh: () => void;
};

const Konteks = createContext<Dashboard | null>(null);

export function useDashboard() {
  const d = useContext(Konteks);
  if (!d) throw Error("useDashboard harus dipakai di dalam <Penyedia>");
  return d;
}

/** Menyimpan data dan filter di layout, jadi tetap berlaku saat berpindah halaman. */
export function Penyedia({ dariServer, children }: { dariServer: DataOrder | null; children: ReactNode }) {
  const [awal] = useState(() => dariServer ?? dataContoh());
  const [data, setData] = useState(awal);
  const [filter, setFilter] = useState(() => filterAwal(data));
  const [ukuran, setUkuran] = useState<Ukuran>("omzet");
  const [butir, setButir] = useState<Butir>("bulan");
  const [galat, setGalat] = useState("");
  const hasil = useMemo(() => hitung(data, filter), [data, filter]);

  const pasang = (d: DataOrder) => {
    setData(d);
    setFilter(filterAwal(d));
  };

  return (
    <Konteks.Provider
      value={{
        data,
        awal,
        filter,
        hasil,
        ukuran,
        butir,
        galat,
        ubahFilter: (f) => setFilter((lama) => ({ ...lama, ...f })),
        setUkuran,
        setButir,
        aturUlang: () => {
          setFilter(filterAwal(data));
          setUkuran("omzet");
          setButir("bulan");
        },
        muat: async (files) => {
          setGalat("");
          try {
            pasang(await muatBerkas(files));
          } catch (e) {
            setGalat(e instanceof Error ? e.message : "Berkas tidak dapat dibaca.");
          }
        },
        pakaiAwal: () => {
          setGalat("");
          pasang(awal);
        },
        pakaiContoh: () => {
          setGalat("");
          pasang(dataContoh());
        },
      }}
    >
      {children}
    </Konteks.Provider>
  );
}
