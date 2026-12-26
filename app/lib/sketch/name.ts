import { clamp, type Figure, lerp, MAT, Pen, RED, type V2 } from "./core";
import { Store } from "./store";

/** Letters as polygons on a grid 6 units tall; the first loop is the outline, the rest are holes. */
const BOWL = [
  [1, 1],
  [2.6, 1],
  [3, 1.4],
  [3, 2.6],
  [2.6, 3],
  [1, 3],
];
const GLYPHS: Record<string, { w: number; loops: V2[][] }> = {
  R: {
    w: 4,
    loops: [
      [
        [0, 0],
        [3, 0],
        [4, 1],
        [4, 3],
        [3.2, 3.8],
        [4, 6],
        [2.9, 6],
        [2.15, 4],
        [1, 4],
        [1, 6],
        [0, 6],
      ],
      BOWL,
    ],
  },
  I: {
    w: 3,
    loops: [
      [
        [0, 0],
        [3, 0],
        [3, 1],
        [2, 1],
        [2, 5],
        [3, 5],
        [3, 6],
        [0, 6],
        [0, 5],
        [1, 5],
        [1, 1],
        [0, 1],
      ],
    ],
  },
  S: {
    w: 4,
    loops: [
      [
        [1, 0],
        [4, 0],
        [4, 1],
        [1.4, 1],
        [1, 1.4],
        [1, 2.1],
        [1.4, 2.5],
        [3, 2.5],
        [4, 3.5],
        [4, 5],
        [3, 6],
        [0, 6],
        [0, 5],
        [2.6, 5],
        [3, 4.6],
        [3, 3.9],
        [2.6, 3.5],
        [1, 3.5],
        [0, 2.5],
        [0, 1],
      ],
    ],
  },
  H: {
    w: 4,
    loops: [
      [
        [0, 0],
        [1, 0],
        [1, 2.5],
        [3, 2.5],
        [3, 0],
        [4, 0],
        [4, 6],
        [3, 6],
        [3, 3.5],
        [1, 3.5],
        [1, 6],
        [0, 6],
      ],
    ],
  },
  A: {
    w: 4,
    loops: [
      [
        [1, 0],
        [3, 0],
        [4, 1],
        [4, 6],
        [3, 6],
        [3, 4],
        [1, 4],
        [1, 6],
        [0, 6],
        [0, 1],
      ],
      [
        [1.4, 1],
        [2.6, 1],
        [3, 1.4],
        [3, 3],
        [1, 3],
        [1, 1.4],
      ],
    ],
  },
  B: {
    w: 4,
    loops: [
      [
        [0, 0],
        [3, 0],
        [3.8, 0.8],
        [3.8, 2.2],
        [3.2, 2.95],
        [4, 3.7],
        [4, 5.2],
        [3.2, 6],
        [0, 6],
      ],
      [
        [1, 1],
        [2.5, 1],
        [2.8, 1.3],
        [2.8, 2.1],
        [2.4, 2.5],
        [1, 2.5],
      ],
      [
        [1, 3.5],
        [2.6, 3.5],
        [3, 3.9],
        [3, 4.6],
        [2.6, 5],
        [1, 5],
      ],
    ],
  },
  P: {
    w: 4,
    loops: [
      [
        [0, 0],
        [3, 0],
        [4, 1],
        [4, 3],
        [3, 4],
        [1, 4],
        [1, 6],
        [0, 6],
      ],
      BOWL,
    ],
  },
};

