import { clamp } from "../sketch/core";

/**
 * Real recordings, all CC0: a Mustang GT500 by VacekH (Freesound 205501, 205508 and 205511), and the steady idle and
 * starter motor of an earlier Mustang V8 by lmbubec (119449). One file holds a loop for each engine speed, on and off
 * the throttle, then single bangs and the starter. The short GT500 takes were cut into single engine cycles, levelled
 * and shuffled into longer loops, because a loop under a second is heard as a pulse. Times are in seconds.
 */
const FILE = "/audio/mustang-v8.flac";
const LOOPS = [
  { on: true, rpm: 715, from: 0.04, to: 6.753667, level: 1 },
  { on: true, rpm: 1300, from: 6.793667, to: 10.116917, level: 1 },
  { on: true, rpm: 1700, from: 10.156917, to: 13.545417, level: 1 },
  { on: true, rpm: 2100, from: 13.585417, to: 16.043125, level: 1 },
  { on: true, rpm: 2600, from: 16.083125, to: 18.575542, level: 1 },
  { on: true, rpm: 3100, from: 18.615542, to: 21.093542, level: 1 },
  { on: true, rpm: 3600, from: 21.133542, to: 23.600958, level: 1 },
  { on: true, rpm: 4400, from: 23.640958, to: 26.123542, level: 1 },
  { on: false, rpm: 715, from: 0.04, to: 6.753667, level: 0.65 },
  { on: false, rpm: 1300, from: 26.163542, to: 29.486792, level: 1 },
  { on: false, rpm: 1700, from: 29.526792, to: 32.915292, level: 1 },
  { on: false, rpm: 2100, from: 32.955292, to: 35.413, level: 1 },
  { on: false, rpm: 2600, from: 35.453, to: 37.945417, level: 1 },
  { on: false, rpm: 3100, from: 37.985417, to: 40.463417, level: 1 },
  { on: false, rpm: 3600, from: 40.503417, to: 42.970833, level: 1 },
  { on: false, rpm: 4400, from: 43.010833, to: 45.493417, level: 1 },
];
const BANGS = [
  { from: 45.513417, for: 0.17 },
  { from: 45.703417, for: 0.17 },
  { from: 45.893417, for: 0.17 },
  { from: 46.083417, for: 0.17 },
];
const STARTER = { from: 46.273417, for: 1.15 };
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

type Voice = { rpm: number; on: boolean; level: number; source: AudioBufferSourceNode; gain: GainNode };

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
    // Only there to catch peaks: the default settings pump audibly on deep bass
    this.out.threshold.value = -8;
    this.out.ratio.value = 4;
    this.out.attack.value = 0.004;
    this.out.release.value = 0.12;
    const master = this.ctx.createGain();
    master.gain.value = 1.5;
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
    this.voices = LOOPS.map(({ on, rpm, from, to, level }) => {
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = from;
      source.loopEnd = to;
      gain.gain.value = 0;
      source.connect(gain).connect(this.out);
      source.start(at, from);
      return { rpm, on, level, source, gain };
    });
  }

  /** Call every frame with how fast the drawn crank is going. `load` is the throttle, 0 to 1. */
  set(revs: number, load: number, audible: boolean) {
    this.singles = audible && revs < SINGLES;
    const now = this.ctx.currentTime;
    const level = audible && !this.singles ? 0.55 + 0.45 * load : 0;
    // Real engines never hold a speed perfectly
    const speed = Math.max(300, revs) * (1 + 0.0015 * Math.sin(now * 2.3) + 0.001 * Math.sin(now * 5.1));
    const above = SPEEDS.findIndex((rpm) => rpm >= speed);
    const hi = above < 0 ? SPEEDS.length - 1 : above;
    const lo = Math.max(0, above < 0 ? hi : hi - 1);
    // Two recordings at once blur into a wobble, so stay on one and change over quickly half-way
    const between = Math.log(speed / SPEEDS[lo]) / Math.log(SPEEDS[hi] / SPEEDS[lo]);
    const k = hi === lo ? 1 : clamp((between - 0.5) / 0.25 + 0.5, 0, 1);
    for (const v of this.voices) {
      const near = v.rpm === SPEEDS[hi] ? Math.sqrt(k) : v.rpm === SPEEDS[lo] ? Math.sqrt(1 - k) : 0;
      const pull = v.on ? Math.sqrt(load) : Math.sqrt(1 - load);
      v.source.playbackRate.setTargetAtTime(speed / v.rpm, now, 0.03);
      v.gain.gain.setTargetAtTime(near * pull * level * v.level, now, 0.05);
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
