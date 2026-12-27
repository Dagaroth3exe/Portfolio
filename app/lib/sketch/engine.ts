import { type Figure, lerp, seg, type V3 } from "./core";
import { orbit } from "../v8/math";
import { V8 } from "../v8/render";
import { sparkMarks } from "../v8/film";

/** Glass castings are outlined in green here, because the card is paper. */
const OUTLINE: V3 = [0.12, 0.42, 0.27];

/** The running V8, revving now and then. */
export function createEngine(): Figure {
  let v8: V8 | null = null;
  let phi = 1;
  return {
    draw(p, f) {
      v8 ??= new V8(document.createElement("canvas"));
      if (v8.dead) {
        p.text("This drawing needs WebGL.", p.w / 2, p.h / 2, undefined, 17, "center");
        return;
      }
      const beat = p.t % 9;
      const rev = seg(beat, 5, 6.2) * (1 - seg(beat, 7, 8.4));
      phi += f.dt * lerp(2.6, 13, rev);
      const target: V3 = [0, 1.1, 0];
      v8.render(
        {
          phi,
          eye: orbit(
            0.8 + 0.35 * Math.sin(p.t * 0.25) + f.yaw,
            0.28 + f.pitch,
            10.4 * Math.max(1, 1.6 / (p.w / p.h)),
            target,
          ),
          target,
          t: p.t,
          glassColor: OUTLINE,
        },
        p.w,
        p.h,
      );
      v8.pace(f.dt * 1000);
      p.c.drawImage(v8.cv, 0, 0, p.w, p.h);
      sparkMarks(p, v8, 0.6);
    },
  };
}
