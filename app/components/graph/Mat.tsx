"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The green cutting mat behind every page: printed grid (100px = 1 cm), a
 * ruler down the left edge, and crosshairs that follow the mouse in the gaps
 * between sheets. All decorative.
 */
export default function Mat({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const h = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const [cm, setCm] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCm(Math.floor(el.clientHeight / 100)));
    ro.observe(el);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !h.current || !v.current || !readout.current) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      h.current.style.transform = `translateY(${y}px)`;
      v.current.style.transform = `translateX(${x}px)`;
      readout.current.style.transform = `translate(${x > r.width - 160 ? x - 132 : x + 14}px, ${y + 16}px)`;
      readout.current.textContent = `(${(x / 100).toFixed(1)}, ${(y / 100).toFixed(1)})`;
      readout.current.style.opacity = "1";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={root} className="mat">
      <div className="mat-ruler" aria-hidden="true">
        {Array.from({ length: cm }, (_, i) => (
          <span key={i} style={{ top: (i + 1) * 100 - 9 }}>
            {i + 1}
          </span>
        ))}
      </div>
      <div ref={h} className="mat-cross mat-cross--h" aria-hidden="true" />
      <div ref={v} className="mat-cross mat-cross--v" aria-hidden="true" />
      <span ref={readout} className="mat-readout" aria-hidden="true" />
      {children}
    </div>
  );
}
