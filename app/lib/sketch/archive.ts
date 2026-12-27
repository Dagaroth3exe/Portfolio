import {
  type Face,
  type V3,
  type V2,
  box,
  cam,
  clamp,
  cylinder,
  DARK_GREENS,
  DEEP,
  type Figure,
  GREENS,
  GRN,
  INK,
  lerp,
  MID,
  paint,
  PALE,
  Pen,
  PENCIL,
  RED,
  REDS,
  scene,
  seg,
  spinY,
  TAU,
  WHITES,
} from "./core";

/**
 * How each archive project works, as a short loop. The people, messages and dates are made up;
 * the steps follow the write-ups in content.ts.
 */

/** The step strip under each preview, with the current step in red. */
function steps(p: Pen, L: string[], on: number) {
  const y = p.h - 15,
    W = p.w / L.length;
  L.forEach((s, i) => {
    const x = W * (i + 0.5);
    p.text(s, x, y, i === on ? RED : PENCIL, p.w < 400 ? 15 : 17, "center");
    if (i && W > 82) p.arrow(W * i - 7, y, W * i + 7, y, PENCIL, 1.2);
  });
}

/** VaultAI: a command becomes a tool call, a confirmation, then a file leaving the vault. */
export function createVault(): Figure {
  return {
    period: 9,
    draw(p: Pen) {
      const L = 9,
        u = p.t % L,
        q = [
          ["share it with Priya", "share_file()", "Share with Priya?"],
          ["इसका नाम बदल दो", "rename_file()", "Rename this file?"],
          ["isko Finance mein daalo", "move_file()", "Move to Finance?"],
        ][Math.floor(p.t / L) % 3],
        w = p.w,
        h = p.h - 26,
        s = h / 2.75,
        P = cam(-0.42, 0.32, s, w * 0.46, h * 0.86),
        on = u < 2.2 ? 0 : u < 3.7 ? 1 : u < 5.3 ? 2 : 3;
      p.amp = 0.5;
      const open = seg(u, 5.4, 6) - seg(u, 8.2, 8.8),
        F = box(-0.8, 0.8, 0, 1.5, -0.6, 0.6, { fills: DARK_GREENS, stroke: "#0b2a1e", lw: 1.6 });
      paint(P, p, F);
      p.poly(
        [
          [-0.63, 0.14, -0.61],
          [0.63, 0.14, -0.61],
          [0.63, 1.36, -0.61],
          [-0.63, 1.36, -0.61],
        ].map(P),
        { fill: "#08241a", stroke: "#0b2a1e", lw: 1.4 },
      );
      for (const y of [0.5, 0.9]) {
        const a = P([-0.6, y, -0.605]),
          b = P([0.6, y, -0.605]);
        p.line(a[0], a[1], b[0], b[1], "#3f8f68", 2);
      }
      const T = spinY(-open * 1.75, [-0.65, 0, -0.62]);
      paint(P, p, box(0, 1.3, 0.1, 1.4, -0.09, 0, { fills: GREENS, stroke: INK, lw: 1.6 }, T));
      const dl = [];
      for (let i = 0; i < 16; i++)
        dl.push(P(T([0.85 + 0.2 * Math.cos((i / 16) * TAU), 0.76 + 0.2 * Math.sin((i / 16) * TAU), -0.1])));
      if (open < 0.75) {
        p.poly(dl, { fill: "#fff", stroke: INK, lw: 1.6, amp: 0.2 });
        const a = P(T([0.85, 0.76, -0.1])),
          r = u * (u > 5 ? 3 : 0.4),
          b = P(T([0.85 + 0.17 * Math.cos(r), 0.76 + 0.17 * Math.sin(r), -0.1]));
        p.line(a[0], a[1], b[0], b[1], RED, 2.4);
      }
      const say = q[0].slice(0, Math.ceil(q[0].length * clamp(u / 1.7, 0, 1))),
        bw = Math.max(150, q[0].length * 8 + 26);
      p.card(12, 12, bw, 34, { r: 5 });
      p.plain(say, 25, 30, INK, 16);
      const A = u < 2 ? 11 : 2.5;
      for (let i = 0; i < 15; i++) {
        const x = 20 + i * 6,
          y = 70,
          a = A * Math.abs(Math.sin(i * 1.7 + p.t * 9)) + 2;
        p.line(x, y - a, x, y + a, u < 2 ? RED : MID, 2.6);
      }
      if (u > 2.2 && u < 3.9) {
        const k = seg(u, 2.2, 3.5),
          v = P([0, 0.8, -0.6]),
          x = lerp(74, v[0], k),
          y = lerp(104, v[1] - 10, k);
        p.card(x - 56, y - 14, 112, 28, { fill: INK, r: 14 });
        p.plain(q[1], x, y + 1, "#fff", 16, "center");
      }
      const kc = seg(u, 3.7, 4.1) * (1 - seg(u, 8.4, 8.9));
      if (kc > 0) {
        const cw = 146,
          x = w - cw - 14 + (1 - kc) * (cw + 30),
          // Below the spoken line when there is no room beside it
          y = bw + cw + 36 > w ? 56 : 16;
        p.card(x, y, cw, 78, { e: 4 });
        p.plain(q[2], x + cw / 2, y + 22, INK, 15.5, "center");
        const yes = u > 5;
        p.card(x + 30, y + 40, cw - 60, 26, { fill: yes ? GRN : "#fff", stroke: GRN, r: 4 });
        if (yes) p.tick(x + cw / 2, y + 53, 11, "#fff", clamp((u - 5) * 3, 0, 1));
        else p.plain("Confirm", x + cw / 2, y + 54, GRN, 15, "center");
      }
      if (u > 5.8 && u < 8.9) {
        const a = P([0, 0.7, -0.7]),
          k = seg(u, 5.9, 7.1),
          x = lerp(a[0], w - 74, k),
          y = lerp(a[1], h * 0.68, k) - 34 * Math.sin(k * Math.PI),
          z = lerp(0.5, 1, k);
        p.poly(
          [
            [x - 20 * z, y - 26 * z],
            [x + 10 * z, y - 26 * z],
            [x + 20 * z, y - 15 * z],
            [x + 20 * z, y + 26 * z],
            [x - 20 * z, y + 26 * z],
          ],
          { fill: "#fff", stroke: INK, lw: 1.7 },
        );
        for (let i = 0; i < 3; i++)
          p.line(x - 11 * z, y - 6 * z + i * 9 * z, x + 11 * z, y - 6 * z + i * 9 * z, MID, 2);
        if (k === 1) p.tick(x + 26, y + 22, 16, RED, clamp((u - 7.1) * 2.5, 0, 1));
      }
      steps(p, ["hear", "call tool", "confirm", "done"], on);
    },
  };
}

