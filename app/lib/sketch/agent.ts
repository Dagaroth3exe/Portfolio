import {
  type Face,
  type V3,
  box,
  cam,
  clamp,
  type Figure,
  type Frame,
  GREENS,
  GRN,
  INK,
  lerp,
  paint,
  Pen,
  RED,
  REDS,
  spinY,
  TAU,
  WHITES,
} from "./core";

/** A small robot in a think → call a tool → check loop. Its head follows the pointer. */
export function createAgent(): Figure {
  let head = 0;
  return {
    draw(p: Pen, f: Frame) {
      const s = Math.min(p.w / 5, p.h / 4.2),
        t = p.t,
        yw = 0.5 + f.yaw + 0.15 * Math.sin(t * 0.5),
        P = cam(yw, 0.42 + f.pitch, s, p.w / 2, p.h * 0.72),
        R = 1.55,
        a0 = t * 0.9,
        o = (fills: string[]) => ({ fills, stroke: INK, lw: 1.7 }),
        F: Face[] = [],
        stops = ["think", "call a tool", "check"];
      const ring = [];
      for (let i = 0; i <= 50; i++) ring.push(P([R * Math.cos((i / 50) * TAU), 0, R * Math.sin((i / 50) * TAU)]));
      p.poly(ring, { close: false, stroke: GRN, lw: 2.4, dash: [8, 6], amp: 0.4 });
      let hy = 0.3 * Math.sin(t * 0.7);
      if (f.gaze && !f.still) hy = clamp(-f.gaze[0] / 400, -0.8, 0.8);
      head = lerp(head, hy, 0.08);
      const b = 0.05 * Math.sin(t * 3),
        up = (q: V3) => [q[0], q[1] + b, q[2]],
        hd = spinY(head - 0.35, [0, 1.42 + b, 0]);
      F.push(
        ...box(-0.32, -0.12, 0, 0.35, -0.14, 0.14, o(WHITES)),
        ...box(0.12, 0.32, 0, 0.35, -0.14, 0.14, o(WHITES)),
        ...box(-0.42, 0.42, 0.38, 1.3, -0.28, 0.28, o(GREENS), up),
        ...box(-0.62, -0.46, 0.55 + 0.12 * Math.sin(t * 3), 1.2, -0.11, 0.11, o(WHITES), up),
      );
      const w = 0.35 * Math.sin(t * 4);
      F.push(
        ...box(0, 0.16, 0, 0.62, -0.1, 0.1, o(WHITES), (q: V3) => {
          const x = q[0] * Math.cos(w - 0.7) - q[1] * Math.sin(w - 0.7),
            y = q[0] * Math.sin(w - 0.7) + q[1] * Math.cos(w - 0.7);
          return [0.46 + x, 1.05 + y + b, q[2]];
        }),
      );
      F.push(
        ...box(-0.52, 0.52, 0, 0.72, -0.36, 0.36, o(WHITES), hd),
        ...box(-0.03, 0.03, 0.72, 1.02, -0.03, 0.03, o(WHITES), hd),
        ...box(-0.1, 0.1, 1, 1.18, -0.1, 0.1, o(REDS), hd),
      );
      const bl = t % 3.4 < 0.15 ? 0.03 : 0.2;
      F.push(
        ...[-0.24, 0.24].map((x) => ({
          p: [
            [x - 0.09, 0.3, -0.37],
            [x + 0.09, 0.3, -0.37],
            [x + 0.09, 0.3 + bl, -0.37],
            [x - 0.09, 0.3 + bl, -0.37],
          ].map(hd),
          o: { fill: INK, stroke: INK, lw: 1, bias: 0.45 },
        })),
        {
          p: [
            [-0.14, 0.14, -0.37],
            [0.14, 0.14, -0.37],
            [0.14, 0.19, -0.37],
            [-0.14, 0.19, -0.37],
          ].map(hd),
          o: { fill: RED, stroke: RED, lw: 1, bias: 0.45 },
        },
      );
      const u = [R * Math.cos(a0), 0.12, R * Math.sin(a0)],
        bk = P(u),
        front = bk[2] < P([0, 0, 0])[2];
      if (!front) p.dot(bk[0], bk[1], 8, RED);
      paint(P, p, F);
      if (front) p.dot(bk[0], bk[1], 8, RED);
      stops.forEach((x, i) => {
        const a = [2.85, 0.3, -1.57][i] - yw,
          q = P([R * 1.12 * Math.cos(a), 0, R * 1.12 * Math.sin(a)]),
          dd = Math.cos(a - a0) > 0.55;
        p.text(
          x,
          clamp(q[0] + (i === 0 ? -24 : i === 1 ? 24 : 0), 44, p.w - 64),
          q[1] + (i < 2 ? -16 : 20),
          dd ? RED : INK,
          dd ? 21 : 17,
          "center",
        );
      });
    },
  };
}
