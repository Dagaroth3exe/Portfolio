/**
 * The hand-drawn look of the site: a slightly wobbly pen on a 2D canvas, plus
 * just enough 3D (camera, boxes, painter's sort) to draw small solid models.
 * Every figure in this folder is built from these helpers.
 */

export type V2 = number[];
export type V3 = number[];
export type Project = (p: V3) => V3;
export type Transform = (p: V3) => V3;

export const PAPER = "#f5f7f1";
export const INK = "#14332a";
export const RED = "#c0261c";
export const GRN = "#1c7a43";
export const DEEP = "#0f4630";
export const MID = "#7cc795";
export const PALE = "#cfeccf";
export const PENCIL = "#4d5f54";
export const MAT = "#1e6b46";

/** [top, front, side] fills for a solid. */
export const GREENS = [PALE, MID, "#4fa86f"];
export const DARK_GREENS = ["#3f8f68", "#1f6b48", DEEP];
export const WHITES = ["#ffffff", "#eef7ea", "#dcefd9"];
export const REDS = ["#f3a79c", "#e2685b", "#cf4a3d"];
export const INKS = ["#2c6a4c", INK, "#1d4a37"];
export const DARKS = ["#5b6661", "#38423e", "#262e2b"];

export const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Eased 0→1 as t goes from a to b. */
export const seg = (t: number, a: number, b: number) => {
  const k = clamp((t - a) / (b - a), 0, 1);
  return k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
};

/** Canvas text needs real family names, which next/font exposes as CSS variables. */
const fonts = { mono: "ui-monospace, monospace", hand: "cursive", sans: "system-ui, sans-serif" };
export function readFonts() {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  const deva = get("--ff-deva");
  fonts.mono = `${get("--ff-mono")}, ${deva}, ui-monospace, monospace`;
  fonts.hand = `${get("--ff-hand")}, cursive`;
  fonts.sans = `${get("--ff-body")}, system-ui, sans-serif`;
}

export type PolyStyle = {
  fill?: string | null;
  stroke?: string | null;
  lw?: number;
  /** How far each corner may wander, in px. */
  amp?: number;
  close?: boolean;
  dash?: number[] | null;
  hatch?: string | null;
  gap?: number;
  hlw?: number;
  dir?: number;
};

export class Pen {
  amp = 1;
  /** Outline drawn behind text; null uses the paper colour. */
  halo: string | null = null;
  private n = 0;

  constructor(
    readonly c: CanvasRenderingContext2D,
    readonly w: number,
    readonly h: number,
    readonly t: number,
    /** Changes a few times a second, so lines re-wobble like hand-drawn animation. */
    readonly boil: number,
  ) {}

  /** Repeatable jitter in -0.5…0.5. */
  r() {
    this.n++;
    const x = Math.sin(this.n * 127.1 + this.boil * 311.7) * 43758.5453;
    return x - Math.floor(x) - 0.5;
  }

  style(col: string, lw = 1.6) {
    this.c.strokeStyle = col;
    this.c.lineWidth = lw;
    this.c.lineCap = "round";
    this.c.lineJoin = "round";
  }

  line(x1: number, y1: number, x2: number, y2: number, col = INK, lw?: number, dash?: number[] | null) {
    const { c, amp: a } = this;
    this.style(col, lw);
    c.setLineDash(dash ?? []);
    c.beginPath();
    c.moveTo(x1 + this.r() * a, y1 + this.r() * a);
    c.quadraticCurveTo(
      (x1 + x2) / 2 + this.r() * a * 2.4,
      (y1 + y2) / 2 + this.r() * a * 2.4,
      x2 + this.r() * a,
      y2 + this.r() * a,
    );
    c.stroke();
    c.setLineDash([]);
  }

  poly(pts: V2[], o: PolyStyle) {
    const c = this.c;
    const a = o.amp ?? this.amp;
    c.beginPath();
    pts.forEach((p, i) => {
      const x = p[0] + this.r() * a;
      const y = p[1] + this.r() * a;
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    });
    if (o.close !== false) c.closePath();
    if (o.fill) {
      c.fillStyle = o.fill;
      c.fill();
    }
    if (o.hatch) {
      c.save();
      c.clip();
      this.hatch(pts, o.hatch, o.gap ?? 6, o.hlw ?? 1, o.dir ?? 1);
      c.restore();
      tracePath(c, pts, o.close !== false);
    }
    if (o.stroke) {
      this.style(o.stroke, o.lw);
      c.setLineDash(o.dash ?? []);
      c.stroke();
      c.setLineDash([]);
    }
  }