/** Support chatbot: the LLM proposes, the policy gate routes to one of four outcomes. */
export function createSupport(): Figure {
  return {
    period: 4.4,
    draw(p: Pen) {
      const L = 4.4,
        u = p.t % L,
        q = [
          { say: "arrived broken, photo attached", to: 3 },
          { say: "way past the return window", to: 0 },
          { say: "no photo of the damage yet", to: 2 },
          { say: "it made me feel sick", to: 1 },
        ][Math.floor(p.t / L) % 4],
        w = p.w,
        h = p.h - 26,
        s = Math.min(w / 7.9, h / 3.95),
        P = cam(0.16, 0.72, s, w * (w < 400 ? 0.36 : 0.4), h * 0.64),
        Z = [1.35, 0.45, -0.45, -1.35],
        NM = ["deny", "human", "verify", "approve"],
        on = u < 1 ? 0 : u < 2 ? 1 : u < 3 ? 2 : 3;
      p.amp = 0.5;
      for (let x = -3; x <= 3; x++) {
        const a = P([x, 0, -1.8]),
          b = P([x, 0, 1.8]);
        p.line(a[0], a[1], b[0], b[1], "rgba(30,107,70,.16)", 1);
      }
      const ln = (a: V2, b: V2, col: string, lw: number) => {
        const A = P([a[0], 0.02, a[1]]),
          B = P([b[0], 0.02, b[1]]);
        p.line(A[0], A[1], B[0], B[1], col, lw);
      };
      ln([-3.1, 0], [0.9, 0], INK, 2.4);
      Z.forEach((z, i) => {
        const hot = i === q.to && u > 2.5;
        ln([0.9, 0], [1.5, z], hot ? RED : PENCIL, hot ? 3 : 1.4);
        ln([1.5, z], [2.4, z], hot ? RED : PENCIL, hot ? 3 : 1.4);
      });
      const G: { c: V3; F: Face[] }[] = [],
        bx = (x: number, z: number, r: number, hh: number, fl: string[]) =>
          G.push({ c: [x, 0, z], F: box(x - r, x + r, 0, hh, z - r, z + r, { fills: fl, stroke: INK, lw: 1.6 }) }),
        near = (a: number, b: number) => u > a && u < b;
      bx(-1.35, 0, 0.42, near(1, 1.7) ? 0.85 : 0.66, WHITES);
      bx(0.7, 0, 0.46, near(2, 2.7) ? 1.12 : 0.92, DARK_GREENS);
      Z.forEach((z, i) => {
        const hot = i === q.to && u > 3.2;
        bx(2.75, z, 0.32, hot ? 0.5 : 0.3, hot ? REDS : i === 3 ? GREENS : WHITES);
      });
      let x, z;
      if (u < 2.4) {
        x = lerp(-3.1, 0.7, seg(u, 0, 1) * 0.42 + seg(u, 1.3, 2.3) * 0.58);
        z = 0;
      } else {
        const k = seg(u, 2.5, 3.3),
          t = Z[q.to];
        x = lerp(1.1, 2.75, k);
        z = t * clamp(k * 2.6, 0, 1);
      }
      if (u < 3.35)
        G.push({
          c: [x, 0, z],
          F: box(x - 0.17, x + 0.17, 0.03, 0.37, z - 0.17, z + 0.17, {
            fills: u < 2.4 ? WHITES : REDS,
            stroke: INK,
            lw: 1.5,
          }),
        });
      scene(P, p, G);
      const a = P([-1.35, 0.95, 0]),
        b = P([0.7, 1.42, 0]);
      p.text(w < 400 ? "LLM" : "LLM proposes", a[0] - 6, a[1] - 13, u > 1 && u < 2 ? RED : INK, 16, "center");
      p.text(w < 400 ? "policy" : "policy decides", b[0], b[1] - 13, u > 2 && u < 3 ? RED : INK, 16, "center");
      Z.forEach((zz, i) => {
        const e = P([3.2, 0.12, zz]);
        p.text(NM[i], e[0] + 2, e[1], i === q.to && u > 3.2 ? RED : INK, 16);
      });
      const bw = q.say.length * 7.7 + 26;
      p.card(12, 12, Math.min(bw, w - 24), 34, {});
      p.plain(q.say.slice(0, Math.ceil(q.say.length * clamp(u / 0.8, 0, 1))), 25, 30, INK, 16);
      steps(p, ["message", "propose", "policy", "act"], on);
    },
  };
}

