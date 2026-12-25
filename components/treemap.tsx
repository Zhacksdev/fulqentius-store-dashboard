"use client";

import { jumlah } from "@/lib/format";
import { useLebar } from "./grafik";

export type Petak = { nama: string; v: number; ket: string; tip: string };
type Posisi = Petak & { x: number; y: number; w: number; h: number };

const TINGGI = 340;

/** Treemap squarified: petak disusun baris demi baris agar mendekati persegi. */
function susun(isi: Petak[], W: number, H: number): Posisi[] {
  const total = jumlah(isi, (i) => i.v);
  let sisa = isi.map((i) => ({ ...i, luas: (i.v / total) * W * H }));
  const hasil: Posisi[] = [];
  let x = 0,
    y = 0,
    w = W,
    h = H;
  while (sisa.length) {
    const sisi = Math.min(w, h);
    const terburuk = (r: typeof sisa) => {
      const s = jumlah(r, (i) => i.luas);
      return Math.max(...r.map((i) => Math.max((sisi * sisi * i.luas) / s / s, (s * s) / (sisi * sisi * i.luas))));
    };
    let n = 1;
    while (n < sisa.length && terburuk(sisa.slice(0, n + 1)) <= terburuk(sisa.slice(0, n))) n++;
    const baris = sisa.slice(0, n);
    const tebal = jumlah(baris, (i) => i.luas) / sisi;
    let geser = 0;
    for (const { luas, ...i } of baris) {
      const p = luas / tebal;
      hasil.push(w >= h ? { ...i, x, y: y + geser, w: tebal, h: p } : { ...i, x: x + geser, y, w: p, h: tebal });
      geser += p;
    }
    if (w >= h) {
      x += tebal;
      w -= tebal;
    } else {
      y += tebal;
      h -= tebal;
    }
    sisa = sisa.slice(n);
  }
  return hasil;
}

export function Treemap({ isi }: { isi: Petak[] }) {
  const [ref, lebar] = useLebar<HTMLDivElement>();
  return (
    <div className="tree" ref={ref}>
      {lebar > 0 &&
        susun(isi, lebar, TINGGI).map((t) => (
          <div key={t.nama} tabIndex={0} data-tip={t.tip} style={{ left: t.x, top: t.y, width: t.w, height: t.h }}>
            {/* petak kecil tidak diberi teks; isinya tetap ada di tooltip dan tabel */}
            <div style={t.w < 96 || t.h < 62 ? { fontSize: 0, padding: 0, borderRadius: 7 } : undefined}>
              <b>{t.nama}</b>
              {t.ket}
            </div>
          </div>
        ))}
    </div>
  );
}
