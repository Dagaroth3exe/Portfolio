import { clamp, lerp, TAU, type V2, type V3 } from "../sketch/core";
import { ALONG, mT, mul, mX, PI, RAD, vl } from "./math";
import { arc, C, curve, gear, Mesh } from "./mesh";

/**
 * The engine itself. X runs along the crank (front is +X) and Y is up: a
 * cross-plane crank, two banks at 90 degrees and four valves a cylinder.
 */
/* ---- the numbers ---- */
export const THROW = 0.45,
  ROD = 1.55,
  PITCH = 1.2,
  BL = 45 * RAD,
  BR = -45 * RAD,
  PINS = [0, 90, 270, 180].map((a) => a * RAD),
  ORDER = [1, 8, 4, 3, 6, 5, 7, 2],
  pinX = (k: number) => 1.8 - PITCH * k,
  LEAN = 0.3,
  CAMR = 1.16;
export type Cylinder = { n: number; k: number; b: number; s: number; x: number; fire: number };
/** n: number, k: crank pin, b: bank angle, s: side (+1 left), x: position, fire: crank angle at which it fires. */
export const CYL: Cylinder[] = Array.from({ length: 8 }, (_, i) => {
  const n = i + 1,
    k = i >> 1,
    L = i % 2 === 0;
  return { n, k, b: L ? BL : BR, s: L ? 1 : -1, x: pinX(k) + (L ? 0.13 : -0.13), fire: ORDER.indexOf(n) * 90 * RAD };
});
/** Where a cylinder is in its 720 degree cycle; 0 is top dead centre, firing. */
export const phase = (c: Cylinder, phi: number) => ((((phi - BL - c.fire) / RAD) % 720) + 720) % 720;
/** Valve lift, 0 to 1, around its peak. */
export const lift = (th: number, pk: number) => {
  const d = ((((th - pk + 360) % 720) + 720) % 720) - 360;
  return Math.abs(d) < 120 ? Math.cos(((d / 120) * PI) / 2) ** 2 : 0;
};
export const EXH = 250,
  INT = 470;
