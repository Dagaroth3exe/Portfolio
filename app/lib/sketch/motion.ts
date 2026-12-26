import { clamp, type Figure, type Frame, GRN, INK, lerp, Pen, PENCIL, RED } from "./core";

/** The site's own easing curve, cubic-bezier(.16, 1, .3, 1), driving a ball. */
export function createMotion(): Figure {
  return {
    draw(p: Pen, f: Frame) {
      const x0 = 52,
        y1 = p.h - 46,
        x1 = p.w - 64,
        y0 = 44,
        bz = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3,
        X = (k: number) => lerp(x0, x1, k),
        Y = (k: number) => lerp(y1, y0, k),
        ease = (x: number) => {
          let a = 0,
            b = 1;
          for (let i = 0; i < 18; i++) {
            const m = (a + b) / 2;
            if (bz(0.16, 0.3, m) < x) a = m;
            else b = m;
          }
          return bz(1, 1, (a + b) / 2);
        };
      p.arrow(x0, y1, x1 + 24, y1, INK, 1.7);
      p.arrow(x0, y1, x0, y0 - 24, INK, 1.7);
      for (let i = 1; i <= 10; i++) {
        p.line(X(i / 10), y1 - 4, X(i / 10), y1 + 4, INK, 1);
        p.line(x0 - 4, Y(i / 10), x0 + 4, Y(i / 10), INK, 1);
      }
      p.line(X(0), Y(0), X(1), Y(1), PENCIL, 1.2, [4, 5]);
      p.line(X(0), Y(0), X(0.16), Y(1), RED, 1.4);
      p.line(X(1), Y(1), X(0.3), Y(1), RED, 1.4);
      p.dot(X(0.16), Y(1), 5, RED);
      p.dot(X(0.3), Y(1), 5, RED);
      p.curve((k) => [X(bz(0.16, 0.3, k)), Y(bz(1, 1, k))], 50, GRN, 3.4);
      const t = f.still ? 0.35 : clamp((p.t % 2.6) / 1.7, 0, 1),
        e = ease(t);
      p.line(X(t), y1, X(t), Y(e), INK, 1, [3, 4]);
      p.line(X(t), Y(e), x1 + 34, Y(e), INK, 1, [3, 4]);
      p.dot(X(t), Y(e), 6, INK);
      for (let i = 6; i >= 0; i--) {
        const k = ease(clamp(t - i * 0.035, 0, 1)),
          c = p.c;
        c.globalAlpha = i ? 0.32 - 0.04 * i : 1;
        p.dot(x1 + 34, Y(k), 14, RED);
        c.globalAlpha = 1;
      }
      p.dot(x1 + 30, Y(e) - 5, 4, "#fff");
      p.text("cubic-bezier(.16, 1, .3, 1)", X(0.97), Y(0.42), INK, 15, "right");
      p.text("time", X(1), y1 + 22, INK, 16, "right");
      p.text("how far", x0 - 26, (y0 + y1) / 2, INK, 16, "center", false, -Math.PI / 2);
    },
  };
}