  hatch(pts: V2[], col: string, gap: number, lw: number, dir: number) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);
    const H = y1 - y0;
    const c = this.c;
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    for (let x = x0 - H; x < x1 + H; x += gap) {
      const j = this.r() * 2;
      c.moveTo(x + j, dir > 0 ? y1 : y0);
      c.lineTo(x + H + j, dir > 0 ? y0 : y1);
    }
    c.stroke();
  }

  /** Labels are mono; `hand` switches to handwriting for the red margin notes. */
  text(s: string, x: number, y: number, col = INK, size = 16, align: CanvasTextAlign = "left", hand = false, rot = 0) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.font = hand ? `400 ${size}px ${fonts.hand}` : `500 ${Math.round(size * 0.8)}px ${fonts.mono}`;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.lineWidth = 5;
    c.lineJoin = "round";
    c.strokeStyle = this.halo ?? "rgba(245,247,241,.92)";
    c.strokeText(s, 0, 0);
    c.fillStyle = col;
    c.fillText(s, 0, 0);
    c.restore();
  }

  /** Text without the paper outline, for labels on solid colour. */
  plain(s: string, x: number, y: number, col: string, size: number, align?: CanvasTextAlign) {
    const halo = this.halo;
    this.halo = "rgba(0,0,0,0)";
    this.text(s, x, y, col, size, align);
    this.halo = halo;
  }

  dot(x: number, y: number, r: number, col = INK) {
    this.c.beginPath();
    this.c.arc(x, y, r, 0, TAU);
    this.c.fillStyle = col;
    this.c.fill();
  }

  cross(x: number, y: number, r: number, col: string, lw = 2) {
    this.line(x - r, y - r, x + r, y + r, col, lw);
    this.line(x - r, y + r, x + r, y - r, col, lw);
  }

  arrow(x1: number, y1: number, x2: number, y2: number, col?: string, lw?: number) {
    this.line(x1, y1, x2, y2, col, lw);
    const a = Math.atan2(y2 - y1, x2 - x1);
    for (const s of [-1, 1])
      this.line(x2, y2, x2 - 9 * Math.cos(a + s * 0.45), y2 - 9 * Math.sin(a + s * 0.45), col, lw);
  }

  /** Samples f over 0…1 and draws it as one stroke. */
  curve(f: (k: number) => V2, n: number, col: string, lw?: number, dash?: number[] | null) {
    const pts: V2[] = [];
    for (let i = 0; i <= n; i++) pts.push(f(i / n));
    this.poly(pts, { close: false, stroke: col, lw, dash, amp: 0.7 * this.amp });
  }

  /** Rounded panel with an optional extruded edge of `e` px. */
  card(
    x: number,
    y: number,
    w: number,
    h: number,
    o: { e?: number; r?: number; fill?: string; stroke?: string; lw?: number } = {},
  ) {
    const c = this.c;
    const e = o.e ?? 0;
    const r = o.r ?? 5;
    if (e) {
      c.fillStyle = DEEP;
      c.beginPath();
      for (let i = 1; i <= e; i++) c.roundRect(x + i, y + i, w, h, r);
      c.fill();
    }
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = o.fill ?? "#fff";
    c.fill();
    c.strokeStyle = o.stroke ?? INK;
    c.lineWidth = o.lw ?? 1.5;
    c.stroke();
  }

  /** A tick mark, drawn in as k goes 0→1. */
  tick(x: number, y: number, r: number, col: string, k = 1) {
    const a = [x - r * 0.5, y];
    const b = [x - r * 0.1, y + r * 0.42];
    const c = [x + r * 0.55, y - r * 0.42];
    const u = clamp(k * 2, 0, 1);
    const v = clamp(k * 2 - 1, 0, 1);
    this.line(a[0], a[1], lerp(a[0], b[0], u), lerp(a[1], b[1], u), col, 3);
    if (v) this.line(b[0], b[1], lerp(b[0], c[0], v), lerp(b[1], c[1], v), col, 3);
  }
}

export function tracePath(c: CanvasRenderingContext2D, pts: V2[], close = true) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  if (close) c.closePath();
}

/* ---------- 3D ---------- */

/** Orthographic camera. Returns [screenX, screenY, depth]; y is up, larger depth is further away. */
export const cam = (yaw: number, pitch: number, s: number, cx: number, cy: number): Project => {
  const a = Math.cos(yaw);
  const b = Math.sin(yaw);
  const c = Math.cos(pitch);
  const d = Math.sin(pitch);
  return (p) => {
    const x = p[0] * a - p[2] * b;
    const z = p[0] * b + p[2] * a;
    return [cx + x * s, cy - (p[1] * c + z * d) * s, z * c - p[1] * d];
  };
};

