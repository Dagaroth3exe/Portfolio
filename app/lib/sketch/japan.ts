import { box, hexa, cam, DEEP, type Figure, type Frame, INK, INKS, paint, PAPER, Pen, RED, REDS, TAU } from "./core";

/** A torii gate standing in moving waves, with a mountain and a hatched sun behind. */
export function createJapan(): Figure {
  return {
    draw(p: Pen, f: Frame) {
      const s = Math.min(p.w / 5.9, p.h / 4),
        cx = p.w / 2,
        cy = p.h * 0.72,
        t = p.t,
        P = cam(0.5 * Math.sin(t * 0.3) + 0.3 + f.yaw, 0.26 + f.pitch * 0.5, s, cx, cy);
      const sx = cx + s * 0.95,
        sy = cy - s * 1.9,
        ci = [];
      for (let i = 0; i < 40; i++)
        ci.push([sx + Math.cos((i / 40) * TAU) * s * 0.72, sy + Math.sin((i / 40) * TAU) * s * 0.72]);
      p.poly(ci, { fill: "#fbd9d2", hatch: "rgba(192,38,28,.65)", gap: 7, hlw: 1.4, stroke: RED, lw: 1.8, amp: 0.8 });
      const m = (x: number, y: number) => [cx + x * s, cy - y * s];
      p.poly([m(-2.5, 0.1), m(-1.5, 0.95), m(-0.95, 1.55), m(-0.55, 1.55), m(0, 0.95), m(1.1, 0.1)], {
        fill: PAPER,
        stroke: DEEP,
        lw: 1.8,
      });
      p.poly(
        [
          m(-1.28, 1.2),
          m(-0.95, 1.55),
          m(-0.55, 1.55),
          m(-0.22, 1.2),
          m(-0.45, 1.27),
          m(-0.62, 1.1),
          m(-0.8, 1.28),
          m(-1, 1.1),
        ],
        { fill: "#fff", stroke: DEEP, lw: 1.4 },
      );
      const wave = (z: number) => {
        const q = [];
        for (let i = 0; i <= 26; i++) {
          const x = -2.4 + (4.8 * i) / 26;
          q.push(P([x, 0.07 * Math.sin(x * 3 + z * 5 + t * 1.6) + 0.05 * Math.sin(x * 5 - t * 1.1 + z), z]));
        }
        const a = q.slice();
        a.push([q[26][0], q[26][1] + s * 0.13], [q[0][0], q[0][1] + s * 0.13]);
        p.poly(a, { fill: "rgba(222,238,228,.94)", amp: 0 });
        p.poly(q, { close: false, stroke: INK, lw: 1.5, amp: 0.6 });
      };
      for (let z = 1.6; z > 0; z -= 0.32) wave(z);
      const o = { fills: REDS, stroke: "#7a140d", lw: 1.6, amp: 0.7 },
        F = [
          ...box(-1.09, -0.91, -0.25, 2, -0.09, 0.09, o),
          ...box(0.91, 1.09, -0.25, 2, -0.09, 0.09, o),
          ...box(-1.3, 1.3, 1.45, 1.62, -0.05, 0.05, o),
          ...box(-0.1, 0.1, 1.62, 2, -0.04, 0.04, o),
          ...box(-1.4, 1.4, 2, 2.14, -0.1, 0.1, o),
        ];
      const K = (x: number) => 2.14 + 0.2 * (x / 1.7) ** 2;
      for (let i = 0; i < 8; i++) {
        const a = -1.7 + (3.4 * i) / 8,
          b = a + 3.4 / 8;
        F.push(
          ...hexa(
            [
              [a, K(a), -0.15],
              [b, K(b), -0.15],
              [b, K(b), 0.15],
              [a, K(a), 0.15],
              [a, K(a) + 0.17, -0.17],
              [b, K(b) + 0.17, -0.17],
              [b, K(b) + 0.17, 0.17],
              [a, K(a) + 0.17, 0.17],
            ],
            { ...o, stroke: null, fills: INKS, bias: 0.3 },
          ),
        );
      }
      paint(P, p, F);
      for (let z = -0.2; z > -1.8; z -= 0.32) wave(z);
    },
  };
}
