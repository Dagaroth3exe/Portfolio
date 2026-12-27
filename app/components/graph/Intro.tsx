"use client";

import { useEffect, useRef } from "react";
import { Pen, readFonts } from "../../lib/sketch/core";
import { drawFilm, FILM_LENGTH, filmSound } from "../../lib/v8/film";
import { V8 } from "../../lib/v8/render";
import { EngineSound, fetchSound } from "../../lib/v8/sound";

/**
 * Plays the V8 over the home page, once per browser session. The inline script
 * in layout.tsx decides whether it plays (it adds `v8-on` before the first
 * paint); removing that class hands over to the page. Any key, a scroll or the
 * button skips it.
 */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const listen = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const page = document.documentElement;
    const el = root.current;
    const ctx = overlay.current?.getContext("2d");
    if (!page.classList.contains("v8-on") || !el || !ctx || !engine.current) return;

    // Made here rather than in JSX: a disposed WebGL canvas cannot be used again
    const canvas = document.createElement("canvas");
    engine.current.append(canvas);
    let raf = 0;
    let leaving = 0;
    let v8: V8 | null = null;
    let sound: EngineSound | null = null;
    let cranked = false;
    // Browsers only allow sound after a click, so it cannot simply start by itself
    const unmute = () => {
      if (sound) return;
      sound = new EngineSound();
      if (listen.current) listen.current.style.visibility = "hidden";
    };
    const mute = () => {
      sound?.close();
      sound = null;
    };

    const end = () => {
      cancelAnimationFrame(raf);
      if (leaving) return;
      try {
        sessionStorage.setItem("v8", "seen");
      } catch {
        // Storage is blocked: the intro will simply play again next time
      }
      mute();
      el.classList.add("is-leaving");
      page.classList.remove("v8-on");
      leaving = window.setTimeout(() => {
        el.classList.remove("is-leaving");
        v8?.dispose();
        canvas.remove();
      }, 500);
    };

    let start = 0;
    let last = 0;
    let slow = 0;
    const frame = (now: number) => {
      // The clock starts after the first frame, which also builds the engine
      if (!v8) {
        v8 = new V8(canvas);
        if (v8.dead) return end();
        readFonts();
      }
      const t = start ? (now - start) / 1000 : 0;
      if (t >= FILM_LENGTH || !page.classList.contains("v8-on")) return end();
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const c = ctx.canvas;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawFilm(v8, new Pen(ctx, w, h, t, Math.floor(t * 7)));
      const s = filmSound(t);
      sound?.set(s.revs, s.load, s.on);
      if (sound && s.starter && !cranked) cranked = sound.crank();
      if (start) {
        v8.pace(now - last);
        // A slide show is worse than no intro: if this machine cannot keep up, go straight to the page
        const ms = now - last;
        slow = ms > 250 ? slow + 4 : ms > 110 && v8.scale === 1 ? slow + 1 : 0;
        if (slow > 12) return end();
      } else start = performance.now();
      last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const button = skip.current;
    const ears = listen.current;
    button?.addEventListener("click", end);
    ears?.addEventListener("click", unmute);
    window.addEventListener("keydown", end);
    window.addEventListener("wheel", end, { passive: true });
    window.addEventListener("touchmove", end, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(leaving);
      mute();
      el.classList.remove("is-leaving");
      v8?.dispose();
      canvas.remove();
      button?.removeEventListener("click", end);
      ears?.removeEventListener("click", unmute);
      window.removeEventListener("keydown", end);
      window.removeEventListener("wheel", end);
      window.removeEventListener("touchmove", end);
    };
  }, []);

  return (
    <div ref={root} className="v8-intro">
      <div ref={engine} aria-hidden="true" />
      <canvas ref={overlay} aria-hidden="true" />
      <div className="v8-keys">
        <button ref={listen} type="button" className="key key--raised" onPointerEnter={fetchSound} onFocus={fetchSound}>
          Sound on
        </button>
        <button ref={skip} type="button" className="key key--raised">
          Skip intro
        </button>
      </div>
    </div>
  );
}