export type FaceStyle = PolyStyle & {
  /** Pulls a face toward the viewer when sorting. */
  bias?: number;
  /** Draws a ball of this radius at the first point instead of a polygon. */
  ball?: number;
  alpha?: number;
};
export type Face = { p: V3[]; o: FaceStyle };
export type SolidStyle = FaceStyle & { fills?: string[] };

const HEX_FACES = [
  [4, 5, 6, 7, 0],
  [0, 1, 5, 4, 1],
  [2, 3, 7, 6, 1],
  [1, 2, 6, 5, 2],
  [3, 0, 4, 7, 2],
];

/** Six-sided solid from 8 corners (bottom ring, then top ring). The underside is never seen, so it is skipped. */
export const hexa = (v: V3[], { fills, ...o }: SolidStyle): Face[] =>
  HEX_FACES.map((f) => ({ p: f.slice(0, 4).map((i) => v[i]), o: { ...o, fill: fills ? fills[f[4]] : o.fill } }));

export const box = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  o: SolidStyle,
  T?: Transform,
): Face[] => {
  const v = [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y0, z1],
    [x0, y0, z1],
    [x0, y1, z0],
    [x1, y1, z0],
    [x1, y1, z1],
    [x0, y1, z1],
  ];
  return hexa(T ? v.map(T) : v, o);
};

export const cylinder = (r: number, y0: number, y1: number, o: { side: string; top: string }): Face[] => {
  const n = 20;
  const at = (i: number, y: number) => [r * Math.cos((i / n) * TAU), y, r * Math.sin((i / n) * TAU)];
  const F: Face[] = [];
  const cap: V3[] = [];
  for (let i = 0; i < n; i++) {
    F.push({
      p: [at(i, y0), at(i + 1, y0), at(i + 1, y1), at(i, y1)],
      o: { fill: o.side, stroke: o.side, lw: 1, amp: 0 },
    });
    cap.push(at(i, y1));
  }
  F.push({ p: cap, o: { fill: o.top, stroke: INK, lw: 1.6, amp: 0.3, bias: 9 } });
  return F;
};

/** Rotate about the vertical axis, then move to o. */
export const spinY =
  (a: number, o: V3): Transform =>
  (p) => [o[0] + p[0] * Math.cos(a) - p[2] * Math.sin(a), o[1] + p[1], o[2] + p[0] * Math.sin(a) + p[2] * Math.cos(a)];

/** Draws faces back to front. */
export function paint(P: Project, pen: Pen, faces: Face[]) {
  faces
    .map((f) => {
      const q = f.p.map(P);
      return { q, o: f.o, d: q.reduce((s, v) => s + v[2], 0) / q.length - (f.o.bias ?? 0) };
    })
    .sort((a, b) => b.d - a.d)
    .forEach((f) => pen.poly(f.q, f.o));
}

/** Draws whole objects back to front, each sorted on its own, so solids never interleave. */
export function scene(P: Project, pen: Pen, groups: { c: V3; F: Face[] }[]) {
  groups
    .map((g) => ({ F: g.F, d: P(g.c)[2] }))
    .sort((a, b) => b.d - a.d)
    .forEach((g) => paint(P, pen, g.F));
}

/** Pale grid on the ground plane, y = 0. */
export function ground(P: Project, pen: Pen, X: number, Z: number, dz: number, col: string) {
  for (let x = -X; x <= X; x++) {
    const a = P([x, 0, -Z]);
    const b = P([x, 0, Z]);
    pen.line(a[0], a[1], b[0], b[1], col, 1);
  }
  for (let z = -Z; z <= Z + 1e-6; z += dz) {
    const a = P([-X, 0, z]);
    const b = P([X, 0, z]);
    pen.line(a[0], a[1], b[0], b[1], col, 1);
  }
}

/* ---------- figures ---------- */

export type Frame = {
  /** Seconds since the last frame; 0 when motion is reduced. */
  dt: number;
  /** Seconds since the figure first appeared. */
  age: number;
  /** Reduced motion: draw one finished frame. */
  still: boolean;
  /** Rotation added by dragging. */
  yaw: number;
  pitch: number;
  /** Pointer position on the canvas, or null when it is elsewhere. */
  pointer: V2 | null;
  /** Window pointer relative to the canvas centre, in px. */
  gaze: V2 | null;
  /** Canvas offset from the page's printed 10px grid. */
  snap: V2;
  /** Shown inside the carousel, so skip hints such as "drag me". */
  embedded?: boolean;
};

export interface Figure {
  draw(p: Pen, f: Frame): void;
  /** Loop length in seconds, for figures that restart each time they are revealed. */
  period?: number;
  tap?(x: number, y: number, w: number): void;
  /** Horizontal drag in px; `end` is true on release. */
  swipe?(dx: number, end: boolean): void;
}