/** Microfinance chatbot: session check, record lookup, answer in Hindi. */
export function createLoan(): Figure {
  return {
    period: 8,
    draw(p: Pen) {
      const L = 8,
        u = p.t % L,
        w = p.w,
        h = p.h - 26,
        ph = h - 22,
        pw = Math.min(170, w * 0.46),
        x = 14,
        y = 10,
        on = u < 2 ? 0 : u < 3.4 ? 1 : u < 5 ? 2 : 3;
      p.amp = 0.5;
      p.card(x, y, pw, ph, { e: 7, r: 14, lw: 2 });
      p.card(x + pw / 2 - 18, y + 7, 36, 5, { fill: INK, r: 3 });
      const script = pw < 150 ? 14 : 17;
      const Q = "मेरी अगली EMI कब है?",
        k = clamp(u / 1.5, 0, 1);
      p.card(x + 12, y + 24, pw - 24, 54, { fill: PALE, stroke: MID, r: 8 });
      const sh = Q.slice(0, Math.ceil(Q.length * k));
      p.plain(sh.slice(0, 13), x + 22, y + 41, INK, script);
      p.plain(sh.slice(14), x + 22, y + 63, INK, script);
      if (u > 2 && u < 5.3)
        for (let i = 0; i < 3; i++) p.dot(x + 26 + i * 13, y + 98 + 3 * Math.sin(p.t * 7 + i), 3.4, GRN);
      if (u > 5.3) {
        p.card(x + 12, y + 88, pw - 24, 54, { fill: GRN, stroke: DEEP, r: 8 });
        p.plain("आपकी अगली EMI", x + 22, y + 105, "#fff", script);
        p.plain("5 तारीख को है", x + 22, y + 127, "#fff", script);
      }
      const X0 = x + pw + 12,
        X2 = w - 46,
        lx = lerp(X0, X2 - 34, 0.5),
        my = h * 0.5;
      p.line(X0, my, X2 - 34, my, PENCIL, 1.6, [5, 5]);
      const s = Math.min(h / 4.4, w * 0.115),
        P = cam(0, 0.42, s, X2 - 6, my + s * 0.75);
      for (let i = 0; i < 3; i++)
        paint(
          P,
          p,
          cylinder(0.72, i * 0.5, i * 0.5 + 0.44, {
            side:
              u > 3.4 && u < 5 && i === 2 - Math.floor((u - 3.4) / 0.54) ? "#e2685b" : i % 2 ? "#5fb57f" : "#3f9e63",
            top: PALE,
          }),
        );
      const ok = u > 2.9;
      p.dot(lx, my, 19, ok && u < 7.6 ? GRN : "#fff");
      p.style(INK, 1.6);
      p.c.beginPath();
      p.c.arc(lx, my, 19, 0, TAU);
      p.c.stroke();
      if (ok && u < 7.6) p.tick(lx, my, 15, "#fff", clamp((u - 2.9) * 3, 0, 1));
      else {
        p.card(lx - 7, my - 3, 14, 11, { fill: INK, r: 2 });
        p.c.beginPath();
        p.c.arc(lx, my - 4, 5, Math.PI, 0);
        p.style(INK, 2);
        p.c.stroke();
      }
      p.text("session", lx, my + 32, INK, 15, "center");
      p.text("records", X2 - 6, P([0, 1.5, 0.7])[1] - 13, INK, 15, "center");
      let dx: number | null = null;
      if (u > 2 && u < 2.8) dx = lerp(X0, lx - 20, seg(u, 2, 2.8));
      else if (u > 3 && u < 3.6) dx = lerp(lx + 20, X2 - 36, seg(u, 3, 3.6));
      else if (u > 4.7 && u < 5.4) dx = lerp(X2 - 36, X0, seg(u, 4.7, 5.4));
      if (dx !== null) p.dot(dx, my, 6, RED);
      steps(p, ["ask", "check", "read", "answer"], on);
    },
  };
}

