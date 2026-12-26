import {
  box,
  cam,
  clamp,
  DARK_GREENS,
  DARKS,
  type Face,
  type Figure,
  ground,
  GRN,
  INK,
  INKS,
  paint,
  Pen,
  PENCIL,
  PAPER,
  RED,
  REDS,
  type SolidStyle,
  spinY,
  type V2,
  type V3,
} from "./core";
import { createAgent } from "./agent";
import { createAutomations } from "./automations";
import { createEngine } from "./engine";
import { createEvals } from "./evals";
import { createJapan } from "./japan";
import { createMotion } from "./motion";
import { createRace } from "./race";
import { createTorus } from "./torus";
import { Store } from "./store";
import { edge, samplePoint, TRACK } from "./track";

const FIGURES = {
  race: createRace,
  engine: createEngine,
  japan: createJapan,
  evals: createEvals,
  motion: createMotion,
  torus: createTorus,
  automations: createAutomations,
  agent: createAgent,
};
export type InterestFigure = keyof typeof FIGURES;

/** Seconds each interest stays up while the carousel is playing. */
const HOLD = 6.5;

/** Shared state for the circuit, the carousel and the buttons: which interest is up, and is it playing. */
export class Lap {
  readonly selected = new Store(0);
  readonly playing = new Store(true);
  private elapsed = 0;

  constructor(private items: { figure: InterestFigure; label: string }[]) {}

  go = (i: number) => {
    const n = this.items.length;
    this.elapsed = 0;
    this.selected.set((i + n) % n);
  };
  next = () => this.go(this.selected.get() + 1);
  back = () => this.go(this.selected.get() - 1);
  toggle = () => {
    this.elapsed = 0;
    this.playing.set(!this.playing.get());
  };

  /** The circuit, with one numbered turn per interest and the car driving to the current one. */
  circuit = (): Figure => {
    const n = this.items.length;
    const N = TRACK.n;
    const marker = (i: number) => (i * Math.floor(N / n) + 9) % N;
    let s: number | null = null;
    let hits: V3[] = [];
    return {
      tap: (x, y) => {
        const d = hits.map((h) => Math.hypot(h[0] - x, h[1] - y));
        const i = d.indexOf(Math.min(...d));
        if (d[i] < 70) this.go(i);
      },
      draw: (p, f) => {
        const sel = this.selected.get();
        const yaw = -0.2 + f.yaw + (f.still ? 0 : 0.05 * Math.sin(p.t * 0.3));
        const P = cam(yaw, 0.82 + f.pitch * 0.5, Math.min(p.w / 8.9, p.h / 4.9), p.w / 2, p.h * 0.53);
        p.amp = 0.5;

        // Drive the short way round, slowing into the turn
        const goal = marker(sel);
        if (s === null || f.still) s = goal;
        const gap = shortest(goal - s, N);
        s = wrap(s + Math.sign(gap) * Math.min(Math.abs(gap), f.dt * (8 + Math.abs(gap) * 2.4)), N);

        ground(P, p, 4, 2.5, 0.5, "rgba(30,107,70,.3)");
        for (let i = 0; i < N; i += 7) {
          const [x, y, z] = TRACK.points[i];
          const a = P([x, y, z]);
          const b = P([x, 0, z]);
          p.line(a[0], a[1], b[0], b[1], PENCIL, 1, [2, 4]);
        }
        const W = 0.19;
        const F: Face[] = [];
        for (let i = 0; i < N; i++) {
          F.push({ p: [edge(i, -W), edge(i + 1, -W), edge(i + 1, W), edge(i, W)], o: { fill: "#fff", amp: 0 } });
          for (const k of [-1, 1])
            F.push({
              p: [edge(i, k * W), edge(i + 1, k * W), edge(i + 1, k * (W + 0.05)), edge(i, k * (W + 0.05))],
              o: { fill: GRN, stroke: GRN, lw: 1, amp: 0.2, bias: 0.01 },
            });
        }
        paint(P, p, F);
        const at = samplePoint(s);
        paint(P, p, car([at[0], at[1] + 0.03, at[2]], TRACK.heading[Math.floor(s)]));

        hits = this.items.map((_, i) => {
          const on = i === sel;
          const [x, y, z] = TRACK.points[marker(i)];
          const pin = P([x, y + (on ? 1.05 : 0.62), z]);
          const base = P([x, y, z]);
          const r = on ? 19 : 15;
          p.line(pin[0], pin[1], base[0], base[1], on ? RED : INK, on ? 2 : 1.3);
          p.dot(pin[0], pin[1], r, on ? RED : PAPER);
          p.style(on ? RED : INK, 1.5);
          p.c.beginPath();
          p.c.arc(pin[0], pin[1], r, 0, Math.PI * 2);
          p.c.stroke();
          p.plain(`${i + 1}`, pin[0], pin[1] + 1, on ? "#fff" : INK, on ? 22 : 18, "center");
          return pin;
        });
      },
    };
  };

