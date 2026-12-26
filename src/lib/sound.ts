import { isEvening, settings } from '../state/settings';
import { wake } from './audio';

type Kind = OscillatorType | 'noise' | 'bell' | 'drop';
type Note = [freq: number, at: number, len: number, vol?: number, type?: Kind, to?: number];
const SOUNDS = {
  tap: [[1900, 0, .035, .03, 'noise', 900], [420, 0, .05, .04]],
  right: [[659, 0, .5, .13, 'bell'], [988, .085, .75, .13, 'bell'], [420, 0, .1, .05, 'drop', 900]],
  wrong: [[233, 0, .2, .11, 'triangle', 185], [175, .09, .24, .08, 'triangle', 147]],
  bubble: [[320, 0, .11, .11, 'drop', 860], [480, .07, .09, .06, 'drop', 1200]],
  pass: [[523, 0, .5, .11, 'bell'], [659, .1, .5, .11, 'bell'], [784, .2, .55, .11, 'bell'], [1047, .32, 1.1, .14, 'bell'], [262, 0, 1, .06, 'triangle'], [392, .32, .9, .05, 'triangle'], [360, .5, .1, .05, 'drop', 1100], [420, .62, .1, .04, 'drop', 1300]],
  fail: [[392, 0, .3, .09, 'triangle'], [330, .18, .5, .09, 'triangle'], [262, .18, .6, .05]],
  level: [[392, 0, .4, .1, 'bell'], [523, .1, .4, .1, 'bell'], [659, .2, .45, .11, 'bell'], [784, .3, .5, .11, 'bell'], [1047, .42, 1.4, .15, 'bell'], [1319, .5, 1.3, .08, 'bell'], [196, 0, 1.4, .08, 'triangle'], [262, .42, 1.2, .08, 'triangle']],
  trophy: [[784, 0, .4, .11, 'bell'], [988, .1, .45, .11, 'bell'], [1175, .2, 1.1, .13, 'bell'], [1568, .3, 1, .06, 'bell'], [294, .2, .9, .05, 'triangle']],
  grow: [[220, 0, .3, .09, 'drop', 640], [260, .22, .26, .09, 'drop', 760], [310, .42, .24, .09, 'drop', 920], [523, .7, .5, .1, 'bell'], [784, .8, .6, .11, 'bell'], [1047, .92, 1.4, .14, 'bell'], [1319, 1.04, 1.3, .09, 'bell'], [262, .7, 1.4, .07, 'triangle']],
  tick: [[900, 0, .03, .05, 'square']],
  beep: [[960, 0, .08, .13]],
  pearl: [[1175, 0, .35, .07, 'bell'], [1760, .05, .4, .05, 'bell']],
  /* Atemübung */
  inn: [[196, 0, 1.6, .05, 'sine', 294]],
  out: [[294, 0, 1.9, .05, 'sine', 196]],
  /* Bosskampf */
  dark: [[55, 0, 1.1, .16, 'sine', 48], [82, .1, .9, .05, 'triangle', 60]],
  roar: [[86, 0, .95, .16, 'sawtooth', 44], [129, .02, .8, .08, 'sawtooth', 58], [340, 0, .9, .16, 'noise', 120]],
  strike: [[900, 0, .34, .1, 'noise', 3200], [300, .02, .36, .06, 'sine', 900], [170, .42, .26, .34, 'sine', 44], [1600, .42, .12, .16, 'noise', 500], [988, .5, .4, .1, 'bell'], [1319, .58, .6, .11, 'bell']],
  slam: [[120, 0, .3, .1, 'sawtooth', 200], [600, .3, .24, .13, 'noise', 1800], [130, .52, .34, .36, 'sine', 38], [700, .52, .3, .2, 'noise', 160], [196, .7, .4, .08, 'triangle', 147]],
  final: [[160, 0, .8, .1, 'sine', 1200], [500, 0, .8, .08, 'noise', 4200], [190, .88, .7, .4, 'sine', 32], [1800, .88, .6, .24, 'noise', 140], [392, 1.35, .7, .08, 'bell'], [523, 1.35, .7, .08, 'bell'], [784, 1.35, 1.1, .1, 'bell']],
  sink: [[330, 0, .9, .1, 'sine', 90], [240, .3, .12, .08, 'sine', 620], [280, .55, .12, .07, 'sine', 700], [320, .78, .12, .06, 'sine', 820]],
  /* Endgegner: Licht aus, Licht an, Verbündete */
  lights: [[110, 0, 1.4, .2, 'sine', 30], [240, 0, .5, .12, 'noise', 60], [58, .5, 1.6, .16, 'sawtooth', 36]],
  lamp: [[523, 0, .6, .09, 'bell'], [784, .07, .8, .1, 'bell'], [1568, .14, 1, .05, 'bell'], [2600, 0, .18, .05, 'noise', 5200]],
  ally: [[196, 0, .5, .1, 'triangle', 392], [392, .22, .5, .1, 'bell'], [587, .32, .6, .1, 'bell'], [784, .42, 1, .11, 'bell']],
  dawn: [[131, 0, 3.2, .1, 'triangle'], [196, .1, 3.1, .08, 'triangle'], [262, .3, 1.4, .09, 'bell'], [330, .55, 1.4, .09, 'bell'], [392, .8, 1.5, .1, 'bell'], [523, 1.05, 1.8, .12, 'bell'], [659, 1.3, 2, .11, 'bell'], [1047, 1.6, 2.4, .12, 'bell'], [900, .2, 2.4, .04, 'noise', 4200]],
} satisfies Record<string, Note[]>;
export type SoundName = keyof typeof SOUNDS;
const BUZZ: Partial<Record<SoundName, number | number[]>> = { right: 12, wrong: [18, 40, 18], level: [20, 50, 20, 50, 40], pass: [20, 50, 20, 50, 40], grow: [12, 60, 16, 60, 50], strike: [0, 420, 22], slam: [30, 40, 60], roar: [30, 40, 60], final: [0, 880, 90], lights: [60, 40, 90], lamp: 16, ally: [14, 60, 30], dawn: [20, 80, 20, 80, 60] };
/** Pentatonik: Mit jeder richtigen Antwort in Folge klettert der Klang eine Stufe höher. */
const CLIMB = [0, 2, 4, 7, 9, 12];
/** Kleine synthetische Klänge, keine Audiodateien nötig. run: Treffer in Folge */
export function play(name: SoundName, run = 0) {
  const s = settings(), b = BUZZ[name];
  if (s.vibrate && b !== undefined && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(b);
  if (!s.sound) return;
  try {
    const m = wake(); if (!m) return; const { ctx } = m, t0 = ctx.currentTime + .01, leise = isEvening() ? .5 : 1, up = run > 1 ? 2 ** (CLIMB[Math.min(CLIMB.length - 1, run - 1)] / 12) : 1;
    const env = (at: number, len: number, vol: number, wet: boolean, att = .012) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol * leise, t0 + at + att); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len); g.connect(m.fx); if (wet) g.connect(m.wet); return g; };
    for (const [f, at, len, vol = .1, type = 'sine', to] of SOUNDS[name] as Note[]) {
      if (type === 'noise') {
        const n = ctx.createBufferSource(), q = ctx.createBiquadFilter(); n.buffer = m.noise; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f, t0 + at); if (to) q.frequency.exponentialRampToValueAtTime(to, t0 + at + len);
        n.connect(q).connect(env(at, len, vol, false, .015)); n.start(t0 + at, Math.random() * 2); n.stop(t0 + at + len + .02); continue;
      }
      // Glocke: Grundton plus zwei Obertöne, die schnell verklingen – klingt nach Holzstab statt nach Piepton
      const parts: [number, number, number][] = type === 'bell' ? [[1, 1, 1], [3.93, .28, .3], [9.2, .08, .12]] : [[1, 1, 1]];
      for (const [k, v, l] of parts) { const o = ctx.createOscillator(); o.type = type === 'bell' || type === 'drop' ? 'sine' : type; const fr = f * (type === 'bell' ? up : 1) * k; if (fr > 15000) continue; o.frequency.setValueAtTime(fr, t0 + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + at + len); o.connect(env(at, len * l, vol * v, type === 'bell' || type === 'drop', type === 'bell' ? .004 : .012)); o.start(t0 + at); o.stop(t0 + at + len * l + .03); }
    }
  } catch { /* kein Ton möglich */ }
}
