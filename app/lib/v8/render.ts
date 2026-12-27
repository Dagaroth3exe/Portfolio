import { clamp, lerp, type V3 } from "../sketch/core";
import { IDENTITY as ID, type Mat, mM, mP, mS, mAt, mT, mul, mX, va, vd, vk, vn, vs, vx } from "./math";
import {
  BL,
  BR,
  buildParts,
  CAMR,
  CHAIN,
  CYL,
  EXH,
  inlet,
  INT,
  LEAN,
  lift,
  outlet,
  phase,
  pinHeight,
  PINS,
  THROW,
} from "./parts";

/* ---- renderer: geometry to buffers, then inked like a drawing ---- */
const PART_VERTEX = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in mat4 m;layout(location=7) in vec4 e;layout(location=8) in vec4 g;
uniform mat4 V;uniform vec3 eye;out vec3 vN;out vec3 vC;out vec3 vP;out vec4 vE;out vec4 vG;
void main(){vec4 w=m*vec4(p,1.);vP=w.xyz;vN=mat3(m)*n/vec3(1.);vC=c;vE=e;vG=g;gl_Position=V*w;}`;
const PART_FRAGMENT = `#version 300 es
precision highp float;in vec3 vN;in vec3 vC;in vec3 vP;in vec4 vE;in vec4 vG;uniform int mode;uniform vec3 eye;uniform vec3 gc,gr,gu;uniform vec4 gk;
layout(location=0) out vec4 a;layout(location=1) out vec4 b;layout(location=2) out vec4 d;
float gl(vec2 q,float s,float w){vec2 f=abs(fract(q/s+.5)-.5)*s;vec2 fw=fwidth(q);vec2 k=clamp((w*.5+fw*.5-f)/max(fw,vec2(.0001)),0.,1.)*min(vec2(1.),w/fw);return max(k.x,k.y);}
void main(){vec3 N=normalize(vN),E=normalize(eye-vP);
 if(mode==1&&dot(N,E)>0.)discard;
 if(mode==2){float r=abs(dot(N,E));d=vec4(vG.rgb*vG.a,vG.a)*mix(1.,.55,r);a=b=vec4(0.);return;}
 float L=.5+.5*dot(N,normalize(vec3(.35,.85,.42)));L=L*.82+.18*max(0.,dot(N,normalize(vec3(-.2,.1,-.95))));L*=mix(.72,1.,smoothstep(-1.4,2.6,vP.y));vec3 col=mix(vC,vG.rgb,vG.a);
 if(vE.y>.5&&dot(N,gu)<2.&&abs(dot(N,normalize(cross(gr,gu))))>.98){vec2 q=vec2(dot(vP-gc,gr),-dot(vP-gc,gu))*gk.x+gk.yz;float s=max(max(gl(q,100.,1.5)*.36,gl(q,50.,1.)*.2),gl(q,10.,1.)*.09);col=mix(vec3(.1176,.4196,.2745),vec3(1.),s);L=1.;a=vec4(col,1.);b=vec4(N*.5+.5,vE.x);d=vec4(0.);return;}
 a=vec4(col,clamp(L,.02,.98));b=vec4(N*.5+.5,vE.x);d=vec4(0.);}`;
const INK_VERTEX = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const INK_FRAGMENT = `#version 300 es
precision highp float;uniform sampler2D A,B,G,Z,GB,GZ;uniform vec2 res;uniform float px,boil,ghost,fade;uniform vec2 nf;uniform vec3 gcol;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+boil*7.3)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float lin(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
float edge(sampler2D bT,sampler2D zT,vec2 u,float w,float dk){vec2 t=w/res;vec4 c=texture(bT,u);float z=lin(texture(zT,u).r),e=0.;vec2 D[4]=vec2[4](vec2(1,0),vec2(0,1),vec2(-.7,.7),vec2(.7,.7));
 for(int i=0;i<4;i++){vec4 p=texture(bT,u+D[i]*t),q=texture(bT,u-D[i]*t);float zp=lin(texture(zT,u+D[i]*t).r),zq=lin(texture(zT,u-D[i]*t).r);
  e=max(e,step(.002,abs(p.a-q.a)));if(p.a>0.&&q.a>0.){e=max(e,smoothstep(.35,.8,length(p.xyz-q.xyz)*2.));e=max(e,smoothstep(dk,dk*2.,abs(zp+zq-2.*z)/z*12.));}}return e;}
void main(){vec2 u=gl_FragCoord.xy/res,w=(vec2(vn(gl_FragCoord.xy/(26.*px)),vn(gl_FragCoord.xy/(26.*px)+50.))-.5)*2.2*px,v=u+w/res;
 vec4 a=texture(A,u),b=texture(B,u),g=texture(G,u);float on=step(.001,b.a),L=a.a;bool grid=on>.5&&L>.995;vec3 col=a.rgb;float al=on;
 if(on>.5&&!grid){float tone=L>.62?1.:L>.4?.88:.7;col*=mix(1.,tone,.9);vec2 f=gl_FragCoord.xy/px;float s=(f.x+f.y+w.x*1.6)/5.2,t=(f.x-f.y+w.y*1.6)/5.2;float l1=1.-smoothstep(.13,.24,abs(fract(s)-.5)),l2=1.-smoothstep(.13,.24,abs(fract(t)-.5));float k=l1*smoothstep(.56,.4,L)*.5+l2*smoothstep(.36,.22,L)*.5;col=mix(col,vec3(.05,.2,.14),k*.75);col+=smoothstep(.9,.97,L)*.05;}
 if(on<.5){float s=0.;for(int i=0;i<8;i++){float q=float(i)*.785;s+=step(.001,texture(B,u+(vec2(-14.,20.)+vec2(cos(q),sin(q))*9.)*px/res).a);}al=s/8.*.34;col=vec3(.02,.13,.08);}
 col=mix(col,g.rgb/max(g.a,.001),g.a);al=max(al,g.a);
 float e=edge(B,Z,v,.85*px,.5);if(grid)e=0.;col=mix(col,vec3(.043,.165,.118),e*.95);al=max(al,e);
 vec4 q=texture(GB,v);if(ghost>0.&&!grid){float ge=edge(GB,GZ,v,.7*px,.9);float zg=texture(GZ,v).r,zo=texture(Z,v).r;float k=ge*ghost*(on>.5?(zg<zo?.3:0.):.72)+step(.001,q.a)*(1.-on)*.05*ghost;float na=k+al*(1.-k);col=(gcol*k+col*al*(1.-k))/max(na,.001);al=na;}
 al*=fade;o=vec4(col*al,al);}`;
export type Shot = {
  /** Crank angle. */
  phi: number;
  eye: V3;
  target: V3;
  up?: V3;
  fov?: number;
  /** Seconds, for the boiling line. */
  t: number;
  /** 0 together, 1 taken apart. */
  apart?: number;
  /** 0 to 1: the left head lifted away. */
  headOff?: number;
  /** How much of the timing chains is there. */
  chain?: number;
  gas?: number;
  /** Strength of the glass castings' outlines, and their colour. */
  glass?: number;
  glassColor?: V3;
  fade?: number;
  /** Piston one carries the page's grid: screen right and up, and px per unit once it fills the screen. */
  page?: { right: V3; up: V3; scale: number };
  /** Leave the gas out of cylinder one. */
  bare?: boolean;
};
type Part = { vao: WebGLVertexArrayObject; ib: WebGLBuffer; n: number; d: number[]; c: number };
type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { F: WebGLFramebuffer; c: WebGLTexture[]; z: WebGLTexture };
type Put = { id?: number; grid?: boolean; tint?: number[] };

const GLASS = ["block", "pan", "head", "cover", "liner", "header"];
const GAS = ["gas", "puff"];

/** Draws the engine on its own canvas. `render` takes one shot; `sparks` and `project` then describe it for overlays. */
export class V8 {
  readonly dead: boolean = false;
  /** Canvas pixels per CSS pixel. */
  scale = 2;
  /** Plugs firing right now: where, and how fresh (1 to 0). */
  sparks: { at: V3; k: number }[] = [];
  project: (p: V3) => V3 = () => [0, 0, 0];
  private gl!: WebGL2RenderingContext;
  private g!: Program;
  private q!: Program;
  private m: Record<string, Part> = {};
  private solid: string[] = [];
  private ev!: WebGLVertexArrayObject;
  private f1!: Target;
  private f2!: Target;
  private tx: WebGLTexture[] = [];
  private W = 0;
  private H = 0;
  private slow = 16;
  private frames = 0;
  /** `keep` holds the last picture, for copying onto another canvas later. */
  constructor(
    readonly cv: HTMLCanvasElement,
    keep = false,
  ) {
    const gl = cv.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: keep,
    });
    if (!gl) {
      this.dead = true;
      return;
    }
    this.gl = gl;
    const pr = (v: string, f: string): Program => {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ] as const) {
        const h = gl.createShader(t)!;
        gl.shaderSource(h, s);
        gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      const u: Program["u"] = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const a = gl.getActiveUniform(p, i)!.name;
        u[a] = gl.getUniformLocation(p, a);
      }
      return { p, u };
    };
    this.g = pr(PART_VERTEX, PART_FRAGMENT);
    this.q = pr(INK_VERTEX, INK_FRAGMENT);
    const parts = buildParts();
    for (const k in parts) {
      const v = new Float32Array(parts[k].v),
        vao = gl.createVertexArray(),
        vb = gl.createBuffer(),
        ib = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      [0, 1, 2].forEach((i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      for (let i = 0; i < 6; i++) {
        gl.enableVertexAttribArray(3 + i);
        gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 96, i * 16);
        gl.vertexAttribDivisor(3 + i, 1);
      }
      this.m[k] = { vao, ib, n: v.length / 9, d: [], c: 0 };
    }
    gl.bindVertexArray(null);
    this.ev = gl.createVertexArray();
    this.solid = Object.keys(parts).filter((k) => !GLASS.includes(k) && !GAS.includes(k));
  }
  /** Frees the graphics memory; browsers allow only a handful of live contexts. */
  dispose() {
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  private size(w: number, h: number) {
    const gl = this.gl,
      W = Math.round(w * this.scale),
      H = Math.round(h * this.scale);
    if (this.W === W && this.H === H) return;
    this.W = this.cv.width = W;
    this.H = this.cv.height = H;
    for (const t of this.tx) gl.deleteTexture(t);
    this.tx = [];
    const tex = (i: number, f: number, t: number) => {
      const x = gl.createTexture();
      this.tx.push(x);
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, i, W, H, 0, f, t, null);
      for (const [a, b] of [
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
      return x;
    };
    const fb = (n: number): Target => {
      const F = gl.createFramebuffer(),
        c: WebGLTexture[] = [];
      gl.bindFramebuffer(gl.FRAMEBUFFER, F);
      for (let i = 0; i < n; i++) {
        c.push(tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE));
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, c[i], 0);
      }
      const z = tex(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0);
      return { F, c, z };
    };
    this.f1 = fb(3);
    this.f2 = fb(2);
  }
  private put(k: string, m: Mat, o: Put) {
    const M = this.m[k];
    M.d.push(...m, Math.round((o.id ?? 0.5) * 255) / 255, o.grid ? 1 : 0, 0, 0, ...(o.tint ?? [0, 0, 0, 0]));
    M.c++;
  }
  render(s: Shot, w: number, h: number) {
    if (this.dead) return;
    const gl = this.gl;
    this.size(w, h);
    for (const k in this.m) {
      this.m[k].d.length = 0;
      this.m[k].c = 0;
    }
    const phi = s.phi,
      ex = s.apart ?? 0,
      out = s.headOff ?? 0,
      T = mT;
    this.sparks = [];
    const crank = mX(phi);
    this.put("crank", crank, { id: 0.1 });
    this.put("pulley", mul(T(ex * 1.5, 0, 0), crank), { id: 0.13 });
    this.put("flywheel", mul(T(-ex * 1.7, 0, 0), crank), { id: 0.16 });
    this.put("caps", T(0, -ex * 0.9, 0), { id: 0.19 });
    this.put("block", ID, { id: 0.2 });
    this.put("pan", T(0, -ex * 1.9, 0), { id: 0.3 });
    this.put("header", T(0, 0, 0), { id: 0.35 });
    this.put("trumpetL", T(-out * 3, ex * 2.6 + out * 7, -out * 5), { id: 0.62 });
    this.put("trumpetR", T(0, ex * 2.6, 0), { id: 0.63 });
    for (const [L, b] of [
      [1, BL],
      [0, BR],
    ] as const) {
      const B = mX(b),
        o = L ? out : 0,
        HD = (e: number) => mul(T(-o * 2, 0, 0), B, T(0, ex * e + o * 1.2, o * 9));
      const H = HD(1.5);
      this.put("head", H, { id: 0.4 + L * 0.04 });
      this.put("cover", HD(3.6), { id: 0.5 + L * 0.04 });
      this.put("studs", HD(2.1), { id: 0.55 + L * 0.02 });
      for (const [t, sd] of [
        ["I", -1],
        ["E", 1],
      ] as const) {
        const z = sd * (L ? 1 : -1),
          cy = 2.42 + CAMR * Math.cos(LEAN),
          cz = z * (0.24 + CAMR * Math.sin(LEAN)),
          K = HD(3);
        this.put("cam" + (L ? "L" : "R") + t, mul(K, T(0, cy, cz), mX(phi / 2)), {
          id: 0.65 + L * 0.04 + (t === "I" ? 0.02 : 0),
        });
        this.put("sprocket", mul(K, T((L ? 2.74 : 2.88) + ex * 0.9, cy, cz), mX(phi / 2)), {
          id: 0.75 + L * 0.02 + (z > 0 ? 0.01 : 0),
        });
      }
      const vis = clamp(s.chain ?? 1, 0, 1) * (o > 0.01 ? 0 : 1),
        n = Math.round(CHAIN.T / 0.112),
        st = CHAIN.T / n;
      if (vis > 0)
        for (let i = 0; i < n * vis; i++) {
          const [y, z, a] = CHAIN.at(i * st + phi * 0.225);
          this.put("link", mul(B, T(L ? 2.74 : 2.88, y, z), mX(a), mS(i % 2 ? 1 : 0.62, 1, 1)), {
            id: i % 2 ? 0.8 : 0.82,
          });
        }
    }
    for (const c of CYL) {
      const B = mX(c.b),
        sd = pinHeight(c, phi),
        th = phase(c, phi),
        o = c.s > 0 ? out : 0,
        id = 0.84 + c.n * 0.004,
        pa = phi + PINS[c.k],
        pin = [c.x, THROW * Math.cos(pa), THROW * Math.sin(pa)],
        pt = [c.x, sd * Math.cos(c.b), sd * Math.sin(c.b)],
        ra = Math.atan2(pt[2] - pin[2], pt[1] - pin[1]),
        U: V3 = [0, Math.cos(c.b), Math.sin(c.b)],
        e1 = vk(U, ex * 1.25),
        e2 = vk(U, ex * 0.55);
      const PM = mul(mAt(e1), B, T(c.x, sd, 0));
      this.put("piston", PM, { id, grid: !!s.page && c.n === 1 });
      this.put("rod", mul(mAt(e2), mAt(pin), mX(ra)), { id: id + 0.04 });
      this.put("liner", mul(B, T(c.x, ex * 0.4, 0)), { id: 0.25 + c.n * 0.005 });
      const HD = (e: number) => mul(T(-o * 2, 0, 0), B, T(0, ex * e + o * 1.2, o * 9));
      for (const [ty, sg, pk] of [
        ["I", -1, INT],
        ["E", 1, EXH],
      ] as const) {
        const z = sg * c.s,
          l = lift(th, pk) * 0.15;
        for (const x of [-0.22, 0.22]) {
          const Q = mul(HD(2.4), T(c.x + x, 2.42, z * 0.24), mX(z * LEAN));
          this.put("valve" + ty, mul(Q, T(0, -l, 0)), { id: 0.92 + (x > 0 ? 0.01 : 0) + (ty === "I" ? 0.02 : 0) });
          this.put("spring", mul(Q, T(0, 0.34, 0), mS(1, 0.53 - l, 1)), { id: 0.96 });
          this.put("bucket", mul(Q, T(0, 0.99 - l, 0)), { id: 0.98 });
        }
      }
      this.put("plug", mul(HD(4.1), T(c.x, 2.42, 0)), { id: 0.7 });
      this.put("coil", mul(HD(5), T(c.x, 2.42, 0)), { id: 0.72 });
      const crown = sd + 0.32,
        ga = (s.gas ?? 1) * (1 - clamp(ex * 6, 0, 1));
      if (ga > 0 && !(s.bare && c.n === 1)) {
        let col: V3, a: number;
        if (th < 180) {
          const k = 1 - th / 180;
          col = [lerp(0.75, 1, k), lerp(0.2, 0.72, k * k), lerp(0.16, 0.25, k * k)];
          a = 0.3 + 0.65 * k;
        } else if (th < 360) {
          col = [0.55, 0.42, 0.38];
          a = 0.42 * (1 - (th - 180) / 200);
        } else if (th < 540) {
          col = [0.55, 0.88, 0.66];
          a = 0.4;
        } else {
          const k = (th - 540) / 180;
          col = [0.55, 0.88, 0.66];
          a = 0.4 + 0.35 * k;
        }
        this.put("gas", mul(B, T(c.x, crown + 0.012, 0), mS(1, Math.max(0.02, 2.405 - crown), 1)), {
          tint: [...col, a * ga],
        });
        if (th < 70) this.sparks.push({ at: mP(mul(B, T(c.x, 2.36, 0)), [0, 0, 0]), k: 1 - th / 70 });
        /* charge going in, exhaust going out */
        const I = lift(th, INT);
        if (I > 0.03)
          for (let i = 0; i < 5; i++) {
            const k = (((th - 350) / 240) * 2 + i / 5) % 1,
              q = inlet(c, k);
            this.put("puff", mul(mAt(q), mS(0.05, 0.05, 0.05)), { tint: [0.8, 1, 0.86, 0.75 * ga] });
          }
        if (th > 140 && th < 560)
          for (let i = 0; i < 7; i++) {
            const k = (th - 150) / 330 - i * 0.07;
            if (k > 0 && k < 1) {
              const q = outlet(c, k),
                r = 0.06 + 0.05 * k;
              this.put("puff", mul(mAt(q), mS(r, r, r)), {
                tint: [1, lerp(0.5, 0.75, k), lerp(0.35, 0.7, k), 0.75 * (1 - k) * ga],
              });
            }
          }
      }
    }
    /* camera */
    const f = vn(vs(s.target, s.eye)),
      r = vn(vx(f, s.up || [0, 1, 0])),
      u = vx(r, f),
      fl = 1 / Math.tan((s.fov || 0.6) / 2),
      as = w / h,
      nr = 0.12,
      fr = 60,
      E = s.eye,
      Vw = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -vd(r, E), -vd(u, E), vd(f, E), 1],
      Pj = [fl / as, 0, 0, 0, 0, fl, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, (2 * fr * nr) / (nr - fr), 0],
      VP = mM(Pj, Vw);
    this.project = (p) => {
      const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12],
        y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13],
        W = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
      return [((x / W) * 0.5 + 0.5) * w, (0.5 - (y / W) * 0.5) * h, W];
    };
    const c1 = CYL[0],
      cU: V3 = [0, Math.cos(BL), Math.sin(BL)],
      gc = va([c1.x, 0, 0], vk(cU, pinHeight(c1, phi) + 0.32));
    gl.viewport(0, 0, this.W, this.H);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(this.g.p);
    const U = this.g.u;
    gl.uniformMatrix4fv(U.V, false, VP);
    gl.uniform3fv(U.eye, E);
    gl.uniform3fv(U.gc, gc);
    gl.uniform3fv(U.gr, s.page?.right ?? r);
    gl.uniform3fv(U.gu, s.page?.up ?? u);
    gl.uniform4f(U.gk, s.page?.scale ?? 1000, w / 2, h / 2, 0);
    const go = (ks: string[]) => {
        for (const k of ks) {
          const M = this.m[k];
          if (!M.c) continue;
          gl.bindVertexArray(M.vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, M.ib);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M.d), gl.DYNAMIC_DRAW);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, M.n, M.c);
        }
      },
      A0 = gl.COLOR_ATTACHMENT0,
      NO = gl.NONE;
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f1.F);
    gl.drawBuffers([A0, A0 + 1, A0 + 2]);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawBuffers([A0, A0 + 1, NO]);
    gl.uniform1i(U.mode, 0);
    go(this.solid);
    gl.drawBuffers([NO, NO, A0 + 2]);
    gl.uniform1i(U.mode, 2);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    go(GAS);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f2.F);
    gl.drawBuffers([A0, A0 + 1]);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(U.mode, 1);
    if ((s.glass ?? 1) > 0) go(GLASS);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.q.p);
    gl.bindVertexArray(this.ev);
    (
      [
        ["A", this.f1.c[0]],
        ["B", this.f1.c[1]],
        ["G", this.f1.c[2]],
        ["Z", this.f1.z],
        ["GB", this.f2.c[1]],
        ["GZ", this.f2.z],
      ] as const
    ).forEach(([n, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(this.q.u[n], i);
    });
    gl.uniform2f(this.q.u.res, this.W, this.H);
    gl.uniform1f(this.q.u.px, this.scale);
    gl.uniform1f(this.q.u.boil, Math.floor(s.t * 7) % 97);
    gl.uniform1f(this.q.u.ghost, s.glass ?? 1);
    gl.uniform3fv(this.q.u.gcol, s.glassColor ?? [1, 1, 1]);
    gl.uniform1f(this.q.u.fade, s.fade ?? 1);
    gl.uniform2f(this.q.u.nf, nr, fr);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /* drop the resolution if this machine cannot keep up */
  pace(ms: number) {
    if (ms <= 0) return;
    this.slow = this.slow * 0.9 + Math.min(ms, 200) * 0.1;
    if (++this.frames > 12 && this.slow > 30 && this.scale > 1) {
      this.scale = Math.max(1, this.scale - 0.5);
      this.frames = 0;
      this.slow = 16;
    }
  }
}
