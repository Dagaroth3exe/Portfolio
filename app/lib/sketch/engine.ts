import {
  box,
  cam,
  cylinder,
  DARK_GREENS,
  DARKS,
  type Face,
  type Figure,
  GREENS,
  GRN,
  INK,
  lerp,
  MID,
  paint,
  PALE,
  PENCIL,
  RED,
  TAU,
  type V3,
  WHITES,
} from "./core";

/** A four-stroke cycle is two crank turns, starting at the bang (piston at the top, just fired). */
const CYCLE = 2 * TAU;
const STROKES = ["bang", "blow", "suck", "squeeze"];
/** Gas colour in the cylinder during each stroke. */
const GAS = ["#e2685b", "#b9c4bd", PALE, MID];
/** How far behind cylinder 1 each one fires, for the usual 1-3-4-2 order. */
const FIRES_AT = [0, 3, 1, 2].map((n) => n * Math.PI);

const THROW = 0.36;
const ROD = 1.05;
const DECK = 2.02; // underside of the head

/** Piston-pin height above the crank for crank angle a (0 = top). */
const pinHeight = (a: number) => THROW * Math.cos(a) + Math.sqrt(ROD ** 2 - (THROW * Math.sin(a)) ** 2);
/** Cylinder volume swept, 0 at the top and 1 at the bottom. */
const swept = (a: number) => (THROW + ROD - pinHeight(a)) / (2 * THROW);

/** Ideal-ish cylinder pressure through the cycle, 0…1 on a square-root scale so all four strokes stay visible. */
function pressure(a: number) {
  const clearance = 0.12;
  const v = swept(a);
  const stroke = Math.floor(a / Math.PI);
  const squeeze = ((1 + clearance) / (clearance + v)) ** 1.3;
  const p = stroke === 0 ? 3 * squeeze : stroke === 3 ? squeeze : stroke === 1 ? 1.7 : 0.6;
  return Math.sqrt(p / (3 * ((1 + clearance) / clearance) ** 1.3));
}

