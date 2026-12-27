"use client";

import { useEffect, useRef } from "react";
import { clamp, type Figure, Pen, readFonts, type V2 } from "../../lib/sketch/core";

/**
 * Runs one hand-drawn figure on a canvas. It draws only while on screen (and,
 * for figures with a `period`, only while its container is visible), and with
 * reduced motion it draws a single finished frame that updates on input.
 *
 * `make` must be a stable reference: it is called once per mount.
 */
export default function SketchCanvas({
  make,
  label,
  className = "",
  drag = false,
}: {
  make: () => Figure;
  label: string;
  className?: string;
  /** Dragging rotates the figure. */
  drag?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const figure = make();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const page = el.closest(".mat");
    readFonts();

    let raf = 0;
    let onScreen = false;
    let last = performance.now();
    let born: number | null = null;
    let shownAt: number | null = null;
    let runs = -1;
    let pointer: V2 | null = null;
    let win: V2 | null = null;
    let down: { x: number; y: number; at: V2 } | null = null;
    let yaw = 0;
    let pitch = 0;

    const draw = () => {
      // Hold everything until the intro has finished, so the name starts drawing when it can be seen
      if (document.documentElement.classList.contains("v8-on")) return;
      const now = performance.now();
      const still = mq.matches;
      const dt = still ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) {
        shownAt = null;
        return;
      }
      let t = still ? 6 : now / 1000;
      born ??= t;
      const age = still ? 99 : t - born;
      if (figure.period && !still) {
        // Hover previews start from their first step each time, and move on to the next example
        if (Number(getComputedStyle(el.parentElement!).opacity) < 0.02) {
          shownAt = null;
          return;
        }
        if (shownAt === null) {
          shownAt = t;
          runs++;
        }
        t = t - shownAt + runs * figure.period;
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const box = el.getBoundingClientRect();
      const origin = page?.getBoundingClientRect();
      figure.draw(new Pen(ctx, w, h, t, still ? 0 : Math.floor(t * 5) % 4), {
        dt,
        age,
        still,
        yaw,
        pitch,
        pointer,
        gaze: win && [win[0] - box.left - box.width / 2, win[1] - box.top - box.height / 2],
        snap: origin ? [toGrid(box.left - origin.left), toGrid(box.top - origin.top)] : [0, 0],
      });
    };

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (mq.matches) draw();
      else if (onScreen) loop();
    };
    /** With reduced motion nothing loops, so input asks for a frame (after React has settled). */
    const nudge = () => {
      if (mq.matches) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        run();
      },
      { rootMargin: "80px" },
    );
    io.observe(el);
    const ro = new ResizeObserver(nudge);
    ro.observe(el);
    mq.addEventListener("change", run);
    document.fonts?.ready.then(nudge);

    const local = (e: PointerEvent): V2 => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const onMove = (e: PointerEvent) => {
      const m = local(e);
      if (down) {
        if (drag) {
          yaw += (m[0] - down.at[0]) * 0.01;
          pitch = clamp(pitch + (m[1] - down.at[1]) * 0.006, -0.5, 0.7);
        }
        down.at = m;
        figure.swipe?.(e.clientX - down.x, false);
      }
      // Touch has no hover, so it must not count as one
      pointer = e.pointerType === "touch" ? null : m;
      nudge();
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, at: local(e) };
      el.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      const moved = Math.hypot(dx, e.clientY - down.y);
      down = null;
      figure.swipe?.(dx, true);
      if (moved < 6) figure.tap?.(...(local(e) as [number, number]), el.clientWidth);
    };
    const onCancel = () => {
      down = null;
      figure.swipe?.(0, true);
    };
    const onLeave = () => {
      pointer = null;
    };
    const onWindow = (e: PointerEvent) => {
      win = [e.clientX, e.clientY];
    };
    // Buttons and other figures can change shared state; redraw the still frame when they do
    window.addEventListener("click", nudge);
    window.addEventListener("pointermove", onWindow, { passive: true });
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", run);
      window.removeEventListener("click", nudge);
      window.removeEventListener("pointermove", onWindow);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [make, drag]);

  return <canvas ref={ref} role="img" aria-label={label} className={`block w-full touch-pan-y ${className}`} />;
}

/** Distance from a page position to the next 10px grid line. */
const toGrid = (v: number) => (10 - (((v % 10) + 10) % 10)) % 10;