/** Distance from the crank to the piston pin along the bore. */
export const pinHeight = (c: Cylinder, phi: number) => {
  const d = phi + PINS[c.k] - c.b;
  return THROW * Math.cos(d) + Math.sqrt(ROD * ROD - (THROW * Math.sin(d)) ** 2);
};
/* ---- the parts ---- */
let built: Record<string, Mesh> | null = null;
/** Every part as triangles, built once and shared. */
export function buildParts() {
  if (built) return built;
  const P: Record<string, Mesh> = {};
  const N = (n: string) => (P[n] = new Mesh());
  {
    const m = N("piston");
    m.lathe(
      [
        [0, 0.32],
        [0.455, 0.32],
        [0.488, 0.3],
        [0.488, 0.25],
        [0.45, 0.25],
        [0.45, 0.215],
        [0.488, 0.215],
        [0.488, 0.175],
        [0.45, 0.175],
        [0.45, 0.14],
        [0.488, 0.14],
        [0.488, 0.1],
        [0.45, 0.1],
        [0.45, 0.055],
        [0.488, 0.055],
        [0.484, -0.12],
        [0.47, -0.3],
        [0.42, -0.3],
        [0.42, 0.0],
      ],
      40,
      C.paper,
    );
    for (const y of [0.232, 0.157, 0.077])
      m.lathe(
        [
          [0.45, y - 0.017],
          [0.497, y - 0.017],
          [0.497, y + 0.017],
          [0.45, y + 0.017],
        ].reverse(),
        40,
        C.grey,
      );
    m.cyl(0.11, -0.5, 0.5, 18, C.steel, ALONG);
    m.ring(0.1, 0.17, -0.489, -0.44, 18, C.mint);
    m.ring(0.1, 0.17, 0.44, 0.489, 18, C.mint);
  }
  {
    const m = N("rod");
    /* pin at the origin, small end up at y=ROD */ m.ring(0.25, 0.365, -0.11, 0.11, 30, C.mid);
    m.ring(0.11, 0.19, -0.1, 0.1, 22, C.mid, undefined, ROD, 0);
    m.ext(
      [
        [0.33, -0.2],
        [0.33, 0.2],
        [ROD - 0.15, 0.115],
        [ROD - 0.15, -0.115],
      ],
      -0.045,
      0.045,
      C.leaf,
    );
    for (const s of [-1, 1])
      m.ext(
        [
          [0.31, s * 0.2],
          [0.31, s * 0.13],
          [ROD - 0.15, s * 0.065],
          [ROD - 0.15, s * 0.12],
        ],
        -0.095,
        0.095,
        C.mid,
      );
    for (const s of [-1, 1]) {
      m.box([-0.08, -0.13, s * 0.38 - 0.06], [0.08, 0.13, s * 0.38 + 0.06], C.mid);
      m.cyl(0.04, -0.25, 0.2, 8, C.steel, mT(0, 0, s * 0.38));
      m.cyl(0.06, -0.21, -0.13, 6, C.steel, mT(0, 0, s * 0.38));
    }
  }
  {
    const m = N("crank");
    const web = [...arc(THROW, 0, 0.34, -1.45, 1.45, 14), ...arc(0, 0, 0.74, 2.02, TAU - 2.02, 20)];
    const xs = [2.45, 1.2, 0, -1.2, -2.45];
    xs.forEach((x, i) => {
      const a = i === 0 || i === 4 ? 0.5 : 0.24;
      m.cyl(0.27, x - a / 2 - 0.06, x + a / 2 + 0.06, 28, C.steel, ALONG);
    });
    PINS.forEach((a, k) => {
      const x = pinX(k),
        R = mX(a);
      m.cyl(0.24, x - 0.27, x + 0.27, 26, C.steel, mul(R, mT(0, THROW, 0), ALONG));
      for (const s of [-1, 1]) {
        m.ext(web, x + s * 0.27, x + s * 0.42, C.leaf, R);
        m.cyl(0.07, x + s * 0.265, x + s * 0.43, 12, C.night, mul(R, mT(0, THROW, 0), ALONG));
      }
    });
    m.cyl(0.16, 2.6, 3.3, 20, C.steel, ALONG);
    m.ext(gear(0.2, 0.25, 18), 2.7, 2.78, C.night);
    m.ext(gear(0.2, 0.25, 18), 2.84, 2.92, C.night);
  }
  {
    const m = N("pulley");
    const p: V2[] = [
      [0, 3.34],
      [0.2, 3.34],
      [0.2, 3.26],
      [0.42, 3.26],
      [0.55, 3.3],
    ];
    for (let i = 0; i < 5; i++) p.push([0.6, 3.28 - i * 0.05], [0.54, 3.255 - i * 0.05]);
    p.push([0.6, 3.03], [0.2, 3.03], [0, 3.03]);
    m.lathe(p, 40, C.deep, ALONG);
    m.cyl(0.1, 3.3, 3.42, 6, C.steel, ALONG);
    for (let i = 0; i < 5; i++) m.cyl(0.05, 3.24, 3.3, 10, C.paper, mul(mX((i / 5) * TAU), mT(0, 0.31, 0), ALONG));
  }
  {
    const m = N("flywheel");
    m.ext(gear(1.08, 1.15, 72), -2.98, -2.82, C.deep);
    m.lathe(
      [
        [0, -2.72],
        [0.4, -2.72],
        [0.4, -2.8],
        [0.98, -2.8],
        [0.98, -2.86],
      ],
      44,
      C.mint,
      ALONG,
    );
    m.lathe(
      [
        [0.98, -3],
        [0.98, -3.05],
        [0.45, -3.05],
        [0.45, -3.1],
        [0, -3.1],
      ],
      44,
      C.mint,
      ALONG,
    );
    for (let i = 0; i < 8; i++) m.cyl(0.055, -2.74, -2.67, 6, C.steel, mul(mX((i / 8) * TAU), mT(0, 0.28, 0), ALONG));
    for (let i = 0; i < 9; i++) m.cyl(0.07, -2.8, -2.785, 14, C.night, mul(mX((i / 9) * TAU), mT(0, 0.72, 0), ALONG));
  }
  {
    const m = N("valveI");
    valve(m, 0.175, C.paper);
    const e = N("valveE");
    valve(e, 0.15, C.rose);
    const s = N("spring"),
      h: V3[] = [];
    for (let i = 0; i <= 70; i++) {
      const a = (i / 70) * TAU * 4.5;
      h.push([0.096 * Math.cos(a), i / 70, 0.096 * Math.sin(a)]);
    }
    s.tube(h, 0.027, 6, C.red);
    N("bucket").lathe(
      [
        [0, 0],
        [0.135, 0],
        [0.135, -0.16],
        [0.12, -0.16],
      ],
      20,
      C.steel,
    );
  }
  {
    const m = N("plug");
    m.lathe(
      [
        [0, 1.02],
        [0.05, 1.02],
        [0.05, 0.92],
        [0.035, 0.9],
        [0.035, 0.84],
        [0.075, 0.82],
        [0.075, 0.6],
        [0.06, 0.58],
        [0.07, 0.55],
        [0.07, 0.42],
      ],
      16,
      C.white,
    );
    m.cyl(0.13, 0.3, 0.42, 6, C.steel);
    m.lathe(
      [
        [0.085, 0.3],
        [0.085, 0.27],
        [0.08, 0.2],
        [0.07, 0.18],
        [0.08, 0.16],
        [0.08, 0.1],
        [0.07, 0.06],
        [0.02, 0.06],
        [0.02, 0.0],
        [0, 0.0],
      ],
      14,
      C.grey,
    );
    m.box([-0.02, -0.05, -0.075], [0.02, -0.03, 0.03], C.steel);
    m.box([-0.02, -0.05, -0.075], [0.02, 0.07, -0.055], C.steel);
    const k = N("coil");
    k.lathe(
      [
        [0, 1.62],
        [0.1, 1.62],
        [0.13, 1.58],
        [0.13, 1.4],
        [0.09, 1.36],
        [0.09, 0.96],
        [0, 0.96],
      ],
      16,
      C.night,
    );
    k.box([-0.08, 1.44, -0.27], [0.08, 1.6, -0.1], C.night);
  }
  for (const L of [1, 0])
    for (const [t, pk] of [
      ["I", INT],
      ["E", EXH],
    ] as const) {
      const m = N("cam" + (L ? "L" : "R") + t),
        side = (t === "E" ? 1 : -1) * (L ? 1 : -1);
      m.cyl(0.075, -2.35, 2.62, 14, C.steel, ALONG);
      for (const x of [2.42, 1.2, 0, -1.2, -2.3]) m.cyl(0.11, x - 0.05, x + 0.05, 18, C.steel, ALONG);
      for (const c of CYL)
        if (c.s > 0 === !!L) {
          const base = side * LEAN + PI - (BL + c.fire + pk * RAD) / 2,
            q: V2[] = [];
          for (let i = 0; i < 44; i++) {
            const a = (i / 44) * TAU,
              d = a > PI ? a - TAU : a,
              h = Math.abs(d) < PI / 3 ? Math.cos(d * 1.5) ** 2 : 0;
            q.push([(0.13 + 0.15 * h) * Math.cos(a + base), (0.13 + 0.15 * h) * Math.sin(a + base)]);
          }
          for (const s of [-1, 1]) m.ext(q, c.x + s * 0.22 - 0.07, c.x + s * 0.22 + 0.07, t === "E" ? C.rose : C.mid);
        }
    }
  {
    const m = N("sprocket");
    m.ext(gear(0.4, 0.45, 36), -0.04, 0.04, C.deep);
    m.ring(0.3, 0.38, -0.055, 0.055, 30, C.mint);
    m.cyl(0.13, -0.1, 0.1, 20, C.steel, ALONG);
    for (let i = 0; i < 6; i++) m.cyl(0.055, -0.05, 0.05, 12, C.night, mul(mX((i / 6) * TAU), mT(0, 0.21, 0), ALONG));
  }
  N("link").box([-0.045, -0.045, -0.022], [0.045, 0.045, 0.022], C.steel);
  for (const sd of [1, -1]) {
    const m = N(sd > 0 ? "trumpetL" : "trumpetR"),
      CS = CYL.filter((c) => c.s === sd);
    for (const c of CS)
      m.v.push(
        ...new Mesh().tube(
          curve(
            [
              [c.x, 2.4, c.s * 1.62],
              [c.x, 2.72, c.s * 1.2],
              [c.x, 3.05, c.s * 0.78],
              [c.x, 3.5, c.s * 0.64],
              [c.x, 3.95, c.s * 0.62],
            ],
            16,
          ),
          (k: number) => 0.17 + 0.15 * clamp((k - 0.86) / 0.14, 0, 1) ** 2,
          18,
          C.paper,
        ).v,
      );
    for (const c of CS)
      m.lathe(
        [
          [0.16, 3.16],
          [0.215, 3.16],
          [0.215, 3.28],
          [0.16, 3.28],
        ].reverse(),
        18,
        C.deep,
        mT(c.x, 0, c.s * 0.67),
      );
  }
  {
    const m = N("caps");
    for (const x of [2.42, 1.2, 0, -1.2, -2.42]) {
      m.ext(
        [
          [-0.02, -0.52],
          [-0.02, -0.3],
          [-0.2, -0.24],
          [-0.29, -0.1],
          [-0.29, 0.1],
          [-0.2, 0.24],
          [-0.02, 0.3],
          [-0.02, 0.52],
          [-0.5, 0.4],
          [-0.5, -0.4],
        ],
        x - 0.09,
        x + 0.09,
        C.mint,
      );
      for (const s of [-1, 1]) m.cyl(0.05, -0.6, -0.48, 6, C.steel, mT(x, 0, s * 0.4));
    }
  }
  {
    const m = N("studs");
    for (let i = 0; i < 5; i++)
      for (const z of [-0.6, 0.6]) {
        m.cyl(0.035, 1.5, 2.9, 8, C.steel, mT(2.4 - i * 1.2, 0, z));
        m.cyl(0.075, 2.86, 2.96, 6, C.steel, mT(2.4 - i * 1.2, 0, z));
      }
  }
  /* castings: only their outlines get drawn, so the works stay visible */
  {
    const m = N("block"),
      h: V2[] = [
        [2.15, 1.19],
        [1.19, 2.15],
        [0.18, 1.14],
        [-0.72, 1.02],
      ],
      q = [...h, ...h.map(([y, z]) => [y, -z]).reverse(), [1.12, -0.17], [1.12, 0.17]];
    m.ext(q, -2.6, 2.6, C.white);
  }
  N("pan").ext(
    [
      [-0.74, 1.06],
      [-0.84, 1.06],
      [-1.35, 0.72],
      [-1.42, 0.6],
      [-1.42, -0.6],
      [-1.35, -0.72],
      [-0.84, -1.06],
      [-0.74, -1.06],
    ],
    -2.6,
    2.6,
    C.white,
  );
  {
    const m = N("head");
    m.ext(
      [
        [2.38, -0.72],
        [2.38, 0.72],
        [3.02, 0.8],
        [3.02, -0.8],
      ],
      -2.55,
      2.55,
      C.white,
    );
  }
  N("cover").ext(
    [
      [3.04, -0.8],
      [3.04, 0.8],
      [3.72, 0.86],
      [3.86, 0.7],
      [3.86, 0.42],
      [3.7, 0.25],
      [3.7, -0.25],
      [3.86, -0.42],
      [3.86, -0.7],
      [3.72, -0.86],
    ],
    -2.55,
    2.55,
    C.white,
  );
  {
    const m = N("liner");
    m.lathe(
      [
        [0.5, 0.95],
        [0.5, 2.38],
        [0.56, 2.38],
        [0.56, 0.95],
        [0.5, 0.95],
      ],
      40,
      C.white,
    );
  }
  {
    const m = N("header");
    for (const s of [1, -1])
      for (const c of CYL)
        if (c.s === s)
          m.tube(
            curve(
              [
                [c.x, 1.46, s * 2.44],
                [c.x, 1.2, s * 2.78],
                [c.x - 0.1, 0.5, s * 2.9],
                [lerp(c.x, -1.9, 0.45), -0.35, s * 2.7],
                [-2.2 + (1.5 - c.k) * 0.09, -0.78, s * 2.45],
                [-3.1, -0.85, s * 2.4],
                [-4, -0.85, s * 2.4],
              ],
              26,
            ),
            0.15,
            12,
            C.white,
          );
  }
  N("gas").lathe(
    [
      [0, 1],
      [0.47, 1],
      [0.47, 0],
      [0, 0],
    ],
    30,
    C.white,
  );
  N("puff").lathe(
    Array.from({ length: 7 }, (_, i) => [Math.sin((i / 6) * PI), Math.cos((i / 6) * PI)]),
    10,
    C.white,
  );
  built = P;
  return P;
}

