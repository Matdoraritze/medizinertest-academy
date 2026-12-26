import { settings } from '../state/settings';
let ctx: AudioContext | undefined;
type Note = [freq: number, at: number, len: number, vol?: number, type?: OscillatorType, to?: number];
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
};
/** Kleine synthetische Klänge – keine Audiodateien nötig. */
export function play(name: keyof typeof SOUNDS & string) {
  const s = settings();
  if (s.vibrate && navigator.vibrate) { if (name === 'right') navigator.vibrate(12); if (name === 'wrong') navigator.vibrate([18, 40, 18]); if (name === 'level' || name === 'pass') navigator.vibrate([20, 50, 20, 50, 40]); }
  if (!s.sound) return;
  try {
    ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + .01;
    for (const [f, at, len, vol = .1, type = 'sine', to] of SOUNDS[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + at + len);
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len);
      o.connect(g).connect(ctx.destination); o.start(t0 + at); o.stop(t0 + at + len + .02);
    }
  } catch { /* kein Ton möglich */ }
}
