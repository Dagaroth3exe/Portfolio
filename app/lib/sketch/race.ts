import {
  type Face,
  box,
  cam,
  clamp,
  DARK_GREENS,
  type Figure,
  type Frame,
  GRN,
  ground,
  INK,
  lerp,
  paint,
  Pen,
  PENCIL,
  RED,
  REDS,
  spinY,
} from "./core";
import { edge, sample, samplePoint, TRACK, turn } from "./track";

/** Car Nº 3 lapping the circuit above its own speed trace; it really slows for the corners. */
export function createRace(): Figure {
  let s = 20;
  return {
    draw(p: Pen, f: Frame) {
      const th = p.h < 400 ? 70 : 96,
        H = p.h - th - 34,
        size = Math.min(p.w / 8.6, H / 4.1),
        P = cam(
          -0.32 + f.yaw + (f.still ? 0 : 0.22 * Math.sin(p.t * 0.22)),
          0.72 + f.pitch,
          size,
          p.w / 2,
          H * 0.56 + 18,
        ),
        { points: T, heading: ang, speed: v, n: N } = TRACK;
      s = (s + f.dt * sample(v, s) * 26) % N;
      p.amp = 0.6;
      ground(P, p, 4, 2.5, 0.5, "rgba(28,122,67,.45)");
      for (let i = 0; i < N; i += 7) {
        const a = P(T[i]),
          b = P([T[i][0], 0, T[i][2]]);
        p.line(a[0], a[1], b[0], b[1], PENCIL, 1, [2, 4]);
      }
      const F: Face[] = [],
        W = 0.17;
      for (let i = 0; i < N; i++) {
        const j = i + 1;
        F.push({
          p: [edge(i, -W), edge(j, -W), edge(j, W), edge(i, W)],
          o: { fill: i === 0 || i === 1 ? INK : "#fff", amp: 0, stroke: i < 2 ? INK : null, lw: 0.5 },
        });
        const slow = v[i] < 0.62;
        for (const k of [-1, 1])
          F.push({
            p: [edge(i, k * W), edge(j, k * W), edge(j, k * (W + 0.05)), edge(i, k * (W + 0.05))],
            o: { fill: slow ? (i % 4 < 2 ? RED : "#fff") : GRN, stroke: slow ? RED : GRN, lw: 1, amp: 0.3, bias: 0.01 },
          });
      }
      const pos = samplePoint(s),
        i0 = Math.floor(s),
        M = spinY(ang[i0] + turn(ang[i0], ang[(i0 + 1) % N]) * (s - i0), [pos[0], pos[1] + 0.03, pos[2]]),
        o = (fills: string[], bias = 0.5) => ({ fills, stroke: INK, lw: 1.3, amp: 0.4, bias }),
        K = ["#555", "#333", "#222"];
      F.push(
        ...box(-0.34, 0.3, 0.05, 0.17, -0.09, 0.09, o(DARK_GREENS), M),
        ...box(0.3, 0.56, 0.05, 0.11, -0.04, 0.04, o(DARK_GREENS), M),
        ...box(0.5, 0.6, 0.03, 0.07, -0.2, 0.2, o(REDS), M),
        ...box(-0.46, -0.36, 0.24, 0.3, -0.18, 0.18, o(REDS), M),
        ...box(-0.43, -0.4, 0.1, 0.24, -0.02, 0.02, o(DARK_GREENS), M),
        ...box(-0.08, 0.04, 0.17, 0.25, -0.05, 0.05, o(REDS, 0.52), M),
      );
      for (const x of [-0.3, 0.3])
        for (const z of [-0.17, 0.17]) F.push(...box(x - 0.09, x + 0.09, 0, 0.15, z - 0.045, z + 0.045, o(K), M));
      paint(P, p, F);
      const c = P([pos[0], pos[1] + 0.95, pos[2]]),
        c2 = P([pos[0], pos[1] + 0.35, pos[2]]);
      p.amp = 1;
      p.line(c[0], c[1] + 12, c2[0], c2[1], RED, 1.4);
      p.text("Nº 3", c[0], c[1], RED, 21, "center", true);
      const st = P(T[0]);
      p.text("start / finish", Math.max(56, st[0] - 14), st[1] + 30, INK, 15, "center");
      /* telemetry */
      const x0 = 54,
        x1 = p.w - 20,
        y1 = p.h - 24,
        y0 = y1 - th + 16,
        Y = (k: number) => lerp(y1 - 4, y0, clamp((k - 0.25) / 0.75, 0, 1));
      p.arrow(x0, y1, x1, y1, INK, 1.5);
      p.arrow(x0, y1, x0, y0 - 10, INK, 1.5);
      for (let i = 1; i < 20; i++) {
        const x = lerp(x0, x1, i / 20);
        p.line(x, y1 - (i % 5 ? 3 : 6), x, y1 + (i % 5 ? 3 : 6), INK, 1);
      }
      p.curve((k) => [lerp(x0, x1 - 14, k), Y(v[Math.floor(k * N) % N])], 130, GRN, 2.2);
      const X = lerp(x0, x1 - 14, s / N),
        yy = Y(sample(v, s));
      p.line(X, y1, X, yy, RED, 1, [3, 3]);
      p.dot(X, yy, 5, RED);
      p.text("speed", x0 - 16, (y0 + y1) / 2, INK, 16, "center", false, -Math.PI / 2);
      p.text("distance round the lap", x1 - 6, y1 + 15, INK, 15, "right");
    },
  };
}
