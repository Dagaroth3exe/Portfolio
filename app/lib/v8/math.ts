import { lerp, type V3 } from "../sketch/core";

/** Column-major 4x4 matrices and small vector helpers for the V8. */
export type Mat = number[];
export const PI = Math.PI;
export const RAD = PI / 180;
const mM = (a: Mat, b: Mat): Mat => {
  const o: Mat = new Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
export const mT = (x: number, y: number, z: number): Mat => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  mS = (x: number, y: number, z: number): Mat => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
export const mX = (a: number): Mat => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  },
  mZ = (a: number): Mat => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  };
export { mM };
export const mul = (...m: Mat[]) => m.reduce((a, b) => mM(a, b)),
  mP = (m: Mat, p: V3): V3 => [0, 1, 2].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]),
  mD = (m: Mat, p: V3): V3 => [0, 1, 2].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2]);
export const vs = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  va = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  vk = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k],
  vx = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  vd = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  vn = (a: V3): V3 => vk(a, 1 / (Math.hypot(...a) || 1)),
  vl = (a: V3, b: V3, k: number): V3 => a.map((x, i) => lerp(x, b[i], k));

export const IDENTITY = mS(1, 1, 1);
/** Turns something modelled along Y to lie along the crank. */
export const ALONG = mZ(-PI / 2);
/** A camera position circling `target`. */
export const orbit = (yaw: number, pitch: number, d: number, target: V3): V3 =>
  va(target, [d * Math.cos(pitch) * Math.cos(yaw), d * Math.sin(pitch), d * Math.cos(pitch) * Math.sin(yaw)]);
/** Moves something to a point. */
export const mAt = (v: V3) => mT(v[0], v[1], v[2]);
