import { clamp } from "../sketch/core";

/**
 * Real recordings of a Mustang GT500 by VacekH (Freesound 205501, 205508 and 205511), and a Mustang starter motor by
 * lmbubec (119449), all CC0. One file holds a loop for each engine speed, on and off the throttle, then single bangs
 * and the starter. Times are in seconds.
 */
const FILE = "/audio/mustang-gt500.flac";
const LOOPS = [
  { on: true, rpm: 900, from: 0.04, to: 0.840063 },
  { on: true, rpm: 1300, from: 0.880062, to: 1.618562 },
  { on: true, rpm: 1700, from: 1.658562, to: 2.435094 },
  { on: true, rpm: 2100, from: 2.475094, to: 3.218125 },
  { on: true, rpm: 2600, from: 3.258125, to: 3.996625 },
  { on: true, rpm: 3100, from: 4.036625, to: 4.772281 },
  { on: true, rpm: 3600, from: 4.812281, to: 5.545844 },
  { on: true, rpm: 4400, from: 5.585844, to: 6.349719 },
  { on: false, rpm: 900, from: 6.389719, to: 7.189781 },
  { on: false, rpm: 1300, from: 7.229781, to: 7.968281 },
  { on: false, rpm: 1700, from: 8.008281, to: 8.784812 },
  { on: false, rpm: 2100, from: 8.824813, to: 9.567844 },
  { on: false, rpm: 2600, from: 9.607844, to: 10.346344 },
  { on: false, rpm: 3100, from: 10.386344, to: 11.122 },
  { on: false, rpm: 3600, from: 11.162, to: 11.895563 },
  { on: false, rpm: 4400, from: 11.935562, to: 12.699438 },
];
const BANGS = [
  { from: 12.719437, for: 0.17 },
  { from: 12.909437, for: 0.17 },
  { from: 13.099438, for: 0.17 },
  { from: 13.289438, for: 0.17 },
];
const STARTER = { from: 13.479437, for: 1.15 };
const SPEEDS = LOOPS.filter((l) => l.on).map((l) => l.rpm);

/** Below this many r/min the ear picks out single bangs, so they are played one by one. */
const SINGLES = 700;

let file: Promise<ArrayBuffer> | null = null;
/** Fetches the recording once. Call it early, when a click on a sound button looks likely. */
export function fetchSound() {
  file ??= fetch(FILE).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))));
  file.catch(() => (file = null));
  return file;
}

type Voice = { rpm: number; on: boolean; source: AudioBufferSourceNode; gain: GainNode };

/**
 * The engine's voice, driven by the drawing. Up to speed it blends the two recorded loops nearest the crank's speed and
 * bends them to match; turning slowly, a recorded bang is played for each cylinder as it is drawn firing. Make it
 * inside a click, or the browser will keep it silent.
 */
export class EngineSound {
  private ctx = new AudioContext();
  private out = this.ctx.createDynamicsCompressor();
  private buffer: AudioBuffer | null = null;
  private voices: Voice[] = [];
  private singles = false;
  private closed = false;

  constructor() {
    const master = this.ctx.createGain();
    master.gain.value = 1.6;
    this.out.connect(master).connect(this.ctx.destination);
    void this.ctx.resume();
    this.load().catch(() => {
      // Offline or blocked: the engine simply stays quiet
    });
  }

  private async load() {
    // Decoding empties the buffer it is given, so hand it a copy
    const data = (await fetchSound()).slice(0);
    if (this.closed) return;
    const buffer = await this.ctx.decodeAudioData(data);
    if (this.closed) return;
    this.buffer = buffer;
    // Every loop starts on the same crank position and is bent to the same speed, so neighbours stay in step
    const at = this.ctx.currentTime + 0.05;
    this.voices = LOOPS.map(({ on, rpm, from, to }) => {
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = from;
      source.loopEnd = to;
      gain.gain.value = 0;
      source.connect(gain).connect(this.out);
      source.start(at, from);
      return { rpm, on, source, gain };
    });
  }

  /** Call every frame with how fast the drawn crank is going. `load` is the throttle, 0 to 1. */
  set(revs: number, load: number, audible: boolean) {
    this.singles = audible && revs < SINGLES;
    const now = this.ctx.currentTime;
    const level = audible && !this.singles ? 0.55 + 0.45 * load : 0;
    // Real engines never hold a speed perfectly
    const speed = Math.max(300, revs) * (1 + 0.006 * Math.sin(now * 2.3) + 0.004 * Math.sin(now * 5.1));
    const above = SPEEDS.findIndex((rpm) => rpm >= speed);
    const hi = above < 0 ? SPEEDS.length - 1 : above;
    const lo = Math.max(0, above < 0 ? hi : hi - 1);
    const k = hi === lo ? 1 : clamp(Math.log(speed / SPEEDS[lo]) / Math.log(SPEEDS[hi] / SPEEDS[lo]), 0, 1);
    for (const v of this.voices) {
      const near = v.rpm === SPEEDS[hi] ? Math.sqrt(k) : v.rpm === SPEEDS[lo] ? Math.sqrt(1 - k) : 0;
      const pull = v.on ? Math.sqrt(load) : Math.sqrt(1 - load);
      v.source.playbackRate.setTargetAtTime(speed / v.rpm, now, 0.03);
      v.gain.gain.setTargetAtTime(near * pull * level, now, 0.05);
    }
  }

  /** One cylinder firing, heard from its own side of the engine. Only sounds while turning slowly. */
  bang(cylinder: number, volume = 1) {
    if (this.singles)
      this.shot(BANGS[cylinder % BANGS.length], volume, cylinder % 2 ? -0.45 : 0.45, 0.94 + 0.015 * cylinder);
  }

  /** The starter motor turning the engine over. False while the recording is still loading. */
  crank() {
    this.shot(STARTER, 1, 0, 1);
    return !!this.buffer;
  }

  private shot(part: { from: number; for: number }, volume: number, pan: number, rate: number) {
    if (!this.buffer) return;
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    const side = this.ctx.createStereoPanner();
    source.buffer = this.buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    side.pan.value = pan;
    source.connect(gain).connect(side).connect(this.out);
    source.start(0, part.from, part.for);
  }

  close() {
    this.closed = true;
    void this.ctx.close();
  }
}