/** A cutaway four-cylinder engine, with cylinder 1 traced on a pressure–volume graph. */
export function createEngine(): Figure {
  return {
    draw(p, f) {
      const angle = f.still ? 0.9 : p.t * 2.6;
      const wide = p.w >= 340;
      const ew = wide ? p.w * 0.7 : p.w;
      const s = Math.min(ew / 4.75, p.h / 3.4);
      const P = cam(
        0.3 + f.yaw + (f.still ? 0 : 0.06 * Math.sin(p.t * 0.4)),
        0.2 + f.pitch * 0.5,
        s,
        ew * 0.49,
        p.h * 0.84,
      );
      const solid = (fills: string[]) => ({ fills, stroke: INK, lw: 1.3, amp: 0.35 });
      p.amp = 0.5;

      // Back half of the block, then the head, both behind the moving parts
      paint(P, p, box(-2, 2, 0.62, DECK, 0.42, 0.5, solid(WHITES)));
      paint(P, p, box(-2, 2, DECK, DECK + 0.2, -0.1, 0.5, solid(DARK_GREENS)));

      const cylinders = FIRES_AT.map((lag, i) => {
        const a = (((angle - lag) % CYCLE) + CYCLE) % CYCLE;
        return { x: -1.5 + i, a, stroke: Math.floor(a / Math.PI), crown: 0.12 + pinHeight(a) + 0.2 };
      });

      // Crank: main shaft and flywheel
      paint(P, p, box(-2.15, 2.1, 0.05, 0.19, -0.07, 0.07, solid(DARKS)));
      const wheel: V3[] = [];
      for (let i = 0; i < 26; i++)
        wheel.push([2.12, 0.12 + 0.5 * Math.cos((i / 26) * TAU), 0.5 * Math.sin((i / 26) * TAU)]);

      for (const { x, a, stroke, crown } of [...cylinders].reverse()) {
        // Gas between piston and head
        p.poly(
          [
            [x - 0.4, crown, 0],
            [x + 0.4, crown, 0],
            [x + 0.4, DECK, 0],
            [x - 0.4, DECK, 0],
          ].map(P),
          { fill: GAS[stroke], amp: 0 },
        );
        // Bore walls
        for (const side of [-0.43, 0.43]) {
          const top = P([x + side, DECK, 0]);
          const foot = P([x + side, 0.66, 0]);
          p.line(top[0], top[1], foot[0], foot[1], INK, 2);
        }

        // Crank throw, con-rod, piston
        const pin = P([x, 0.12 + THROW * Math.cos(a), THROW * Math.sin(a)]);
        const main = P([x, 0.12, 0]);
        const gudgeon = P([x, crown - 0.2, 0]);
        p.line(main[0], main[1], pin[0], pin[1], INK, 0.24 * s);
        p.line(main[0], main[1], pin[0], pin[1], "#5b6661", 0.17 * s);
        p.line(pin[0], pin[1], gudgeon[0], gudgeon[1], INK, 0.15 * s);
        p.line(pin[0], pin[1], gudgeon[0], gudgeon[1], "#fff", 0.09 * s);
        p.dot(pin[0], pin[1], 0.08 * s, RED);
        const piston: Face[] = cylinder(0.39, crown - 0.36, crown, { side: "#5fb57f", top: PALE });
        paint(
          P,
          p,
          piston.map((face) => ({ ...face, p: face.p.map((v) => [v[0] + x, v[1], v[2]]) })),
        );
        for (const dy of [0.08, 0.15]) {
          const l = P([x - 0.38, crown - dy, 0]);
          const r = P([x + 0.38, crown - dy, 0]);
          p.line(l[0], l[1] + 0.07 * s, r[0], r[1] + 0.07 * s, INK, 1);
        }

        // Valves: intake opens on "suck", exhaust on "blow"
        for (const [side, opens, colour] of [
          [-0.2, 2, GRN],
          [0.2, 1, PENCIL],
        ] as const) {
          const lift = stroke === opens ? 0.15 * Math.sin(a % Math.PI) : 0;
          const stem = P([x + side, DECK + 0.42 - lift, 0]);
          const head = P([x + side, DECK - 0.03 - lift, 0]);
          p.line(stem[0], stem[1], head[0], head[1], colour, 2.6);
          p.line(head[0] - 0.12 * s, head[1], head[0] + 0.12 * s, head[1], colour, 3.4);
        }
        // Spark
        if (a < 0.55) {
          const at = P([x, DECK - 0.1, 0]);
          for (let i = 0; i < 8; i++) {
            const r = (i % 2 ? 0.16 : 0.27) * s * (1 - a);
            p.line(
              at[0],
              at[1],
              at[0] + r * Math.cos((i / 8) * TAU),
              at[1] + r * Math.sin((i / 8) * TAU),
              i % 2 ? "#fff" : RED,
              2.4,
            );
          }
        }
      }
      p.poly(wheel.map(P), { fill: GREENS[2], stroke: INK, lw: 1.8, amp: 0.3 });
      const hub = P([2.12, 0.12, 0]);
      for (let i = 0; i < 3; i++) {
        const rim = P([2.12, 0.12 + 0.42 * Math.cos(angle + (i / 3) * TAU), 0.42 * Math.sin(angle + (i / 3) * TAU)]);
        p.line(hub[0], hub[1], rim[0], rim[1], INK, 1.6);
      }

      const first = cylinders[0];
      const label = P([first.x, DECK + 0.5, 0]);
      p.text("1", label[0], label[1] - 8, RED, 17, "center");
      if (!wide) {
        p.text(STROKES[first.stroke], p.w / 2, 14, RED, 23, "center", true);
        return;
      }

      // Cylinder 1 on the P–V graph
      const x0 = p.w * 0.76;
      const x1 = p.w - 12;
      const y0 = p.h * 0.24;
      const y1 = p.h * 0.8;
      const at = (a: number) => [lerp(x0 + 10, x1 - 8, swept(a)), lerp(y1 - 5, y0 + 6, pressure(a))];
      p.arrow(x0, y1, x1 + 6, y1, INK, 1.5);
      p.arrow(x0, y1, x0, y0 - 12, INK, 1.5);
      p.text("volume", x1, y1 + 15, INK, 15, "right");
      p.text("pressure", x0 - 13, (y0 + y1) / 2, INK, 15, "center", false, -Math.PI / 2);
      for (let i = 0; i < 4; i++)
        p.curve(
          (k) => at(Math.min((i + k) * Math.PI, (i + 1) * Math.PI - 1e-6)),
          22,
          i === first.stroke ? RED : GRN,
          i === first.stroke ? 2.8 : 1.6,
        );
      const dot = at(first.a);
      p.dot(dot[0], dot[1], 5.5, RED);
      p.text(STROKES[first.stroke], (x0 + x1) / 2 + 8, y0 - 26, RED, 24, "center", true);
    },
  };
}
