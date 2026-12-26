import { type Face, cam, type Figure, type Frame, INK, MID, paint, Pen, RED, TAU } from "./core";

/** A shaded torus you can spin by dragging. */
export function createTorus(): Figure {
  return {
    draw(p: Pen, f: Frame) {
      const s = Math.min(p.w, p.h) * 0.29,
        ya = f.yaw + (f.still ? 0.5 : p.t * 0.35),
        P = cam(ya, 0.75 + f.pitch, s, p.w / 2, p.h / 2),
        n = 30,
        m = 12,
        F: Face[] = [],
        k = [-0.45, 0.75, -0.5];
      const tl = f.still ? 0.4 : p.t * 0.23,
        q = (i: number, j: number) => {
          const a = (i / n) * TAU,
            b = (j / m) * TAU,
            r = 1.05 + 0.45 * Math.cos(b);
          const x = r * Math.cos(a),
            y = 0.45 * Math.sin(b),
            z = r * Math.sin(a);
          return [x, y * Math.cos(tl) - z * Math.sin(tl), y * Math.sin(tl) + z * Math.cos(tl)];
        };
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const a = q(i, j),
            b = q(i + 1, j),
            c = q(i + 1, j + 1),
            d = q(i, j + 1),
            A = P(a),
            B = P(b),
            C = P(c);
          if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0) continue;
          const ua = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
            v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]],
            N = [ua[1] * v[2] - ua[2] * v[1], ua[2] * v[0] - ua[0] * v[2], ua[0] * v[1] - ua[1] * v[0]],
            L = Math.hypot(...N) || 1,
            ld = Math.abs((N[0] * k[0] + N[1] * k[1] + N[2] * k[2]) / L);
          F.push({
            p: [a, b, c, d],
            o: {
              fill: ld > 0.75 ? "#f6fcf0" : ld > 0.5 ? "#c3e7c6" : ld > 0.25 ? MID : "#3f9e63",
              stroke: INK,
              lw: 1,
              amp: 0.5,
            },
          });
        }
      paint(P, p, F);
      const r = Math.min(p.w, p.h) * 0.46;
      if (!f.embedded) {
        p.text("drag me", p.w / 2 + r * 0.72, p.h / 2 + r * 0.86, RED, 18, "center", true, -0.12);
        p.arrow(p.w / 2 + r * 0.62, p.h / 2 + r * 0.74, p.w / 2 + r * 0.45, p.h / 2 + r * 0.52, RED, 1.6);
      }
    },
  };
}
