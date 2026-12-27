import {
  type V2,
  type Face,
  box,
  cam,
  type Figure,
  type Frame,
  GREENS,
  ground,
  INK,
  lerp,
  paint,
  Pen,
  REDS,
  WHITES,
} from "./core";

/** A point k (0…1) of the way along a polyline. */
function along(q: V2[], k: number): V2 {
  const lengths = q.slice(1).map((b, i) => Math.hypot(b[0] - q[i][0], b[1] - q[i][1]));
  let d = k * lengths.reduce((a, b) => a + b);
  let i = 0;
  while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++];
  const u = Math.min(1, d / lengths[i]);
  return [lerp(q[i][0], q[i + 1][0], u), lerp(q[i][1], q[i + 1][1], u)];
}

/** Trigger → model → check → ship, with packets moving between the blocks. */
export function createAutomations(): Figure {
  return {
    draw(p: Pen, f: Frame) {
      const s = Math.min(p.w / 7, p.h / 4.3),
        P = cam(0.55 + f.yaw, 0.6 + f.pitch, s, p.w / 2, p.h * 0.55),
        nd = [
          [-2.4, -1.1],
          [-0.8, 1.1],
          [0.8, -1.1],
          [2.4, 1.1],
        ],
        names = ["trigger", "model", "check", "ship it"],
        path: V2[][] = [];
      ground(P, p, 3, 1.8, 0.6, "rgba(28,122,67,.4)");
      for (let i = 0; i < 3; i++) {
        const a = nd[i],
          b = nd[i + 1],
          mx = (a[0] + b[0]) / 2;
        path.push([
          [a[0], a[1]],
          [mx, a[1]],
          [mx, b[1]],
          [b[0], b[1]],
        ]);
      }
      path.forEach((q) =>
        p.poly(
          q.map((v) => P([v[0], 0.02, v[1]])),
          { close: false, stroke: INK, lw: 2.4 },
        ),
      );
      const F: Face[] = [];
      const cyc = p.t * 0.42;
      for (let k = 0; k < 2; k++) {
        const u = (cyc + k * 1.5) % 3,
          i = Math.floor(u),
          v = along(path[i], u - i);
        F.push(
          ...box(v[0] - 0.12, v[0] + 0.12, 0.03, 0.27, v[1] - 0.12, v[1] + 0.12, {
            fills: REDS,
            stroke: "#7a140d",
            lw: 1.3,
            amp: 0.5,
          }),
        );
      }
      nd.forEach((n, i) => {
        const near = [0, 1].some((k) => {
            const u = (cyc + k * 1.5) % 3;
            return Math.abs(u - i) < 0.14 || (i === 3 && u > 2.86);
          }),
          h = near ? 0.78 : 0.62;
        F.push(
          ...box(n[0] - 0.36, n[0] + 0.36, 0, h, n[1] - 0.36, n[1] + 0.36, {
            fills: i === 3 ? GREENS : WHITES,
            stroke: INK,
            lw: 1.8,
          }),
        );
      });
      paint(P, p, F);
      nd.forEach((n, i) => {
        const q = P([n[0], 0.95, n[1]]);
        p.text(names[i], q[0], q[1] - 10, INK, 18, "center");
      });
    },
  };
}
