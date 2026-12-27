import { clamp, INK, lerp, MAT, Pen, RED, seg, TAU, type V3 } from "../sketch/core";
import { mP, mX, orbit, va, vk, vl, vn, vx } from "./math";
import { BL, BR, CYL, ORDER, phase, pinHeight, PINS, pinX, ROD, THROW } from "./parts";
import { V8 } from "./render";

/** Crank speed through the film, in radians a second. */
const speed = (t: number) =>
  t < 1.1
    ? 1.3
    : t < 1.55
      ? 4 + 2.5 * Math.sin(t * 24) // the starter motor
      : t < 4
        ? lerp(8, 19, seg(t, 1.55, 3.9))
        : t < 4.6
          ? lerp(19, 6, seg(t, 4, 4.6))
          : lerp(6, 0, seg(t, 4.6, 5.45));

/** What the engine sounds like it is doing: r/min and throttle. The motion is slowed down, the note is not. */
export const filmSound = (t: number) => {
  const pull = clamp((speed(t) - 6) / 13, 0, 1);
  return {
    revs: lerp(900, 5800, pull) * (1 - seg(t, 4.7, 5.4)),
    load: pull,
    starter: t > 0.45 && t < 0.95,
    on: t > 1.5 && t < 5.35,
  };
};

/** Piston one reaches the top of its stroke, filling the screen. */
const STOP = 5.45;
export const FILM_LENGTH = 5.6;

/** Crank angle at time t: the speed summed up, then offset so that piston one is at the top at STOP. */
const angle = (() => {
  const steps = 545;
  const sum = [0];
  for (let i = 1; i <= steps; i++) sum.push(sum[i - 1] + speed((i - 0.5) / 100) / 100);
  return (t: number) => {
    const x = clamp(t / STOP, 0, 1) * steps;
    const i = Math.min(steps - 1, Math.floor(x));
    return BL + 4 * TAU + lerp(sum[i], sum[i + 1], x - i) - sum[steps];
  };
})();

/** time, yaw, pitch, distance, target x y z */
const CAMERA = [
  [0, 0.95, 0.32, 25, 0, 1.5, 0],
  [1.35, 0.8, 0.3, 14.5, 0, 1.1, 0],
  [2.5, 1.12, 0.2, 8.6, 0.5, 1.2, 0.3],
  [3.5, 0.42, -0.02, 7.4, 1.1, 0.9, 0],
  [4.3, 0.6, 0.42, 9.5, 1.1, 1.6, 0.6],
];
function camera(t: number) {
  const last = CAMERA.length - 1;
  if (t >= CAMERA[last][0]) return CAMERA[last].slice(1);
  const i = CAMERA.findIndex((_, j) => t < CAMERA[j + 1][0]);
  const key = (j: number) => CAMERA[clamp(j, 0, last)];
  const s = (t - key(i)[0]) / (key(i + 1)[0] - key(i)[0]);
  return key(i)
    .map((b, n) => {
      const [a, c, d] = [key(i - 1)[n], key(i + 1)[n], key(i + 2)[n]];
      return 0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s * s * s);
    })
    .slice(1);
}

const ease = (t: number, a: number, b: number) => 1 - (1 - clamp((t - a) / (b - a), 0, 1)) ** 3;

/** Little stars where the plugs are firing. */
export function sparkMarks(p: Pen, v8: V8, size = 1) {
  for (const { at, k } of v8.sparks) {
    const [x, y, depth] = v8.project(at);
    if (depth <= 0) continue;
    const s = (11 / depth) * size;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + k * 3;
      const r = (8 + 22 * (1 - k)) * s;
      const [c, d] = [Math.cos(a), Math.sin(a)];
      p.line(x + c * r * 0.4, y + d * r * 0.4, x + c * r, y + d * r, i % 2 ? "#fff" : "#ffd9a0", 2.2 * k + 0.4);
    }
  }
}

/** A paper tag at (x, y) pointing at `to`. */
export function tag(p: Pen, words: string, to: V3, x: number, y: number, k: number) {
  if (k <= 0) return;
  const c = p.c;
  c.save();
  c.globalAlpha = k;
  const w = words.length * 9 + 24;
  const from = x < to[0] ? x + w : x;
  const [tx, ty] = [lerp(from, to[0], k), lerp(y, to[1], k)];
  p.line(from, y, tx, ty, "#fff", 4.5);
  p.line(from, y, tx, ty, INK, 1.7);
  p.dot(tx, ty, 4.5, "#fff");
  p.dot(tx, ty, 3, RED);
  p.poly(
    [
      [x, y - 16],
      [x + w, y - 16],
      [x + w, y + 16],
      [x, y + 16],
    ],
    { fill: "#fff", stroke: INK, lw: 1.5, amp: 0.5 },
  );
  p.plain(words, x + w / 2, y + 1, INK, 19, "center");
  c.restore();
}