/** A simple original face, r px tall from centre to chin. */
function who(p: Pen, x: number, y: number, r: number, a: number, o?: string) {
  const c = p.c;
  c.globalAlpha = a;
  const el = (cx: number, cy: number, rx: number, ry: number, fill: string, line = false) => {
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
    if (line) {
      p.style(INK, 1.7);
      c.stroke();
    }
  };
  c.beginPath();
  c.moveTo(x - r * 1.5, y + r * 2.3);
  c.quadraticCurveTo(x - r * 1.4, y + r * 1.25, x, y + r * 1.2);
  c.quadraticCurveTo(x + r * 1.4, y + r * 1.25, x + r * 1.5, y + r * 2.3);
  c.closePath();
  c.fillStyle = o ?? MID;
  c.fill();
  p.style(INK, 1.7);
  c.stroke();
  el(x, y, r * 0.82, r * 1.08, "#fdf6ea", true);
  c.beginPath();
  c.moveTo(x - r * 0.86, y - r * 0.1);
  c.quadraticCurveTo(x - r * 0.95, y - r * 1.3, x, y - r * 1.28);
  c.quadraticCurveTo(x + r * 0.95, y - r * 1.3, x + r * 0.86, y - r * 0.1);
  c.quadraticCurveTo(x + r * 0.6, y - r * 0.62, x, y - r * 0.6);
  c.quadraticCurveTo(x - r * 0.6, y - r * 0.62, x - r * 0.86, y - r * 0.1);
  c.fillStyle = INK;
  c.fill();
  el(x - r * 0.32, y, r * 0.085, r * 0.12, INK);
  el(x + r * 0.32, y, r * 0.085, r * 0.12, INK);
  c.beginPath();
  c.arc(x, y + r * 0.35, r * 0.3, 0.25, Math.PI - 0.25);
  p.style(INK, 1.9);
  c.stroke();
  c.globalAlpha = 1;
}

