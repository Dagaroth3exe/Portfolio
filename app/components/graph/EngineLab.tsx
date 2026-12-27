"use client";

import { useEffect, useRef, useState } from "react";
import { engineLab } from "../../lib/content";
import { clamp, lerp, MAT, Pen, readFonts, seg, type V3 } from "../../lib/sketch/core";
import { sparkMarks, tag } from "../../lib/v8/film";
import { mP, mX, orbit, va, vl } from "../../lib/v8/math";
import { BL, BR, CYL, ORDER, phase, pinHeight, PINS, THROW } from "../../lib/v8/parts";
import { V8 } from "../../lib/v8/render";
import { EngineSound, fetchSound } from "../../lib/v8/sound";
import CodeHeading from "./CodeHeading";

type View = "whole" | "front" | "side" | "top" | number;
/** yaw, pitch, distance, target x y z */
type Camera = number[];

const VIEWS: [View, string][] = [
  ["whole", "Whole"],
  ["front", "Front"],
  ["side", "Side"],
  ["top", "Top"],
];

function cameraFor(view: View): Camera {
  if (view === "front") return [0.02, 0.06, 11.5, 0, 1.2, 0];
  if (view === "side") return [Math.PI / 2, 0.08, 12, 0, 1.2, 0];
  if (view === "top") return [0.9, 1.35, 13, 0, 1, 0];
  if (typeof view === "number") {
    const c = CYL[view - 1];
    return [c.s * 1.12, 0.26, 5.6, c.x, Math.cos(c.b) * 1.75, Math.sin(c.b) * 1.75];
  }
  return [0.78, 0.3, 12.6, 0, 1.15, 0];
}

/** Everything the animation loop reads; React state only drives the buttons. */
const START = {
  throttle: 0.2,
  running: true,
  slow: false,
  apart: false,
  names: true,
  block: true,
  gases: true,
  sound: false,
  view: "whole" as View,
};
type Controls = typeof START;

/** Crank speed as drawn, in radians a second, for a throttle position. */
const spinFor = (throttle: number) => lerp(1.6, 17, throttle ** 1.4);
/** And back again: the r/min that a drawn speed stands for, so the sound follows what is seen. */
const revsFor = (spin: number) =>
  spin < 1.6 ? 800 * (spin / 1.6) : lerp(800, 6000, clamp((spin - 1.6) / 15.4, 0, 1) ** (1 / 1.4));

/** The nine named parts and where they are right now. */
function partTags(phi: number, apart: number): [string, V3][] {
  const [one, two] = CYL;
  const left = (k: number): V3 => [0, Math.cos(BL) * k, Math.sin(BL) * k];
  const right = (k: number): V3 => [0, Math.cos(BR) * k, Math.sin(BR) * k];
  const pin = phi + PINS[0];
  const bigEnd: V3 = [one.x, THROW * Math.cos(pin), THROW * Math.sin(pin)];
  const piston = va([one.x, 0, 0], left(pinHeight(one, phi)));
  const [chain, sprocket] = [mP(mX(BR), [2.88, 1.8, -0.35]), mP(mX(BL), [2.74, 3.53, 0.58])];
  return [
    ["piston", va(piston, left(apart * 1.25))],
    ["connecting rod", va(left(apart * 0.55), vl(bigEnd, piston, 0.5))],
    ["crankshaft", [-0.6, 0.1, 0]],
    ["exhaust cam", va(mP(mX(BL), [-1, 3.53, 0.58]), left(apart * 3))],
    ["valve spring", va(mP(mX(BR), [two.x, 2.95, -0.4]), right(apart * 2.4))],
    apart > 0.05 ? ["cam sprocket", va(va(sprocket, left(apart * 3)), [apart * 0.9, 0, 0])] : ["timing chain", chain],
    ["intake trumpet", [-0.6, 3.8 + apart * 2.6, -0.62]],
    ["flywheel", [-2.9 - apart * 1.7, 0.6, 0.5]],
    ["coil and plug", va(mP(mX(BL), [0.6, 3.95, 0]), left(apart * 5))],
  ];
}

