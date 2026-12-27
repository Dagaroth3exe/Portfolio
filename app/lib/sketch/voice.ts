import { type Figure, type Frame, GRN, INK, lerp, MID, Pen, PENCIL, RED } from "./core";

/** Waveforms for the three languages the voice pipelines listen in. */
export function createVoice(): Figure {
  return {
    draw(p: Pen, f: Frame) {
      const x0 = 20,
        x1 = p.w - 20,
        y = p.h * 0.42,
        A = p.h * 0.3,
        t = p.t,
        W = (x1 - x0) / 3,
        L = ["hello", "नमस्ते", "haan bolo"],
        on = Math.floor(t / 2) % 3;
      p.line(x0, y, x1, y, PENCIL, 1.2);
      for (let i = 0; i <= 30; i++) {
        const x = lerp(x0, x1, i / 30);
        p.line(x, y - (i % 10 ? 4 : 9), x, y + (i % 10 ? 4 : 9), PENCIL, 1);
      }
      L.forEach((l, i) => {
        const live = f.still || on === i;
        p.curve(
          (k) => {
            const e = Math.sin(k * Math.PI) ** 1.5 * (0.55 + 0.45 * Math.sin(k * (9 + i * 4) + i)) * (live ? 1 : 0.32);
            return [
              x0 + W * (i + k),
              y + A * e * Math.sin(k * (58 + i * 17) + (live ? t * 9 : 0)) * (0.7 + 0.3 * Math.sin(k * 23 + t * 2)),
            ];
          },
          Math.max(70, Math.floor(W / 3)),
          live ? GRN : MID,
          live ? 2.4 : 1.6,
        );
        p.text(l, x0 + W * (i + 0.5), p.h - 22, live ? RED : INK, p.w > 700 ? 24 : 17, "center");
      });
    },
  };
}
