import { settings } from '../state/settings';
let ctx: AudioContext | undefined, hiss: AudioBuffer | undefined;
type Note = [freq: number, at: number, len: number, vol?: number, type?: OscillatorType | 'noise', to?: number];
const SOUNDS: Record<string, Note[]> = {
  tap: [[520, 0, .05, .05]],
  right: [[660, 0, .11, .13], [990, .08, .2, .13]],
  wrong: [[230, 0, .16, .12, 'triangle', 170]],
  bubble: [[300, 0, .1, .1, 'sine', 780]],
  pass: [[523, 0, .14, .12], [659, .1, .14, .12], [784, .2, .14, .12], [1047, .3, .4, .14]],
  fail: [[392, 0, .18, .1], [330, .16, .3, .1]],
  level: [[392, 0, .12, .12], [523, .1, .12, .12], [659, .2, .12, .12], [784, .3, .12, .12], [1047, .4, .5, .15], [1319, .46, .5, .08]],
  trophy: [[784, 0, .12, .12], [988, .1, .12, .12], [1175, .2, .4, .13]],
  tick: [[900, 0, .03, .05, 'square']],
  beep: [[960, 0, .08, .13]],
  /* Bosskampf */
  dark: [[55, 0, 1.1, .16, 'sine', 48], [82, .1, .9, .05, 'triangle', 60]],
  roar: [[86, 0, .95, .16, 'sawtooth', 44], [129, .02, .8, .08, 'sawtooth', 58], [340, 0, .9, .16, 'noise', 120]],
  strike: [[900, 0, .34, .1, 'noise', 3200], [300, .02, .36, .06, 'sine', 900], [170, .42, .26, .34, 'sine', 44], [1600, .42, .12, .16, 'noise', 500], [988, .5, .12, .1], [1319, .58, .28, .11]],
  slam: [[120, 0, .3, .1, 'sawtooth', 200], [600, .3, .24, .13, 'noise', 1800], [130, .52, .34, .36, 'sine', 38], [700, .52, .3, .2, 'noise', 160], [196, .7, .4, .08, 'triangle', 147]],
  final: [[160, 0, .8, .1, 'sine', 1200], [500, 0, .8, .08, 'noise', 4200], [190, .88, .7, .4, 'sine', 32], [1800, .88, .6, .24, 'noise', 140], [392, 1.35, .5, .08], [523, 1.35, .5, .08], [784, 1.35, .7, .1]],
  sink: [[330, 0, .9, .1, 'sine', 90], [240, .3, .12, .08, 'sine', 620], [280, .55, .12, .07, 'sine', 700], [320, .78, .12, .06, 'sine', 820]],
};
/** Kleine synthetische Klänge, keine Audiodateien nötig. */
export function play(name: keyof typeof SOUNDS & string) {
  const s = settings();
  if (s.vibrate && navigator.vibrate) { if (name === 'right') navigator.vibrate(12); if (name === 'wrong') navigator.vibrate([18, 40, 18]); if (name === 'level' || name === 'pass') navigator.vibrate([20, 50, 20, 50, 40]); if (name === 'strike') navigator.vibrate([0, 420, 22]); if (name === 'slam' || name === 'roar') navigator.vibrate([30, 40, 60]); if (name === 'final') navigator.vibrate([0, 880, 90]); }
  if (!s.sound) return;
  try {
    ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + .01;
    for (const [f, at, len, vol = .1, type = 'sine', to] of SOUNDS[name]) {
      if (type === 'noise') {
        if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = hiss; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t0 + at); if (to) b.frequency.exponentialRampToValueAtTime(to, t0 + at + len);
        g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len); n.connect(b).connect(g).connect(ctx.destination); n.start(t0 + at); n.stop(t0 + at + len + .02); continue;
      }
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + at + len);
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len);
      o.connect(g).connect(ctx.destination); o.start(t0 + at); o.stop(t0 + at + len + .02);
    }
  } catch { /* kein Ton möglich */ }
}
