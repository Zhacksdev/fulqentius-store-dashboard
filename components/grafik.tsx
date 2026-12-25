"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { singkat } from "@/lib/format";
import type { Warna } from "./kartu";

/** Lebar elemen dalam piksel; 0 sebelum terukur di peramban. */
export function useLebar<T extends Element>() {
  const ref = useRef<T>(null);
  const [lebar, setLebar] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setLebar(el.clientWidth);
    const ro = new ResizeObserver(() => setLebar(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, lebar] as const;
}

export type Titik = { label: string; v: number; tip: string };

type Props = {
  data: Titik[];
  warna: Warna;
  /** kapsul: kolom bulanan dengan garis; garis: garis dengan area; kolom: kolom harian */
  bentuk: "kapsul" | "garis" | "kolom";
  tinggi: number;
  label: string;
  target?: { v: number; label: string };
};

const KIRI = 58;
const KANAN = 14;
const ATAS = 24;
const BAWAH = 28;

/** Jarak garis bantu yang bulat, sekitar tiga sampai empat garis. */
function langkah(maks: number) {
  const dasar = 10 ** Math.floor(Math.log10(maks / 3));
  const k = [1, 2, 2.5, 5, 10].find((x) => maks / (dasar * x) <= 3.6) ?? 10;
  return Math.max(1, dasar * k);
}

/** Satu ukuran per grafik, supaya tidak ada sumbu ganda. */
export function Grafik(p: Props) {
  const [ref, lebar] = useLebar<SVGSVGElement>();
  return (
    <svg className="g" ref={ref} height={p.tinggi} role="img" aria-label={p.label}>
      {lebar - KIRI - KANAN >= 40 && <Isi {...p} lebar={lebar} />}
    </svg>
  );
}

function Isi({ data, warna, bentuk, tinggi, target, lebar }: Props & { lebar: number }) {
  const id = useId().replace(/\W/g, "");
  const n = data.length;
  const pw = lebar - KIRI - KANAN;
  const ph = tinggi - ATAS - BAWAH;
  const maks = Math.max(target?.v ?? 0, ...data.map((d) => d.v), 1);
  const q = langkah(maks);
  const puncak = Math.ceil(maks / q) * q;
  const slot = pw / n;
  const x = (i: number) => KIRI + slot * (i + 0.5);
  const y = (v: number) => ATAS + ph - (v / puncak) * ph;
  const isi = `var(--${warna})`;
  const garis = Array.from({ length: Math.round(puncak / q) + 1 }, (_, i) => i * q);
  const tiap = Math.max(1, Math.ceil(n / (pw / 62)));
  const titik = data.map((d, i) => x(i) + "," + y(d.v)).join(" ");
  const lk = Math.min(48, slot * 0.66);
  const iMaks = data.reduce((a, d, i) => (d.v > data[a].v ? i : a), 0);

  return (
    <>
      {bentuk === "kapsul" && (
        <defs>
          <pattern id={id + "h"} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill="var(--track)" />
            <rect width="1" height="5" fill="var(--hatch)" />
          </pattern>
        </defs>
      )}

      {garis.map((v) => (
        <g key={v}>
          {bentuk !== "kapsul" && <line x1={KIRI} x2={lebar - KANAN} y1={y(v)} y2={y(v)} stroke="var(--line)" />}
          <text x={KIRI - 8} y={y(v) + 4} textAnchor="end">
            {singkat(v)}
          </text>
        </g>
      ))}
      {data.map(
        (d, i) =>
          i % tiap === 0 && (
            <text key={i} x={x(i)} y={tinggi - 6} textAnchor="middle">
              {d.label}
            </text>
          ),
      )}

      {bentuk === "kapsul" &&
        data.map((d, i) => {
          const kotak = { x: x(i) - lk / 2, y: ATAS, width: lk, height: ph, rx: lk / 2 };
          return (
            <g key={i}>
              <clipPath id={`${id}c${i}`}>
                <rect {...kotak} />
              </clipPath>
              <rect {...kotak} fill={`url(#${id}h)`} />
              {d.v > 0 && (
                <rect
                  clipPath={`url(#${id}c${i})`}
                  x={kotak.x}
                  y={y(d.v)}
                  width={lk}
                  height={y(0) - y(d.v)}
                  fill={isi}
                />
              )}
            </g>
          );
        })}
      {bentuk === "garis" && (
        <polygon fill={isi} opacity=".45" points={`${x(0)},${y(0)} ${titik} ${x(n - 1)},${y(0)}`} />
      )}
      {bentuk !== "kolom" && (
        <polyline
          fill="none"
          stroke="var(--stroke)"
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={titik}
        />
      )}
      {target && (
        <>
          <line
            x1={KIRI}
            x2={lebar - KANAN}
            y1={y(target.v)}
            y2={y(target.v)}
            stroke="var(--mut)"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <text x={KIRI + 6} y={y(target.v) - 6}>
            {target.label}
          </text>
        </>
      )}

      {/* area sentuh selebar slot, supaya tooltip mudah dijangkau */}
      {data.map((d, i) => (
        <g key={i} className="slot" tabIndex={n <= 31 ? 0 : undefined} data-tip={d.tip}>
          <rect x={KIRI + slot * i} y={ATAS} width={slot} height={ph} fill="transparent" />
          {bentuk === "kolom" ? (
            d.v > 0 && (
              <Kolom x={x(i)} lebar={Math.min(24, Math.max(2, slot - 2))} atas={y(d.v)} dasar={y(0)} isi={isi} />
            )
          ) : (
            <>
              <line
                className="hv"
                x1={x(i)}
                x2={x(i)}
                y1={ATAS}
                y2={ATAS + ph}
                stroke="var(--stroke)"
                strokeOpacity=".5"
              />
              <circle
                className={n > 12 ? "hv" : undefined}
                cx={x(i)}
                cy={y(d.v)}
                r="5"
                fill="var(--card)"
                stroke="var(--stroke)"
                strokeWidth="3"
              />
            </>
          )}
        </g>
      ))}

      {data[iMaks].v > 0 && (
        <text
          className="v"
          x={x(iMaks)}
          y={y(data[iMaks].v) - 12}
          textAnchor={x(iMaks) > lebar - 70 ? "end" : x(iMaks) < KIRI + 50 ? "start" : "middle"}
        >
          {singkat(data[iMaks].v)}
        </text>
      )}
    </>
  );
}

function Kolom(p: { x: number; lebar: number; atas: number; dasar: number; isi: string }) {
  const h = p.dasar - p.atas;
  const r = Math.min(4, h, p.lebar / 2);
  return (
    <path
      className="bar"
      fill={p.isi}
      d={`M${p.x - p.lebar / 2},${p.dasar}v${-(h - r)}q0,${-r} ${r},${-r}h${p.lebar - 2 * r}q${r},0 ${r},${r}v${h - r}z`}
    />
  );
}
