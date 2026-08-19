/**
 * sound.ts — zero-asset synthesized SFX via the Web Audio API.
 * Keeps the bundle tiny and avoids any paid sound packs.
 */

let ctx: AudioContext | null = null;
let muted = true;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setMuted(v: boolean) {
  muted = v;
}

type ToneOpts = {
  freq: number;
  to?: number;
  dur?: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
};

function tone({ freq, to, dur = 0.18, type = 'sine', gain = 0.06, delay = 0 }: ToneOpts) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur = 0.5, gain = 0.05) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const buffer = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource();
  src.buffer = buffer;
  const g = a.createGain();
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  src.connect(filter).connect(g).connect(a.destination);
  src.start();
}

export const sfx = {
  hover: () => tone({ freq: 520, dur: 0.06, type: 'triangle', gain: 0.025 }),
  click: () => tone({ freq: 660, to: 880, dur: 0.12, type: 'square', gain: 0.04 }),
  open: () => {
    tone({ freq: 440, to: 880, dur: 0.18, type: 'sine', gain: 0.05 });
    tone({ freq: 660, to: 1320, dur: 0.2, type: 'sine', gain: 0.03, delay: 0.05 });
  },
  close: () => tone({ freq: 520, to: 260, dur: 0.16, type: 'sine', gain: 0.04 }),
  takeoff: () => {
    noise(1.4, 0.06);
    tone({ freq: 120, to: 420, dur: 1.3, type: 'sawtooth', gain: 0.04 });
  },
  land: () => {
    noise(0.8, 0.08);
    tone({ freq: 320, to: 90, dur: 0.7, type: 'sawtooth', gain: 0.05 });
  },
  honk: () => {
    tone({ freq: 360, dur: 0.18, type: 'square', gain: 0.05 });
    tone({ freq: 300, dur: 0.18, type: 'square', gain: 0.05, delay: 0.02 });
  },
  coin: () => {
    tone({ freq: 880, dur: 0.07, type: 'square', gain: 0.04 });
    tone({ freq: 1320, dur: 0.12, type: 'square', gain: 0.04, delay: 0.07 });
  },
};
