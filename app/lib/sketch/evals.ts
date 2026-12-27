import {
  type Face,
  box,
  cam,
  clamp,
  type Figure,
  type Frame,
  GREENS,
  GRN,
  INK,
  paint,
  Pen,
  PENCIL,
  RED,
  WHITES,
} from "./core";

/** VaultAI before and after tuning: name accuracy 72→93%, command accuracy 96→99%. */
export function createEvals(): Figure {
  return {
    draw(p: Pen, f: Frame) {
      const g = f.still ? 1 : 1 - (1 - clamp((p.t % 9) / 1.6, 0, 1)) ** 3,
        s = Math.min(p.w / 5.4, p.h / 3.7),
        P = cam(0.5 + f.yaw + (f.still ? 0 : 0.12 * Math.sin(p.t * 0.4)), 0.4 + f.pitch, s, p.w / 2 + 14, p.h * 0.75),
        H = 2.1,
        F: Face[] = [];
      for (let k = 0; k <= 4; k++) {
        const y = (H * k) / 4,
          a = P([-1.9, y, 0.8]),
          b = P([1.9, y, 0.8]),
          e = P([-1.9, y, -0.7]);
        p.line(a[0], a[1], b[0], b[1], GRN, 1, k ? [4, 4] : null);
        p.line(a[0], a[1], e[0], e[1], GRN, 1, k ? [4, 4] : null);
        p.text(k * 25 + "", a[0] - 8, a[1], INK, 14, "right");
      }
      const B = [
        [-1.45, 72, 0],
        [-0.75, 93, 1],
        [0.45, 96, 0],
        [1.15, 99, 1],
      ];
      B.forEach(([x, v, n]) =>
        F.push(
          ...box(x - 0.27, x + 0.27, 0, Math.max(0.02, ((H * v) / 100) * g), -0.27, 0.27, {
            fills: n ? GREENS : WHITES,
            stroke: INK,
            lw: 1.7,
            hatch: n ? null : "rgba(77,95,84,.35)",
            gap: 6,
          }),
        ),
      );
      paint(P, p, F);
      B.forEach(([x, v, n]) => {
        const q = P([x, ((H * v) / 100) * g, 0]);
        p.text(Math.round(v * g) + "%", q[0], q[1] - 22, n ? RED : PENCIL, n ? 21 : 17, "center");
      });
      const a = P([-1.1, 0, -0.75]),
        b = P([0.8, 0, -0.75]);
      p.text("names heard right", a[0], a[1] + 24, INK, 15, "center");
      p.text("commands", b[0], b[1] + 24, INK, 15, "center");
    },
  };
}