/** Face attendance: reject dark and blurry frames, pick the main face, mark present. */
export function createFace(): Figure {
  return {
    period: 10,
    draw(p: Pen) {
      const L = 10,
        u = p.t % L,
        k = Math.floor(u / 2.5),
        v = u % 2.5,
        w = p.w,
        h = p.h - 26,
        fw = Math.min(w - 28, h * 1.42),
        x = (w - fw) / 2,
        y = 10,
        fh = h - 20,
        c = p.c,
        cx = w / 2,
        cy = y + fh * 0.4,
        r = fh * 0.21;
      p.amp = 0.4;
      p.card(x, y, fw, fh, { fill: "#e3efe2", e: 5, r: 8 });
      c.save();
      c.beginPath();
      c.roundRect(x, y, fw, fh, 8);
      c.clip();
      if (k === 1) for (let i = -3; i <= 3; i++) who(p, cx + i * 7 + 3 * Math.sin(p.t * 9), cy, r, 0.2);
      else {
        if (k === 2) {
          who(p, x + fw * 0.16, cy + r * 0.5, r * 0.66, 1, PALE);
          who(p, x + fw * 0.85, cy + r * 0.45, r * 0.62, 1, PALE);
        }
        who(p, cx, cy, r, 1);
      }
      if (k === 0) {
        c.fillStyle = "rgba(6,26,18,.74)";
        c.fillRect(x, y, fw, fh);
      }
      const sc = y + fh * ((p.t * 0.55) % 1);
      if (k !== 0 || v < 1.1) p.line(x + 4, sc, x + fw - 4, sc, "rgba(192,38,28,.55)", 2);
      c.restore();
      const br = (X: number, Y: number, R: number, col: string, lw: number) => {
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            p.line(X + a * R, Y + b * R * 1.15, X + a * R * 0.55, Y + b * R * 1.15, col, lw);
            p.line(X + a * R, Y + b * R * 1.15, X + a * R, Y + b * R * 0.7, col, lw);
          }
      };
      if (k === 2 && v > 0.5) {
        br(x + fw * 0.16, cy + r * 0.5, r * 0.9, PENCIL, 1.4);
        br(x + fw * 0.85, cy + r * 0.45, r * 0.86, PENCIL, 1.4);
        if (v > 1.1) br(cx, cy, r * 1.4, RED, 3);
      }
      if (k === 3) {
        br(cx, cy, r * 1.4, GRN, 3);
        [
          [-0.32, 0],
          [0.32, 0],
          [0, 0.18],
          [-0.25, 0.42],
          [0.25, 0.42],
          [-0.7, 0.1],
          [0.7, 0.1],
          [0, 0.95],
          [-0.45, 0.72],
          [0.45, 0.72],
        ].forEach((a, i, A) => {
          if (v * 7 > i) {
            p.dot(cx + a[0] * r, cy + a[1] * r, 2.8, RED);
            if (i > 1)
              p.line(cx + a[0] * r, cy + a[1] * r, cx + A[i - 2][0] * r, cy + A[i - 2][1] * r, "rgba(192,38,28,.5)", 1);
          }
        });
      }
      if (v > 1) {
        const t = ["too dark, retake", "blurry, retake", "main face picked", "present"][k],
          good = k > 1,
          W = t.length * 8 + (k === 3 ? 48 : 26);
        p.card(cx - W / 2, y + fh - 42, W, 30, { fill: good ? GRN : RED, stroke: good ? DEEP : "#7a140d", r: 4 });
        p.plain(t, cx + (k === 3 ? 10 : 0), y + fh - 26, "#fff", 16.5, "center");
        if (k === 3) p.tick(cx - W / 2 + 18, y + fh - 27, 12, "#fff", clamp((v - 1.1) * 3, 0, 1));
      }
      steps(p, ["light", "blur", "pick", "present"], k);
    },
  };
}