function Chip({ on, press, children }: { on: boolean; press: () => void; children: string }) {
  return (
    <button type="button" className="chip-key" aria-pressed={on} onClick={press}>
      {children}
    </button>
  );
}

/** A V8 to play with: rev it, slow it down, take it apart, look into one cylinder. */
export default function EngineLab() {
  const [ui, setUi] = useState<Controls>(START);
  const controls = useRef<Controls>(START);
  const goal = useRef<Camera>(cameraFor("whole"));
  const touched = useRef(false);
  const sound = useRef<EngineSound | null>(null);
  const [broken, setBroken] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const revs = useRef<HTMLSpanElement>(null);
  const order = useRef<HTMLDivElement>(null);
  const strokes = useRef<HTMLOListElement>(null);

  const change = (next: Partial<Controls>) => {
    const now = { ...controls.current, ...next };
    controls.current = now;
    setUi(now);
  };
  const look = (view: View) => {
    goal.current = cameraFor(view);
    touched.current = view !== "whole";
    // One cylinder is worth watching slowly
    change(typeof view === "number" ? { view, slow: true, apart: false } : { view });
  };
  const turn = (yaw: number, pitch: number, zoom = 1) => {
    const g = goal.current;
    touched.current = true;
    goal.current = [g[0] + yaw, clamp(g[1] + pitch, -0.35, 1.4), clamp(g[2] * zoom, 4, 22), ...g.slice(3)];
  };
  const startStop = () => {
    const { running, sound: loud } = controls.current;
    if (!running && loud) sound.current?.crank();
    change({ running: !running });
  };
  const takeApart = () => {
    look("whole");
    change({ apart: !controls.current.apart });
  };
  const toggleSound = () => {
    if (!sound.current) sound.current = new EngineSound();
    change({ sound: !controls.current.sound, running: controls.current.sound ? controls.current.running : true });
  };

  useEffect(() => {
    const box = stage.current;
    const ctx = overlay.current?.getContext("2d");
    if (!box || !ctx) return;
    const canvas = document.createElement("canvas");
    canvas.className = "lab-engine absolute inset-0 h-full w-full";
    canvas.setAttribute("aria-hidden", "true");
    box.prepend(canvas);
    const v8 = new V8(canvas);
    if (v8.dead) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only known once the canvas exists
      setBroken(true);
      canvas.remove();
      return;
    }
    readFonts();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      controls.current = { ...controls.current, running: false };
      setUi(controls.current);
    }

    // People come here to press things, and Sound is one of them
    const early = setTimeout(fetchSound, 2500);

    let raf = 0;
    let last = 0;
    let clock = 0;
    let phi = 1;
    let spin = 0;
    let apart = 0;
    let names = 0;
    let glass = 1;
    let gas = 1;
    let shown = -1;
    let firing = 0;
    let stroke = -1;
    const begun: number[] = [];
    const cam = [...goal.current];

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const ms = last ? now - last : 16;
      last = now;
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      const calm = mq.matches;
      const dt = Math.min(0.05, ms / 1000);
      const s = controls.current;
      const near = (from: number, to: number, pace: number) => (calm ? to : lerp(from, to, Math.min(1, dt * pace)));

      if (s.running) clock += dt;
      spin = near(
        spin,
        s.running ? (s.slow ? 0.7 + s.throttle * 1.5 : spinFor(s.throttle)) * (s.apart ? 0.4 : 1) : 0,
        4,
      );
      phi += spin * dt;
      apart = calm ? Number(s.apart) : clamp(apart + (s.apart ? dt : -dt) * 0.9, 0, 1);
      names = near(names, Number(s.names), 6);
      glass = near(glass, Number(s.block), 6);
      gas = near(gas, Number(s.gases), 6);
      if (!touched.current && s.running && !calm) goal.current[0] = 0.78 + 0.35 * Math.sin(clock * 0.16);
      for (let i = 0; i < cam.length; i++) cam[i] = near(cam[i], goal.current[i], 5);

      const x = seg(apart, 0, 1);
      const fit = Math.max(1, (w < 700 ? 1.2 : 1.5) / (w / h));
      const target = [cam[3], cam[4] + x * 0.35, cam[5]];
      v8.render(
        {
          phi,
          t: clock,
          apart: x,
          chain: 1 - x * 4,
          glass,
          gas,
          target,
          eye: orbit(cam[0], cam[1], cam[2] * lerp(1, 1.75, x) * fit, target),
        },
        w,
        h,
      );
      if (spin > 0.1) v8.pace(ms);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const c = ctx.canvas;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const p = new Pen(ctx, w, h, clock, Math.floor(clock * 7));
      p.halo = MAT;
      if (x < 0.1 && gas > 0.5) sparkMarks(p, v8);
      // Names only suit a view of the whole engine, and need room either side of it
      if (names > 0.02 && w > 760 && typeof s.view !== "number") {
        const parts = partTags(phi, x)
          .map(([name, at]) => ({ name, at: v8.project(at) }))
          .sort((a, b) => a.at[0] - b.at[0]);
        for (const [side, group] of [parts.slice(0, 4), parts.slice(4)].entries()) {
          group.sort((a, b) => a.at[1] - b.at[1]);
          // The right-hand column stops above the zoom buttons
          const gap = (h - (side ? 84 : 40)) / group.length;
          group.forEach(({ name, at }, i) =>
            tag(p, name, at, side ? w - name.length * 9 - 26 : 2, 20 + gap * (i + 0.5), names),
          );
        }
      }

      const turning = s.running ? Math.round(lerp(800, 6000, s.throttle) / 50) * 50 : 0;
      if (turning !== shown && revs.current) {
        shown = turning;
        revs.current.textContent = `${turning} r/min`;
      }
      const voice = sound.current;
      const drawnRevs = revsFor(spin);
      voice?.set(s.slow ? Math.min(600, drawnRevs) : drawnRevs, s.running ? s.throttle : 0, s.sound && spin > 0.05);
      if (voice && s.sound) {
        // Half turns since each cylinder's bang: a new one means a stroke has just begun
        const watching = typeof s.view === "number" ? s.view : 0;
        for (const cyl of CYL) {
          const began = Math.floor(phase(cyl, phi) / 180);
          if (began === begun[cyl.n]) continue;
          begun[cyl.n] = began;
          if (began === 0) voice.bang(cyl.n, !watching || watching === cyl.n ? 1 : 0.22);
        }
      }

      const hot = CYL.find((cyl) => phase(cyl, phi) < 90)?.n ?? 0;
      if (hot !== firing) {
        firing = hot;
        for (const el of order.current?.children ?? []) el.toggleAttribute("data-firing", el.id === `cylinder-${hot}`);
      }
      const at = phase(CYL[typeof s.view === "number" ? s.view - 1 : 0], phi);
      const list = strokes.current;
      if (list) {
        // The cycle is counted from the bang; the list starts at intake, as it is taught
        const step = (Math.floor(at / 180) + 2) % 4;
        if (step !== stroke) {
          stroke = step;
          [...list.children].forEach((el, i) => el.toggleAttribute("data-on", i === step));
        }
        list.style.setProperty("--stroke", `${((at % 180) / 180) * 100}%`);
      }
    };
    raf = requestAnimationFrame(frame);

    let down: { x: number; y: number } | null = null;
    const el = ctx.canvas;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const g = goal.current;
      touched.current = true;
      goal.current = [
        g[0] + (e.clientX - down.x) * 0.007,
        clamp(g[1] + (e.clientY - down.y) * 0.005, -0.35, 1.4),
        ...g.slice(2),
      ];
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      down = null;
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(early);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      v8.dispose();
      canvas.remove();
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  const watched = typeof ui.view === "number" ? ui.view : 1;
  return (
    <main id="main" className="column">
      <div className="lab">
        <div ref={stage} className="lab-stage">
          <canvas
            ref={overlay}
            tabIndex={0}
            role="img"
            aria-label="A running V8 engine in three dimensions. Drag, or use the arrow keys, to look round it."
            className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
            onKeyDown={(e) => {
              const move = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[
                e.key
              ];
              if (!move) return;
              e.preventDefault();
              turn(move[0], move[1]);
            }}
          />
          {broken && (
            <p className="absolute inset-0 grid place-items-center text-center text-lg text-white">
              This drawing needs WebGL, which is turned off in this browser.
            </p>
          )}
          <div className="absolute bottom-3 right-1 z-[1] flex gap-2">
            <button type="button" className="chip-key w-11 !px-0" aria-label="Zoom out" onClick={() => turn(0, 0, 1.2)}>
              −
            </button>
            <button
              type="button"
              className="chip-key w-11 !px-0"
              aria-label="Zoom in"
              onClick={() => turn(0, 0, 1 / 1.2)}
            >
              +
            </button>
          </div>
        </div>

        <section className="sheet lab-panel" aria-labelledby="lab-title">
          <div>
            <h1 className="sr-only">{engineLab.title}</h1>
            <CodeHeading id="lab-title" subject="v8" call=".run()" />
            <p className="text-[17px] leading-[26px]">{engineLab.intro}</p>
          </div>

          <div>
            <label htmlFor="throttle" className="lab-label">
              <span>throttle</span>
              <span ref={revs} className="text-[var(--fg)]" />
            </label>
            <input
              id="throttle"
              type="range"
              min={0}
              max={100}
              value={Math.round(ui.throttle * 100)}
              onChange={(e) => change({ throttle: Number(e.target.value) / 100, running: true })}
              className="lab-throttle"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="chip-key" onClick={startStop}>
                {ui.running ? "Stop" : "Start"}
              </button>
              <Chip on={ui.slow} press={() => change({ slow: !ui.slow })}>
                Slow motion
              </Chip>
              <Chip on={ui.sound} press={toggleSound}>
                Sound
              </Chip>
              <Chip on={ui.apart} press={takeApart}>
                Take it apart
              </Chip>
            </div>
            {ui.sound && <p className="mt-1.5 text-[15px] leading-[22px]">{engineLab.sound}</p>}
          </div>

          <div role="group" aria-labelledby="lab-view">
            <p id="lab-view" className="lab-label">
              look from
            </p>
            <div className="flex flex-wrap gap-2">
              {VIEWS.map(([view, label]) => (
                <Chip key={label} on={ui.view === view} press={() => look(view)}>
                  {label}
                </Chip>
              ))}
            </div>
          </div>

          <div role="group" aria-labelledby="lab-show">
            <p id="lab-show" className="lab-label">
              show
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="contents max-lg:hidden">
                <Chip on={ui.names} press={() => change({ names: !ui.names })}>
                  Names
                </Chip>
              </span>
              <Chip on={ui.block} press={() => change({ block: !ui.block })}>
                Engine block
              </Chip>
              <Chip on={ui.gases} press={() => change({ gases: !ui.gases })}>
                Gases
              </Chip>
            </div>
          </div>

          <div role="group" aria-labelledby="lab-order">
            <p id="lab-order" className="lab-label">
              firing order: tap one to watch
            </p>
            <div ref={order} className="grid grid-cols-8 gap-1.5">
              {ORDER.map((n) => (
                <button
                  key={n}
                  id={`cylinder-${n}`}
                  type="button"
                  className="chip-key lab-cylinder"
                  aria-label={`Watch cylinder ${n}`}
                  aria-pressed={ui.view === n}
                  onClick={() => look(ui.view === n ? "whole" : n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="lab-label">cylinder {watched} right now</p>
            <ol ref={strokes} className="lab-strokes">
              {engineLab.strokes.map((s) => (
                <li key={s.name} style={{ "--gas": s.color } as React.CSSProperties}>
                  <strong>{s.name}</strong> {s.text}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </main>
  );
}
