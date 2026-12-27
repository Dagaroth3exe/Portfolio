import { type Figure, lerp, seg, type V3 } from "./core";
import { isScrolling } from "../scrolling";
import { sparkMarks } from "../v8/film";
import { orbit } from "../v8/math";
import { V8 } from "../v8/render";

/** Glass castings are outlined in green here, because the card is paper. */
const OUTLINE: V3 = [0.12, 0.42, 0.27];

/** The running V8, revving now and then. */
export function createEngine(): Figure {
  let v8: V8 | null = null;
  let drawn = "";
  let phi = 1;
  const build = () => (v8 ??= new V8(document.createElement("canvas"), true));
  // Building the model takes a moment, so do it while the page is idle and not when it scrolls into view
  if ("requestIdleCallback" in window) {
    const wait = () => {
      if (document.documentElement.classList.contains("v8-on")) setTimeout(wait, 1000);
      else requestIdleCallback(build, { timeout: 8000 });
    };
    setTimeout(wait, 1500);
  }
  return {
    draw(p, f) {
      const engine = build();
      if (engine.dead) {
        p.text("This drawing needs WebGL.", p.w / 2, p.h / 2, undefined, 17, "center");
        return;
      }
      // The last picture is good enough while the page is moving
      const size = `${p.w}x${p.h}`;
      if (drawn !== size || !isScrolling()) {
        drawn = size;
        const beat = p.t % 9;
        const rev = seg(beat, 5, 6.2) * (1 - seg(beat, 7, 8.4));
        phi += f.dt * lerp(2.6, 13, rev);
        const target: V3 = [0, 1.1, 0];
        const distance = 10.4 * Math.max(1, 1.6 / (p.w / p.h));
        engine.render(
          {
            phi,
            eye: orbit(0.8 + 0.35 * Math.sin(p.t * 0.25) + f.yaw, 0.28 + f.pitch, distance, target),
            target,
            t: p.t,
            glassColor: OUTLINE,
          },
          p.w,
          p.h,
        );
        engine.pace(f.dt * 1000);
      }
      p.c.drawImage(engine.cv, 0, 0, p.w, p.h);
      sparkMarks(p, engine, 0.6);
    },
  };
}
