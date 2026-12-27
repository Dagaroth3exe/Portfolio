import { clamp } from "../sketch/core";

/** Uneven on purpose: a cross-plane V8 burbles because its banks do not fire evenly. */
const BANGS = [1, 0.72, 0.95, 0.62, 0.9, 0.8, 1, 0.68];
const CYCLES = 8;
/** Seconds for one full cycle (two turns of the crank) in the loop, which is 1200 r/min. */
const CYCLE = 0.1;
/** Below this many r/min the ear picks out single bangs, so they are played one by one. */
const SINGLES = 700;

const noise = () => Math.random() * 2 - 1;

/** A seamless loop of eight cycles, with a little chain whine on top. */
export function engineLoop(rate: number) {
  const n = Math.round(rate * CYCLE * CYCLES);
  const out = new Float32Array(n);
  for (let i = 0; i < 8 * CYCLES; i++) {
    const at = Math.round((i / (8 * CYCLES)) * n);
    const loud = BANGS[i % 8] * (0.92 + 0.16 * Math.random());
    const pitch = i % 2 ? 82 : 96;
    for (let k = 0; k < rate * 0.09; k++) {
      const t = k / rate;
      const thump = Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t * 48);
      out[(at + k) % n] += (thump + noise() * Math.exp(-t * 130) * 0.45) * loud * 0.4;
    }
  }
  for (let i = 0; i < n; i++) out[i] += 0.025 * Math.sin((2 * Math.PI * 38 * CYCLES * i) / n);
  return out;
}

type Shape = (t: number) => number;
const SHAPES: Record<"bang" | "suck" | "blow", { seconds: number; shape: Shape }> = {
  bang: {
    seconds: 0.4,
    shape: (t) =>
      Math.sin(2 * Math.PI * (62 * t + 1.4 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 13) * 0.95 +
      noise() * Math.exp(-t * 55) * 0.55,
  },
  suck: { seconds: 0.45, shape: (t) => noise() * Math.sin((Math.PI * t) / 0.45) ** 2 * 0.16 },
  blow: { seconds: 0.5, shape: (t) => noise() * Math.min(1, t * 60) * Math.exp(-t * 8) * 0.3 },
};
export type Stroke = keyof typeof SHAPES;

/**
 * The engine's voice, made from scratch and driven by the drawing. Up to speed
 * it is a loop whose pitch follows the crank; turning slowly, every bang (and
 * the breathing of the cylinder being watched) is played as it is drawn.
 * Make it inside a click, or the browser will keep it silent.
 */
export class EngineSound {
  private ctx = new AudioContext();
  private loop = this.ctx.createBufferSource();
  private filter = this.ctx.createBiquadFilter();
  private gain = this.ctx.createGain();
  private out = this.ctx.createDynamicsCompressor();
  private shots: Record<Stroke, AudioBuffer>;
  private singles = false;

  constructor() {
    const { ctx } = this;
    const buffer = (data: Float32Array<ArrayBuffer>) => {
      const b = ctx.createBuffer(1, data.length, ctx.sampleRate);
      b.copyToChannel(data, 0);
      return b;
    };
    const shot = ({ seconds, shape }: { seconds: number; shape: Shape }) =>
      buffer(Float32Array.from({ length: Math.round(seconds * ctx.sampleRate) }, (_, i) => shape(i / ctx.sampleRate)));
    this.shots = { bang: shot(SHAPES.bang), suck: shot(SHAPES.suck), blow: shot(SHAPES.blow) };
    this.loop.buffer = buffer(engineLoop(ctx.sampleRate));
    this.loop.loop = true;
    this.filter.type = "lowpass";
    this.gain.gain.value = 0;
    this.loop.connect(this.filter).connect(this.gain).connect(this.out).connect(ctx.destination);
    this.loop.start();
  }

  /** Call every frame with how fast the drawn crank is going. `load` is the throttle, 0 to 1. */
  set(revs: number, load: number, on: boolean) {
    const now = this.ctx.currentTime;
    this.singles = on && revs < SINGLES;
    this.loop.playbackRate.setTargetAtTime(clamp(revs / 1200, 0.3, 7), now, 0.03);
    this.filter.frequency.setTargetAtTime(420 + 2600 * load, now, 0.06);
    this.gain.gain.setTargetAtTime(on && !this.singles ? 0.35 + 0.3 * load : 0, now, 0.05);
  }

  /** One stroke of one cylinder, heard from its own side of the engine. Only sounds while turning slowly. */
  play(stroke: Stroke, cylinder: number, volume = 1) {
    if (!this.singles) return;
    const source = this.ctx.createBufferSource();
    const level = this.ctx.createGain();
    const side = this.ctx.createStereoPanner();
    source.buffer = this.shots[stroke];
    source.playbackRate.value = 0.94 + 0.02 * cylinder;
    level.gain.value = volume;
    side.pan.value = cylinder % 2 ? -0.45 : 0.45;
    source.connect(level).connect(side).connect(this.out);
    source.start();
  }

  close() {
    void this.ctx.close();
  }
}
