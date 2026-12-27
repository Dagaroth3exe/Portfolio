import { clamp, lerp, TAU, type V2, type V3 } from "../sketch/core";
import { ALONG, IDENTITY, type Mat, mD, mP, mT, mul, va, vk, vn, vs, vx } from "./math";

type RGB = V3;
type Radius = number | ((k: number) => number);

const hx = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
export const C = {
  paper: hx("#f7f9f3"),
  white: hx("#ffffff"),
  mint: hx("#cfeccf"),
  mid: hx("#8fd0a4"),
  leaf: hx("#4fa86f"),
  deep: hx("#1f6b48"),
  night: hx("#17402f"),
  steel: hx("#dfe7e2"),
  grey: hx("#9db0a5"),
  red: hx("#d24a3c"),
  rose: hx("#f0a99e"),
};
/** Triangles as position, normal, colour: nine numbers a corner. */
export class Mesh {
  readonly v: number[] = [];
  tri(a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3, col: RGB, m: Mat = IDENTITY) {
    for (const [p, n] of [
      [a, na],
      [b, nb],
      [c, nc],
    ]) {
      const P = mP(m, p),
        N = vn(mD(m, n));
      this.v.push(...P, ...N, ...col);
    }
  }
  quad(a: V3, b: V3, c: V3, d: V3, n: V3 | V3[], col: RGB, m?: Mat) {
    const N = (Array.isArray(n[0]) ? n : [n, n, n, n]) as V3[];
    this.tri(a, b, c, N[0], N[1], N[2], col, m);
    this.tri(a, c, d, N[0], N[2], N[3], col, m);
  }
  /* spin a [radius, y] profile round Y */
  lathe(prof: V2[], seg: number, col: RGB, m: Mat = IDENTITY) {
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i],
        [r1, y1] = prof[i + 1],
        l = Math.hypot(r1 - r0, y1 - y0) || 1,
        nr = -(y1 - y0) / l,
        ny = (r1 - r0) / l;
      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * TAU,
          b = ((j + 1) / seg) * TAU,
          A = [Math.cos(a), Math.sin(a)],
          B = [Math.cos(b), Math.sin(b)],
          P = (r: number, y: number, u: V2) => [r * u[0], y, r * u[1]],
          N = (u: V2) => [nr * u[0], ny, nr * u[1]];
        this.quad(P(r0, y0, A), P(r0, y0, B), P(r1, y1, B), P(r1, y1, A), [N(A), N(B), N(B), N(A)], col, m);
      }
    }
    return this;
  }
  cyl(r: number, y0: number, y1: number, seg: number, col: RGB, m?: Mat) {
    return this.lathe(
      [
        [0, y1],
        [r, y1],
        [r, y0],
        [0, y0],
      ],
      seg,
      col,
      m,
    );
  }
  /* push a [y, z] outline along X */
  ext(q: V2[], x0: number, x1: number, col: RGB, m: Mat = IDENTITY) {
    let ar = 0;
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      ar += a[0] * b[1] - b[0] * a[1];
    });
    if (ar < 0) q = [...q].reverse();
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      this.quad([x0, ...a], [x0, ...b], [x1, ...b], [x1, ...a], [0, b[1] - a[1], a[0] - b[0]], col, m);
    });
    for (const t of ears(q)) {
      this.tri([x1, ...q[t[0]]], [x1, ...q[t[1]]], [x1, ...q[t[2]]], [1, 0, 0], [1, 0, 0], [1, 0, 0], col, m);
      this.tri([x0, ...q[t[0]]], [x0, ...q[t[1]]], [x0, ...q[t[2]]], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], col, m);
    }
    return this;
  }
  ring(r0: number, r1: number, x0: number, x1: number, seg: number, col: RGB, m: Mat = IDENTITY, cy = 0, cz = 0) {
    return this.lathe(
      [
        [r0, x0],
        [r0, x1],
        [r1, x1],
        [r1, x0],
        [r0, x0],
      ],
      seg,
      col,
      mul(m, mT(0, cy, cz), ALONG),
    );
  }
  box(a: V3, b: V3, col: RGB, m?: Mat) {
    const [x, y, z] = a,
      [X, Y, Z] = b;
    return this.ext(
      [
        [y, z],
        [Y, z],
        [Y, Z],
        [y, Z],
      ],
      x,
      X,
      col,
      m,
    );
  }
  tube(path: V3[], rad: Radius, seg: number, col: RGB, m?: Mat) {
    let up: V3 = [1, 0, 0];
    let prev: V3[][] | null = null;
    for (const [i, p] of path.entries()) {
      const d = vn(vs(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]));
      let s = vx(d, up);
      if (Math.hypot(...s) < 0.2) s = vx(d, [0, 0, 1]);
      s = vn(s);
      const t = vx(s, d);
      up = vn(t);
      const r = typeof rad === "function" ? rad(i / (path.length - 1)) : rad,
        ring: V3[][] = [];
      for (let j = 0; j <= seg; j++) {
        const a = (j / seg) * TAU,
          n = va(vk(s, Math.cos(a)), vk(t, Math.sin(a)));
        ring.push([va(p, vk(n, r)), n]);
      }
      if (prev)
        for (let j = 0; j < seg; j++)
          this.quad(
            prev[j][0],
            prev[j + 1][0],
            ring[j + 1][0],
            ring[j][0],
            [prev[j][1], prev[j + 1][1], ring[j + 1][1], ring[j][1]],
            col,
            m,
          );
      prev = ring;
    }
    return this;
  }
}
/** Ear clipping: splits an outline into triangles, as index triples. */
function ears(q: V2[]): number[][] {
  const I = q.map((_, i) => i),
    T: number[][] = [],
    cr = (a: V2, b: V2, c: V2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (I.length > 3 && guard++ < 999) {
    for (let i = 0; i < I.length; i++) {
      const a = I[(i + I.length - 1) % I.length],
        b = I[i],
        c = I[(i + 1) % I.length];
      if (cr(q[a], q[b], q[c]) <= 1e-9) continue;
      if (
        I.some(
          (k) =>
            k !== a &&
            k !== b &&
            k !== c &&
            cr(q[a], q[b], q[k]) >= 0 &&
            cr(q[b], q[c], q[k]) >= 0 &&
            cr(q[c], q[a], q[k]) >= 0,
        )
      )
        continue;
      T.push([a, b, c]);
      I.splice(i, 1);
      break;
    }
  }
  T.push([...I]);
  return T.filter((t) => t.length === 3);
}
export const arc = (cy: number, cz: number, r: number, a0: number, a1: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(a0, a1, i / n);
    return [cy + r * Math.cos(a), cz + r * Math.sin(a)];
  });
export function gear(r0: number, r1: number, n: number) {
  const q: V2[] = [];
  for (let i = 0; i < n; i++)
    for (const [f, r] of [
      [0, r0],
      [0.28, r0],
      [0.42, r1],
      [0.72, r1],
      [0.86, r0],
    ]) {
      const a = ((i + f) / n) * TAU;
      q.push([r * Math.cos(a), r * Math.sin(a)]);
    }
  return q;
}
/** A smooth curve through the given points. */
export function curve(p: V3[], n: number) {
  const g = (i: number) => p[clamp(i, 0, p.length - 1)],
    o: V3[] = [];
  for (let i = 0; i < p.length - 1; i++)
    for (let k = 0; k < n / (p.length - 1); k++) {
      const t = k / (n / (p.length - 1)),
        [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      o.push(
        [0, 1, 2].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
        ),
      );
    }
  o.push(p[p.length - 1]);
  return o;
}