  /** The sliding row of cards, one animated figure each. Also keeps time for autoplay, so it pauses off-screen. */
  reel = (): Figure => {
    const n = this.items.length;
    const figures = this.items.map((item) => FIGURES[item.figure]());
    let pos: number | null = null;
    let drag = 0;
    let cardW = 0;
    return {
      swipe: (dx, end) => {
        drag = end ? 0 : dx;
        if (end && Math.abs(dx) > 45) this.go(this.selected.get() - Math.sign(dx));
      },
      tap: (x, _y, w) => {
        const d = x - w / 2;
        if (Math.abs(d) > cardW / 2) this.go(this.selected.get() + Math.sign(d));
      },
      draw: (p, f) => {
        const c = p.c;
        const sel = this.selected.get();
        const playing = this.playing.get() && !f.still;
        const W = (cardW = Math.min(470, p.w * 0.82));
        const H = p.h - 16;
        const pitch = W + (p.w < 600 ? 14 : 30);
        if (pos === null || f.still) pos = sel;
        pos += shortest(sel - pos, n) * Math.min(1, f.dt * 4.6);
        const centre = pos - drag / pitch;

        const cards: { i: number; d: number; x: number }[] = [];
        for (let i = Math.floor(centre) - 3; i <= Math.ceil(centre) + 3; i++) {
          const d = i - centre;
          const x = p.w / 2 + d * pitch;
          if (x + W / 2 > 0 && x - W / 2 < p.w) cards.push({ i, d, x });
        }
        cards.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));

        for (const { i, d, x } of cards) {
          const k = wrap(i, n);
          const away = Math.min(1, Math.abs(d));
          const front = away < 0.5;
          const z = 1 - 0.1 * away;
          c.save();
          c.translate(x - (W * z) / 2, 4 + ((1 - z) * H) / 2);
          c.scale(z, z);
          p.card(0, 0, W, H, { fill: "#fbfcf8", e: 7, r: 6, stroke: front ? GRN : INK, lw: front ? 2 : 1.3 });
          c.beginPath();
          c.roundRect(1, 1, W - 2, H - 2, 6);
          c.clip();

          c.save();
          c.translate(14, 12);
          figures[k].draw(new Pen(c, W - 28, H - 62, p.t + k * 0.7, p.boil), {
            ...f,
            yaw: 0,
            pitch: 0,
            pointer: null,
            age: 99,
            embedded: true,
          });
          c.restore();

          p.plain(`${k + 1}`, 18, H - 24, GRN, 20);
          p.plain(this.items[k].label, 38, H - 24, INK, 22);
          if (away > 0.02) {
            c.fillStyle = `rgba(245,247,241,${0.55 * away})`;
            c.fillRect(0, 0, W, H);
          }
          if (k === sel && playing) {
            c.fillStyle = "#cfdccf";
            c.fillRect(0, H - 6, W, 6);
            c.fillStyle = RED;
            c.fillRect(0, H - 6, W * clamp(this.elapsed / HOLD, 0, 1), 6);
          }
          c.restore();
        }

        // Hovering holds the current card
        if (playing && !f.pointer) {
          this.elapsed += f.dt;
          if (this.elapsed > HOLD) this.next();
        }
      },
    };
  };
}

const wrap = (v: number, n: number) => ((v % n) + n) % n;
/** Signed shortest distance on a loop of length n. */
const shortest = (d: number, n: number) => {
  const w = wrap(d, n);
  return w > n / 2 ? w - n : w;
};

/** The little racing car, about one unit long, facing +x before it is turned by `heading`. */
function car(o: V3, heading: number): Face[] {
  const T = spinY(heading, o);
  const s = 0.95;
  const part = (x: V2, y: V2, z: V2, fills: string[], style: SolidStyle = {}) =>
    box(
      x[0] * s,
      x[1] * s,
      y[0] * s,
      y[1] * s,
      z[0] * s,
      z[1] * s,
      { fills, stroke: INK, lw: 1.2, amp: 0.35, ...style },
      T,
    );
  return [
    ...part([-0.42, 0.36], [0.08, 0.24], [-0.13, 0.13], DARK_GREENS),
    ...part([0.36, 0.66], [0.08, 0.17], [-0.06, 0.06], DARK_GREENS),
    ...part([0.6, 0.72], [0.05, 0.1], [-0.27, 0.27], REDS),
    ...part([-0.58, -0.44], [0.36, 0.43], [-0.24, 0.24], REDS),
    ...part([-0.53, -0.49], [0.2, 0.36], [-0.03, 0.03], INKS),
    ...part([-0.1, 0.06], [0.24, 0.36], [-0.07, 0.07], REDS, { bias: 0.1 }),
    ...[-0.36, 0.38].flatMap((x) =>
      [-0.22, 0.22].flatMap((z) => part([x - 0.12, x + 0.12], [0, 0.22], [z - 0.06, z + 0.06], DARKS)),
    ),
  ];
}
