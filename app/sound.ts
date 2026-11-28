// Small synthesized cues keep the game self-contained and work after a user gesture.

interface Drive {
  low: OscillatorNode;
  high: OscillatorNode;
  gain: GainNode;
}

export interface AudioState {
  ctx: AudioContext;
  drive: Drive | null;
}

export interface AudioRef {
  current: AudioState | null;
}

function context(ref: AudioRef): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!ref.current) ref.current = {ctx: new AudioContextClass(), drive: null};
  const ctx = ref.current.ctx;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function note(ctx: AudioContext, frequency: number, at: number, length: number, volume = .025, type: OscillatorType = "triangle", end = frequency) {
  const oscillator = ctx.createOscillator(), gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, end), at + length);
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + length + .01);
}

export function playCue(ref: AudioRef, enabled: boolean, kind: string, tier = 0) {
  if (!enabled) return;
  try {
    const ctx = context(ref);
    if (!ctx) return;
    const t = ctx.currentTime + .005;
    if (kind === "open") {
      note(ctx, 294, t, .14, .022, "triangle", 392);
      note(ctx, 494, t + .105, .22, .026, "triangle", 587);
    } else if (kind === "lock") {
      note(ctx, 400, t, .055, .017, "square", 250);
    } else if (kind === "hint") {
      note(ctx, 440, t, .11, .018, "sine", 520);
      note(ctx, 587, t + .09, .12, .018, "sine", 587);
    } else if (kind === "error" || kind === "pass") {
      note(ctx, 245, t, .17, .019, "triangle", 165);
      if (kind === "pass") note(ctx, 196, t + .12, .2, .012, "sine", 147);
    } else if (kind === "reveal") {
      const notes = [392, 494, 587, 784, 988].slice(0, tier >= 4 ? 5 : tier >= 3 ? 4 : tier >= 2 ? 3 : 2);
      notes.forEach((pitch, i) => note(ctx, pitch, t + i * .09, i === notes.length - 1 ? .27 : .16, .019 + Math.max(0, tier) * .002, i === notes.length - 1 ? "sine" : "triangle"));
    } else if (kind === "arrival") {
      note(ctx, tier >= 3 ? 784 : 587, t, .2, .021, "sine", tier >= 3 ? 880 : 659);
    } else if (kind === "toggle") {
      note(ctx, 523, t, .12, .018, "sine", 659);
    }
  } catch {}
}

export function startDrive(ref: AudioRef, enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = context(ref);
    if (!ctx || ref.current!.drive) return;
    const low = ctx.createOscillator(), high = ctx.createOscillator();
    const filter = ctx.createBiquadFilter(), gain = ctx.createGain(), t = ctx.currentTime;
    low.type = "triangle";
    low.frequency.setValueAtTime(68, t);
    low.frequency.linearRampToValueAtTime(86, t + .6);
    high.type = "sawtooth";
    high.frequency.setValueAtTime(136, t);
    high.frequency.linearRampToValueAtTime(172, t + .6);
    filter.type = "lowpass";
    filter.frequency.value = 290;
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(.014, t + .16);
    low.connect(filter);
    high.connect(filter);
    filter.connect(gain).connect(ctx.destination);
    low.start(t);
    high.start(t);
    ref.current!.drive = {low, high, gain};
  } catch {}
}

export function stopDrive(ref: AudioRef) {
  const drive = ref.current?.drive;
  if (!drive) return;
  const t = ref.current!.ctx.currentTime;
  drive.gain.gain.cancelScheduledValues(t);
  drive.gain.gain.setValueAtTime(Math.max(.0001, drive.gain.gain.value), t);
  drive.gain.gain.exponentialRampToValueAtTime(.0001, t + .18);
  drive.low.stop(t + .2);
  drive.high.stop(t + .2);
  ref.current!.drive = null;
}