function valve(m: Mesh, r: number, col: V3) {
  m.lathe(
    [
      [0, -0.015],
      [r * 0.8, -0.015],
      [r, 0],
      [r, 0.03],
      [r * 0.55, 0.085],
      [0.05, 0.17],
      [0.032, 0.26],
      [0.032, 0.95],
      [0, 0.95],
    ].reverse(),
    22,
    col,
  );
  m.lathe(
    [
      [0.03, 0.9],
      [0.115, 0.9],
      [0.115, 0.87],
      [0.03, 0.86],
    ].reverse(),
    16,
    C.grey,
  );
}
/* chain run round the crank sprocket and both cam sprockets, in the bank's own [y, z] plane */
export const CHAIN = (() => {
  const y = 2.42 + CAMR * Math.cos(LEAN),
    z = 0.24 + CAMR * Math.sin(LEAN),
    Cs = [
      [0, 0, 0.225],
      [y, z, 0.425],
      [y, -z, 0.425],
    ],
    seg: { c: V3; n: number; to: V3 }[] = [];
  for (let i = 0; i < 3; i++) {
    const a = Cs[i],
      b = Cs[(i + 1) % 3],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      D = Math.hypot(dx, dy),
      t = Math.atan2(dy, dx) - Math.acos((a[2] - b[2]) / D);
    seg.push({ c: a, n: t, to: b });
  }
  const pts: V2[] = [];
  seg.forEach((s, i) => {
    const pr = seg[(i + 2) % 3].n;
    const a0 = pr;
    let a1 = s.n;
    while (a1 < a0) a1 += TAU;
    const n = Math.max(2, Math.round(((a1 - a0) * s.c[2]) / 0.02));
    for (let k = 0; k <= n; k++) {
      const a = lerp(a0, a1, k / n);
      pts.push([s.c[0] + s.c[2] * Math.cos(a), s.c[1] + s.c[2] * Math.sin(a)]);
    }
    const e = [s.to[0] + s.to[2] * Math.cos(s.n), s.to[1] + s.to[2] * Math.sin(s.n)],
      b = pts[pts.length - 1],
      m = Math.round(Math.hypot(e[0] - b[0], e[1] - b[1]) / 0.05);
    for (let k = 1; k < m; k++) pts.push([lerp(b[0], e[0], k / m), lerp(b[1], e[1], k / m)]);
  });
  const L = [0];
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i % pts.length];
    L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const T = L[pts.length];
  return {
    T,
    at(d: number): V3 {
      d = ((d % T) + T) % T;
      let i = 1;
      while (L[i] < d) i++;
      const a = pts[i - 1],
        b = pts[i % pts.length],
        k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
      return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])];
    },
  };
})();
/** A point on the way in through the trumpet. */
export const inlet = (c: Cylinder, k: number) => {
  const p: V3[] = [
      [c.x, 4, c.s * 0.62],
      [c.x, 3.6, c.s * 0.62],
      [c.x, 3.05, c.s * 0.78],
      [c.x, 2.4, c.s * 1.62],
    ],
    i = Math.min(2, Math.floor(k * 3));
  return vl(p[i], p[i + 1], k * 3 - i);
};
/** A point on the way out through the header. */
export const outlet = (c: Cylinder, k: number) => {
  const s = c.s,
    p: V3[] = [
      [c.x, 1.46, s * 2.44],
      [c.x, 1.2, s * 2.78],
      [c.x - 0.1, 0.5, s * 2.9],
      [lerp(c.x, -1.9, 0.45), -0.35, s * 2.7],
      [-2.2 + (1.5 - c.k) * 0.09, -0.78, s * 2.45],
      [-3.1, -0.85, s * 2.4],
      [-4, -0.85, s * 2.4],
    ],
    i = Math.min(5, Math.floor(k * 6));
  return vl(p[i], p[i + 1], k * 6 - i);
};
