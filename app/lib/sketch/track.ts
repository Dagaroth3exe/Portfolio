import { lerp, type V3 } from "./core";

type Track = { points: V3[]; heading: number[]; speed: number[]; n: number };

/** The circuit: a closed Catmull-Rom loop, plus heading and corner speed at each sample. */
export const TRACK: Track = (() => {
  const c = [
    [-3, -1.3],
    [-1, -1.75],
    [1.6, -1.6],
    [3.1, -1.1],
    [3.3, 0],
    [2.3, 0.55],
    [1.3, 0.05],
    [0.45, 0.55],
    [1, 1.45],
    [-0.3, 1.8],
    [-1.3, 0.9],
    [-2.3, 1.6],
    [-3.4, 0.9],
    [-3.7, -0.4],
  ];
  const n = 168;
  const spline = (a: number, b: number, d: number, e: number, t: number) =>
    0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  const points = Array.from({ length: n }, (_, i) => {
    const u = (i / n) * c.length;
    const k = Math.floor(u);
    const g = (j: number) => c[(k + j + c.length) % c.length];
    const [x, z] = [0, 1].map((a) => spline(g(-1)[a], g(0)[a], g(1)[a], g(2)[a], u - k));
    return [x, 0.5 + 0.32 * Math.sin(x * 1.1) + 0.16 * Math.cos(z * 2), z];
  });
  const heading = points.map((_, i) => {
    const b = points[(i + 1) % n];
    const a = points[(i - 1 + n) % n];
    return Math.atan2(b[2] - a[2], b[0] - a[0]);
  });
  // Tighter corners are slower; smoothed so the speed trace reads like telemetry
  let speed = points.map((_, i) => 1 / (1 + Math.abs(turn(heading[(i - 2 + n) % n], heading[(i + 2) % n])) * 2.2));
  for (let k = 0; k < 8; k++) speed = speed.map((v, i) => (speed[(i - 1 + n) % n] + 2 * v + speed[(i + 1) % n]) / 4);
  return { points, heading, speed, n };
})();

/** Signed smallest angle from a to b. */
export function turn(a: number, b: number) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

export function sample(arr: number[], s: number) {
  const i = Math.floor(s) % arr.length;
  return lerp(arr[i], arr[(i + 1) % arr.length], s - Math.floor(s));
}

export function samplePoint(s: number): V3 {
  const i = Math.floor(s) % TRACK.n;
  const b = TRACK.points[(i + 1) % TRACK.n];
  return TRACK.points[i].map((v, a) => lerp(v, b[a], s - Math.floor(s)));
}

/** A point k units to the side of the centre line at sample i. */
export function edge(i: number, k: number): V3 {
  const j = (i + TRACK.n) % TRACK.n;
  const [x, y, z] = TRACK.points[j];
  return [x - Math.sin(TRACK.heading[j]) * k, y, z + Math.cos(TRACK.heading[j]) * k];
}