/** Model soups: three fine-tunes averaged into one model. */
export function createSoup(): Figure {
  return {
    period: 9,
    draw(p: Pen) {
      const L = 9,
        u = p.t % L,
        w = p.w,
        h = p.h - 26,
        s = h / 3.5,
        P = cam(0.35, 0.5, s, w / 2, h * 0.82),
        on = u < 1.6 ? 0 : u < 4 ? 1 : u < 6 ? 2 : 3,
        CL = [REDS, WHITES, DARK_GREENS],
        NM = ["lr", "data", "seed"];
      p.amp = 0.5;
      const gr = [];
      for (let i = 0; i < 24; i++)
        gr.push(P([1.35 * Math.cos((i / 24) * TAU), -0.02, 1.35 * Math.sin((i / 24) * TAU)]));
      p.poly(gr, { fill: "#e3efe2", stroke: null, amp: 0 });
      paint(P, p, cylinder(1.02, 0, 0.95, { side: "#1f6b48", top: DEEP }));
      const rim = (r: number, y: number) => {
          const q = [];
          for (let i = 0; i < 28; i++) q.push(P([r * Math.cos((i / 28) * TAU), y, r * Math.sin((i / 28) * TAU)]));
          return q;
        },
        mix = clamp((u - 2.4) / 3, 0, 1);
      p.poly(rim(0.9, 0.93), { fill: mix > 0.6 ? MID : mix > 0.05 ? "#aeddb6" : PALE, stroke: INK, lw: 1.5, amp: 0.3 });
      if (u > 2.2 && u < 8.4)
        for (let j = 1; j < 4; j++)
          p.curve(
            (k) => {
              const a = k * TAU * 0.8 + j * 2 + p.t * 2.4;
              return P([0.24 * j * Math.cos(a), 0.94, 0.24 * j * Math.sin(a)]);
            },
            16,
            j === 1 ? RED : j === 2 ? "#fff" : DEEP,
            2,
          );
      for (const m of [-1, 1]) {
        const a = P([m * 1.02, 0.7, 0]),
          b = P([m * 1.32, 0.7, 0]);
        p.line(a[0], a[1], b[0], b[1], INK, 7);
        p.line(a[0], a[1], b[0], b[1], MID, 3.5);
      }
      const cube = (x: number, y: number, z: number, r: number, fl: string[], a: number) =>
        paint(P, p, box(-r, r, -r, r, -r, r, { fills: fl, stroke: INK, lw: 1.6 }, spinY(a, [x, y, z])));
      NM.forEach((n, i) => {
        const k = clamp((u - 1.6 - i * 0.65) / 0.75, 0, 1),
          f = k * k;
        if (k >= 1) return;
        const x = lerp((i - 1) * 1.35, (i - 1) * 0.25, k),
          y = lerp(1.98 + 0.06 * Math.sin(p.t * 2 + i), 0.9, f);
        cube(x, y, 0, 0.27 * (1 - 0.35 * f), CL[i], p.t * 0.8 + i);
        if (k < 0.1) {
          const q = P([x, y + 0.5, 0]);
          p.text(n, q[0] + (i - 1) * 4, q[1] - 9, INK, 16, "center");
        }
      });
      if (u > 3 && u < 6.2) {
        const a = p.t * 2.4,
          e = P([0.45 * Math.cos(a), 0.93, 0.45 * Math.sin(a)]),
          t = P([0.75 * Math.cos(a) + 0.15, 2.3, 0.3 * Math.sin(a)]);
        p.line(e[0], e[1], t[0], t[1], INK, 7);
        p.line(e[0], e[1], t[0], t[1], "#fff", 3.4);
        p.text("avg(weights)", w / 2, 16, RED, 18, "center");
      }
      if (u > 6.1) {
        const k = seg(u, 6.1, 6.9),
          o = 1 - seg(u, 8.5, 9);
        if (o > 0.02) {
          cube(0, lerp(0.9, 2, k), 0, 0.42 * o * (0.6 + 0.4 * k), ["#f3a79c", MID, "#ffffff"], p.t * 0.9);
          if (k === 1 && o === 1) p.text("one model, same cost", w / 2, 14, RED, 18, "center");
        }
      }
      steps(p, ["fine-tune", "pour", "average", "serve"], on);
    },
  };
}