/**
 * One frame of the intro: the V8 assembles, fires and revs, then the camera
 * drops down bore one and the piston comes up carrying the page's own grid.
 */
export function drawFilm(v8: V8, p: Pen) {
  const { t, w, h } = p;
  const phi = angle(t);
  const [yaw, pitch, dist, ...at] = camera(t);
  const narrow = w < 700;
  const orbiting = orbit(yaw, pitch, dist * Math.max(1, (narrow ? 1.12 : 1.5) / (w / h)), at);

  // Straight down the first bore, far enough off that the crown just covers the screen at the top of the stroke
  const bore: V3 = [0, Math.cos(BL), Math.sin(BL)];
  const up: V3 = [0, Math.sin(BL), -Math.cos(BL)];
  const right = vn(vx(vk(bore, -1), up));
  const fov = 0.6;
  const scale = Math.hypot(w, h) / 2 / 0.44;
  const top = THROW + ROD + 0.32;
  const onBore = (y: number) => va([CYL[0].x, 0, 0], vk(bore, y));
  const above = onBore(lerp(8.5, top + h / 2 / Math.tan(fov / 2) / scale, seg(t, 4.75, STOP)));
  const dive = seg(t, 4.25, 4.95);
  const shake = t < 4.3 ? 0.03 * (speed(t) / 19) ** 2 : 0;

  v8.render(
    {
      phi,
      t,
      fov,
      eye: va(vl(orbiting, above, dive), [p.r() * shake, p.r() * shake, p.r() * shake]),
      target: vl(at, onBore(top), dive),
      up: vn(vl([0, 1, 0], up, dive)),
      apart: 1 - seg(t, 0.1, 1.35),
      headOff: dive,
      chain: seg(t, 1.1, 1.5),
      gas: clamp((t - 1.55) / 0.2, 0, 1),
      glass: ease(t, 0.5, 1.4) * (1 - seg(t, 4.4, 5)),
      fade: ease(t, 0, 0.35),
      page: { right, up, scale },
      bare: t > 4.6,
    },
    w,
    h,
  );

  if (t > 1.55 && t < 4.7) sparkMarks(p, v8, 1 - seg(t, 4.3, 4.7));
  if (w > 860) {
    const show = (a: number, b: number) => Math.min(ease(t, a, a + 0.35), 1 - seg(t, b, b + 0.2));
    const pin = phi + PINS[1];
    const crank = [pinX(1), THROW * Math.cos(pin), THROW * Math.sin(pin)];
    tag(p, "32 valves", v8.project(mP(mX(BL), [0.6, 2.95, 0.4])), w * 0.72, h * 0.2, show(1.5, 2.9));
    tag(p, "cross-plane crank", v8.project(crank), w * 0.09, h * 0.72, show(1.7, 3));
    tag(p, "chain-driven cams", v8.project(mP(mX(BR), [2.88, 3.53, -0.58])), w * 0.72, h * 0.32, show(2.9, 4));
    const crown = onBore(pinHeight(CYL[0], phi) + 0.32);
    tag(p, "one page, on piston 1", v8.project(crown), w * 0.08, h * 0.3, show(3.2, 4.3));
  }

  // Revs, and the firing order lighting up as it happens
  const k = ease(t, 1.5, 1.9) * (1 - seg(t, 4.4, 4.8));
  if (k <= 0) return;
  const c = p.c;
  c.save();
  c.globalAlpha = k;
  const x0 = narrow ? 24 : clamp(w * 0.0695, 16, 100) + 8;
  const y0 = h - (narrow ? 116 : 52);
  const cell = narrow ? 30 : 38;
  const firing = CYL.find((cyl) => phase(cyl, phi) < 90)?.n;
  const revs = Math.round(lerp(90, 580, clamp((speed(t) - 6) / 13, 0, 1))) * 10;
  const plate = (x: number, y: number, pw: number, ph: number, fill: string) =>
    p.poly(
      [
        [x, y],
        [x + pw, y],
        [x + pw, y + ph],
        [x, y + ph],
      ],
      { fill, stroke: INK, lw: 1.5, amp: 0.5 },
    );
  plate(x0 - 8, y0 - 70, 144, 36, MAT);
  p.plain(`${revs} r/min`, x0 + 64, y0 - 51, "#fff", 24, "center");
  ORDER.forEach((n, i) => {
    const on = n === firing;
    plate(x0 + i * cell, y0 - 20, cell - 6, 38, on ? RED : "#fff");
    p.plain(`${n}`, x0 + i * cell + (cell - 6) / 2, y0, on ? "#fff" : INK, 20, "center");
  });
  c.restore();
}
