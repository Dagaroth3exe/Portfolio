import { type Face, cam, clamp, DEEP, type Figure, type Frame, INK, MID, paint, Pen, RED, type V2 } from "./core";

const loss = (x: number, z: number) =>
  0.95 *
    (1 -
      1.15 * Math.exp(-((x - 0.9) ** 2 + (z + 0.5) ** 2) * 0.9) -
      0.75 * Math.exp(-((x + 1.1) ** 2 + (z - 0.8) ** 2) * 1.1)) +
  0.07 * (x * x + z * z) +
  0.1 * Math.sin(x * 2.6) * Math.cos(z * 2.2);

/** A 3D loss surface with a ball doing gradient descent on it, sometimes into the wrong valley. */
export function createLoss(): Figure {
  let b: V2 = [-0.1, 2.1],
    v: V2 = [0, 0],
    trail: V2[] = [],
    life = 0,
    start = 0,
    ready = false;
  function roll(dt: number) {
    if (!dt) return;
    const e = 0.01,
      [x, z] = b,
      gx = (loss(x + e, z) - loss(x - e, z)) / (2 * e),
      gz = (loss(x, z + e) - loss(x, z - e)) / (2 * e);
    v = [v[0] * (1 - 1.6 * dt) - gx * 1.7 * dt, v[1] * (1 - 1.6 * dt) - gz * 1.7 * dt];
    b = [clamp(x + v[0] * dt, -2.25, 2.25), clamp(z + v[1] * dt, -2.25, 2.25)];
    trail.push(b);
    if (trail.length > 420) trail.shift();
    life += dt;
    /* drop the ball somewhere new on the rim */
    if (life > 9) {
      start += 2.4;
      b = [2.1 * Math.cos(start), 2.1 * Math.sin(start)];
      v = [0, 0];
      trail = [];
      life = 0;
    }
  }

  return {
    draw(p: Pen, f: Frame) {
      const s = Math.min(p.w / 7.4, p.h / 5.5),
        P = cam(0.65 + f.yaw + (f.still ? 0 : p.t * 0.1), 0.62 + f.pitch, s, p.w / 2, p.h * 0.6),
        n = 17,
        R = 2.3,
        F: Face[] = [];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const g = (k: number) => -R + (2 * R * k) / n,
            q = (a: number, b: number) => [g(a), loss(g(a), g(b)), g(b)],
            m = loss(g(i + 0.5), g(j + 0.5));
          F.push({
            p: [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)],
            o: {
              fill: m < 0.1 ? "#3f9e63" : m < 0.45 ? MID : m < 0.8 ? "#aeddb6" : m < 1.05 ? "#d3eed2" : "#f0f9ea",
              stroke: DEEP,
              lw: 0.8,
              amp: 0.6,
            },
          });
        }
      if (f.still && !ready) for (let i = 0; i < 110; i++) roll(0.04);
      ready = true;
      roll(f.dt);
      paint(P, p, F);
      const L = (v: V2) => [v[0], loss(v[0], v[1]) + 0.09, v[1]];
      if (trail.length > 1)
        p.poly(
          trail.map((v) => P(L(v))),
          { close: false, stroke: RED, lw: 2.4, amp: 0.5 },
        );
      const at = P(L(b));
      p.dot(at[0], at[1], 8, RED);
      p.dot(at[0] - 2.5, at[1] - 3, 2.2, "#fff");
      const O = P([-R, 0, -R]),
        A = P([R + 0.5, 0, -R]),
        B = P([-R, 0, R + 0.5]),
        C = P([-R, 2, -R]);
      p.arrow(O[0], O[1], A[0], A[1], INK, 1.5);
      p.arrow(O[0], O[1], B[0], B[1], INK, 1.5);
      p.arrow(O[0], O[1], C[0], C[1], INK, 1.5);
      p.text("θ₁", A[0] + 8, A[1] + 10, INK, 16, "left");
      p.text("θ₂", B[0] + 8, B[1] + 12, INK, 16, "left");
      p.text("loss", C[0], C[1] - 14, INK, 17, "center");
    },
  };
}