const area = (q: V2[]) =>
  q.reduce((s, a, i) => {
    const b = q[(i + 1) % q.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);

/**
 * The name as block letters snapped to the page's graph squares. Their depth
 * follows the pointer, and clicking plots points that get a real
 * least-squares line. Both words must only use letters in GLYPHS.
 */
export class NamePlot {
  readonly points = new Store<V2[]>([]);
  private size = [0, 0];

  constructor(private words: string[]) {}

  add = (x: number, y: number) => this.points.set([...this.points.get(), [x, y]].slice(-40));
  addRandom = () => this.add(this.size[0] * (0.06 + 0.88 * Math.random()), this.size[1] * (0.1 + 0.7 * Math.random()));
  clear = () => this.points.set([]);

  figure = (): Figure => {
    let depth: V2 | null = null;
    return {
      tap: this.add,
      draw: (p, f) => {
        this.size = [p.w, p.h];
        // The canvas bleeds 20px past the column on each side so the depth is never clipped
        const w = p.w - 40;
        const units = Math.max(...this.words.map((s) => [...s].reduce((n, ch) => n + GLYPHS[ch].w + 1, -1)));
        let u = w / (units + 1.6);
        u = u >= 20 ? Math.floor(u / 5) * 5 : Math.floor(u * 2) / 2;
        const big = u > 15;
        // Too small to sit on the printed squares anyway, so stretch the letters to fill the space
        const v = u >= 20 ? u : clamp((p.h - 46) / 15.2, u, 1.7 * u);
        const ox = f.snap[0] + 20;
        const oy = f.snap[1] + (big ? 40 : 16);

        const goal = f.pointer
          ? [clamp(((w / 2 - f.pointer[0]) / w) * 3, -0.55, 1.1), clamp(((p.h / 2 - f.pointer[1]) / p.h) * 2.4, -1, 1)]
          : [0.8 + 0.35 * Math.sin(p.t * 0.7), 0.7 + 0.25 * Math.cos(p.t * 0.9)];
        depth = depth ? [lerp(depth[0], goal[0], 0.08), lerp(depth[1], goal[1], 0.08)] : goal;
        const grow = 1 - (1 - clamp((f.age - 1) / 0.7, 0, 1)) ** 3;
        const D = [depth[0] * u * grow, depth[1] * u * grow];

        this.words.forEach((word, row) => {
          let x = 0;
          [...word].forEach((ch, i) => {
            drawLetter(p, ch, ox + x * u, oy + row * v * 8, u, v, D, f.age - row * 0.15, i, row);
            x += GLYPHS[ch].w + 1;
          });
        });

        if (u >= 20) {
          const y = oy + u * 14 + 34;
          p.arrow(ox, y, ox + units * u, y, "#fff", 1.4);
          p.line(ox, y - 6, ox, y + 6, "#fff", 1.4);
          p.halo = MAT;
          p.text(
            `width = ${(units * u) / 100} cm  # ego, to scale`,
            ox + (units * u) / 2,
            y + 20,
            "#fff",
            18,
            "center",
          );
          p.halo = null;
        }
        drawFit(p, this.points.get());
      },
    };
  };
}

function drawLetter(
  p: Pen,
  ch: string,
  X: number,
  Y: number,
  u: number,
  v: number,
  D: V2,
  age: number,
  i: number,
  row: number,
) {
  const c = p.c;
  const big = u > 15;
  const glyph = GLYPHS[ch];
  const outline = clamp((age - i * 0.07) / 0.7, 0, 1);
  const loops = glyph.loops.map((loop, n) => {
    const q = loop.map((a) => [X + a[0] * u, Y + a[1] * v]);
    return area(q) > 0 === (n === 0) ? q : q.reverse();
  });
  p.amp = 0.5;

  if (D[0] || D[1]) {
    // Only edges facing the extrusion are visible; nearer ones are drawn last
    loops
      .flatMap((q) => q.map((a, n) => ({ a, b: q[(n + 1) % q.length] })))
      .filter(({ a, b }) => (b[1] - a[1]) * D[0] + (a[0] - b[0]) * D[1] > 0)
      .sort((m, n) => (m.a[0] + m.b[0] - n.a[0] - n.b[0]) * D[0] + (m.a[1] + m.b[1] - n.a[1] - n.b[1]) * D[1])
      .forEach(({ a, b }) =>
        p.poly([a, b, [b[0] + D[0], b[1] + D[1]], [a[0] + D[0], a[1] + D[1]]], {
          fill: Math.abs(b[1] - a[1]) > Math.abs(a[0] - b[0]) ? "#0b3523" : "#0f4a31",
          stroke: "#082a1c",
          lw: big ? 1.2 : 0.6,
        }),
      );
    c.beginPath();
    for (const q of loops) {
      q.forEach((a, n) => (n ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])));
      c.closePath();
    }
    c.fillStyle = "#f7f9f3";
    c.fill("evenodd");
    // Pencil shading rises from the baseline
    const shade = clamp((age - 1.7 - i * 0.09 - row * 0.15) / 0.8, 0, 1);
    if (shade) {
      c.save();
      c.clip("evenodd");
      c.beginPath();
      c.rect(X - 2, Y + 6 * v * (1 - shade) - 2, glyph.w * u + 4, 6 * v * shade + 4);
      c.clip();
      p.hatch(
        [
          [X, Y],
          [X + glyph.w * u, Y + 6 * v],
        ],
        "rgba(30,107,70,.34)",
        big ? 6 : 3.5,
        big ? 1.1 : 0.7,
        1,
      );
      c.restore();
    }
  }
  for (const q of loops) {
    const len = q.reduce((s, a, n) => {
      const b = q[(n + 1) % q.length];
      return s + Math.hypot(a[0] - b[0], a[1] - b[1]);
    }, 0);
    p.poly(q, {
      stroke: outline < 1 ? "#fff" : "#0b2a1e",
      lw: big ? 2 : 1.1,
      amp: 0.7,
      dash: outline < 1 ? [len * outline, len] : null,
    });
  }
  if (big) loops[0].forEach((a) => p.dot(a[0], a[1], 2.6, "#0b2a1e"));
  p.amp = 1;
}

/** The visitor's points, their least-squares line and its residuals. */
function drawFit(p: Pen, pts: V2[]) {
  pts.forEach((m, i) => {
    p.cross(m[0], m[1], 7, "#fff", 6);
    p.cross(m[0], m[1], 7, RED, 2.6);
    if (pts.length < 9) p.text(`P${i + 1}`, m[0] + 11, m[1] - 11, RED, 15);
  });
  if (pts.length < 2) return;
  const mx = pts.reduce((s, a) => s + a[0], 0) / pts.length;
  const my = pts.reduce((s, a) => s + a[1], 0) / pts.length;
  const sxy = pts.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0);
  const sxx = pts.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
  if (sxx < 1) return; // vertical: no y = mx + c
  const slope = sxy / sxx;
  const y = (x: number) => my + slope * (x - mx);

  p.c.save();
  p.c.beginPath();
  p.c.rect(0, 0, p.w, p.h);
  p.c.clip();
  p.line(0, y(0), p.w, y(p.w), "#fff", 6);
  p.line(0, y(0), p.w, y(p.w), RED, 2.4);
  if (pts.length > 2) pts.forEach((q) => p.line(q[0], q[1], q[0], y(q[0]), "#ffd9d3", 1.4, [3, 4]));
  p.c.restore();

  // Screen y points down, the graph's y points up; 100px is 1 cm
  const at0 = (p.h - y(0)) / 100;
  const label = `best fit: y = ${(-slope).toFixed(2)}x ${at0 < 0 ? "−" : "+"} ${Math.abs(at0).toFixed(1)}`;
  const lx = clamp(mx, 120, p.w - 120);
  p.text(label, lx, clamp(y(lx) - 22, 16, p.h - 16), RED, p.w > 740 ? 21 : 15, "center");
}
