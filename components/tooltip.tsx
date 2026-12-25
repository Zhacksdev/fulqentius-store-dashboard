"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Isi = { teks: string; x: number; y: number };

/** Satu tooltip untuk seluruh halaman; elemen cukup diberi atribut data-tip. */
export function Tooltip() {
  const [isi, setIsi] = useState<Isi | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cari = (e: Event) =>
      e.target instanceof Element ? e.target.closest<HTMLElement | SVGElement>("[data-tip]") : null;
    const gerak = (e: PointerEvent) => {
      const t = cari(e);
      setIsi(t ? { teks: t.dataset.tip ?? "", x: e.clientX, y: e.clientY } : null);
    };
    const fokus = (e: FocusEvent) => {
      const t = cari(e);
      if (!t?.matches(":focus-visible")) return setIsi(null);
      const r = t.getBoundingClientRect();
      setIsi({ teks: t.dataset.tip ?? "", x: r.left + r.width / 2, y: r.top });
    };
    addEventListener("pointermove", gerak);
    addEventListener("focusin", fokus);
    return () => {
      removeEventListener("pointermove", gerak);
      removeEventListener("focusin", fokus);
    };
  }, []);

  // jaga agar tooltip tetap berada di dalam layar
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !isi) return;
    const r = el.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, isi.x + 14)) + "px";
    el.style.top = (isi.y - r.height - 12 < 8 ? isi.y + 16 : isi.y - r.height - 12) + "px";
  }, [isi]);

  return isi ? (
    <div className="tip" role="status" ref={ref}>
      {isi.teks}
    </div>
  ) : null;
}
