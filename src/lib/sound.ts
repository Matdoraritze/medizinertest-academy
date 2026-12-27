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
  takt: [[587, 0, .5, .045, 'bell'], [440, .16, .7, .045, 'bell']],
  pearl: [[1175, 0, .35, .07, 'bell'], [1760, .05, .4, .05, 'bell']],
  /* Belohnungen, jede mit eigenem Klang */
  wave: [[300, 0, .7, .09, 'sine', 900], [700, 0, .7, .07, 'noise', 2600], [784, .18, .4, .07, 'bell'], [1047, .28, .45, .08, 'bell'], [1319, .38, .8, .08, 'bell']],
  burst: [[640, 0, .07, .07, 'drop', 260], [520, .06, .07, .06, 'drop', 210], [420, .12, .09, .05, 'drop', 170], [900, 0, .18, .04, 'noise', 300]],
  dolphin: [[1250, 0, .11, .06, 'sine', 2500], [1500, .13, .14, .06, 'sine', 2900], [520, .34, .2, .06, 'noise', 2400], [420, .5, .18, .07, 'drop', 900]],
  comeback: [[1500, 0, .09, .13, 'noise', 400], [190, .02, .16, .14, 'triangle', 90], [523, .3, .3, .08, 'bell'], [659, .42, .3, .08, 'bell'], [784, .54, .35, .09, 'bell'], [1175, .68, 1, .1, 'bell']],
  shell: [[140, 0, .26, .09, 'triangle', 320], [600, .2, .14, .07, 'noise', 1800], [988, .3, .6, .09, 'bell'], [1480, .38, .8, .08, 'bell']],
  count: [[1320, 0, .09, .05, 'bell']],
  star: [[180, 0, .1, .2, 'sine', 70], [1400, 0, .05, .07, 'noise', 600], [1047, .03, .5, .09, 'bell']],
  perfect: [[523, 0, .4, .1, 'bell'], [784, .08, .4, .1, 'bell'], [1047, .16, .45, .11, 'bell'], [1319, .24, .5, .11, 'bell'], [1568, .34, 1.6, .13, 'bell'], [2093, .46, 1.5, .07, 'bell'], [2637, .6, 1.2, .04, 'bell'], [262, 0, 1.6, .07, 'triangle'], [392, .34, 1.4, .06, 'triangle']],
  goal: [[392, 0, .5, .07, 'sine', 784], [1175, .46, .5, .1, 'bell'], [1568, .56, .8, .08, 'bell']],
  jubilee: [[98, 0, 2.2, .12, 'sine', 147], [196, .2, 1.9, .07, 'triangle'], [523, .4, .7, .09, 'bell'], [659, .56, .7, .09, 'bell'], [784, .72, .7, .1, 'bell'], [1047, .9, 1.9, .13, 'bell'], [1319, 1.08, 1.7, .08, 'bell'], [220, 1.2, 1.4, .06, 'sine', 440]],
  thread: [[500, 0, .09, .09, 'drop', 1300], [1568, .09, .5, .08, 'bell'], [2093, .15, .5, .05, 'bell']],
  world: [[131, 0, 2.6, .09, 'triangle'], [196, .15, 2.4, .07, 'triangle'], [330, .35, 1.6, .08, 'bell'], [392, .55, 1.6, .08, 'bell'], [523, .75, 1.7, .1, 'bell'], [659, .95, 1.8, .1, 'bell'], [360, .6, .14, .06, 'drop', 900], [440, .85, .14, .06, 'drop', 1100], [520, 1.1, .14, .05, 'drop', 1300]],
  figure: [[110, 0, .24, .26, 'sine', 45], [900, 0, .08, .09, 'noise', 300], [392, .14, .5, .09, 'bell'], [587, .24, .9, .1, 'bell']],
  card1: [[880, 0, .3, .08, 'bell'], [1319, .09, .6, .08, 'bell']],
  card2: [[880, 0, .3, .08, 'bell'], [1175, .09, .35, .08, 'bell'], [1760, .18, .9, .09, 'bell']],
  card3: [[523, 0, .4, .09, 'bell'], [784, .1, .4, .09, 'bell'], [1047, .2, .4, .1, 'bell'], [1568, .3, 1.5, .12, 'bell'], [2093, .42, 1.4, .06, 'bell'], [131, 0, 1.5, .08, 'triangle']],
  klack: [[2350, 0, .07, .055, 'bell'], [5200, 0, .025, .03, 'noise', 2600]],
  klick: [[2900, 0, .04, .022, 'bell']],
  /* Zeitlupe: Alles sinkt ab, dann geht das Licht auf */
  lupe: [[320, 0, 1.1, .13, 'sine', 46], [900, 0, 1, .06, 'noise', 110], [58, .25, .3, .2, 'sine', 40], [58, .72, .32, .2, 'sine', 40]],
  licht: [[300, 0, .5, .1, 'noise', 5200], [262, 0, 2, .08, 'triangle'], [523, .02, 1.2, .1, 'bell'], [784, .06, 1.3, .1, 'bell'], [1047, .1, 1.6, .12, 'bell'], [1568, .18, 1.6, .08, 'bell'], [2093, .28, 1.4, .05, 'bell']],
  drip: [[700, 0, .08, .05, 'drop', 1700]],
  splash: [[1800, 0, .3, .06, 'noise', 400], [300, .04, .14, .06, 'drop', 700]],
  /* Entdecken: Teile schweben auseinander und schnappen zusammen, Sand, Korken, Wischen, Linse */
  weit: [[262, 0, .9, .07, 'sine', 523], [500, 0, .8, .05, 'noise', 2200], [784, .3, .6, .05, 'bell'], [1175, .5, .7, .05, 'bell']],
  zusammen: [[523, 0, .7, .07, 'sine', 262], [1800, 0, .6, .04, 'noise', 500], [180, .62, .14, .14, 'sine', 80], [988, .64, .35, .06, 'bell']],
  sand: [[2400, 0, .16, .035, 'noise', 1300]],
  korken: [[260, 0, .07, .16, 'drop', 900], [700, .02, .18, .05, 'noise', 2600], [880, .14, .5, .06, 'bell']],
  wisch: [[900, 0, .22, .05, 'noise', 2600], [620, .05, .1, .04, 'drop', 1300]],
  linse: [[330, 0, .4, .04, 'triangle', 392], [1319, .06, .3, .03, 'bell']],
  /* Atemübung */
  inn: [[196, 0, 1.6, .05, 'sine', 294]],
  out: [[294, 0, 1.9, .05, 'sine', 196]],
  /* Bosskampf */
  dark: [[55, 0, 1.1, .16, 'sine', 48], [82, .1, .9, .05, 'triangle', 60]],
  roar: [[86, 0, .95, .16, 'sawtooth', 44], [129, .02, .8, .08, 'sawtooth', 58], [340, 0, .9, .16, 'noise', 120]],
  strike: [[900, 0, .34, .1, 'noise', 3200], [300, .02, .36, .06, 'sine', 900], [170, .42, .26, .34, 'sine', 44], [1600, .42, .12, .16, 'noise', 500], [988, .5, .4, .1, 'bell'], [1319, .58, .6, .11, 'bell']],
  slam: [[120, 0, .3, .1, 'sawtooth', 200], [600, .3, .24, .13, 'noise', 1800], [130, .52, .34, .36, 'sine', 38], [700, .52, .3, .2, 'noise', 160], [196, .7, .4, .08, 'triangle', 147]],
  final: [[160, 0, .8, .1, 'sine', 1200], [500, 0, .8, .08, 'noise', 4200], [190, .88, .7, .4, 'sine', 32], [1800, .88, .6, .24, 'noise', 140], [392, 1.35, .7, .08, 'bell'], [523, 1.35, .7, .08, 'bell'], [784, 1.35, 1.1, .1, 'bell']],
  /* Dieselben Schläge für die Kämpfe im Raum: Dort sitzt der Einschlag später */
  kroar: [[86, .05, 1.05, .17, 'sawtooth', 42], [129, .07, .9, .08, 'sawtooth', 56], [340, .05, 1, .17, 'noise', 110], [70, 0, .5, .3, 'sine', 36]],
  kstrike: [[500, .1, .5, .05, 'sine', 1100], [900, .4, .42, .1, 'noise', 3400], [170, .85, .3, .36, 'sine', 42], [1700, .85, .14, .18, 'noise', 460], [988, .93, .4, .1, 'bell'], [1319, 1.01, .6, .11, 'bell']],
  kgross: [[180, 0, .85, .1, 'sine', 900], [500, .1, .75, .1, 'noise', 3800], [150, .85, .55, .42, 'sine', 32], [1500, .85, .4, .22, 'noise', 180], [784, .95, .5, .09, 'bell'], [988, 1.03, .5, .1, 'bell'], [1568, 1.12, 1, .1, 'bell']],
  kslam: [[110, 0, .5, .1, 'sawtooth', 220], [600, .36, .28, .15, 'noise', 2200], [125, .62, .45, .4, 'sine', 34], [700, .62, .4, .22, 'noise', 140], [196, .85, .5, .07, 'triangle', 131]],
  kriss: [[110, 0, .5, .1, 'sawtooth', 220], [600, .36, .28, .15, 'noise', 2200], [125, .62, .4, .38, 'sine', 34], [4200, .62, .1, .16, 'noise', 1800], [3100, .7, .07, .09, 'noise', 5200], [5200, .8, .05, .07, 'noise', 3000], [3600, .93, .05, .05, 'noise', 6000], [196, .95, .5, .06, 'triangle', 131]],
  kfinal: [[130, 0, 1.2, .09, 'sine', 520], [300, .2, 1, .06, 'noise', 1800], [500, 1.15, .45, .13, 'noise', 5200], [170, 1.62, .9, .46, 'sine', 28], [1900, 1.62, .5, .26, 'noise', 120], [4600, 2.85, .5, .2, 'noise', 2200], [2600, 2.9, .3, .05, 'bell'], [3300, 2.97, .3, .045, 'bell'], [2100, 3.06, .35, .045, 'bell'], [120, 2.85, .5, .28, 'sine', 40], [523, 3.15, .8, .09, 'bell'], [659, 3.27, .8, .09, 'bell'], [784, 3.39, .9, .1, 'bell'], [1047, 3.54, 1.6, .13, 'bell'], [262, 3.15, 1.6, .07, 'triangle'], [392, 3.54, 1.4, .06, 'triangle']],
  sink: [[330, 0, .9, .1, 'sine', 90], [240, .3, .12, .08, 'sine', 620], [280, .55, .12, .07, 'sine', 700], [320, .78, .12, .06, 'sine', 820]],
  /* Endgegner: Licht aus, Licht an, Verbündete */
  lights: [[110, 0, 1.4, .2, 'sine', 30], [240, 0, .5, .12, 'noise', 60], [58, .5, 1.6, .16, 'sawtooth', 36]],
  lamp: [[523, 0, .6, .09, 'bell'], [784, .07, .8, .1, 'bell'], [1568, .14, 1, .05, 'bell'], [2600, 0, .18, .05, 'noise', 5200]],
  ally: [[196, 0, .5, .1, 'triangle', 392], [392, .22, .5, .1, 'bell'], [587, .32, .6, .1, 'bell'], [784, .42, 1, .11, 'bell']],
  dawn: [[131, 0, 3.2, .1, 'triangle'], [196, .1, 3.1, .08, 'triangle'], [262, .3, 1.4, .09, 'bell'], [330, .55, 1.4, .09, 'bell'], [392, .8, 1.5, .1, 'bell'], [523, 1.05, 1.8, .12, 'bell'], [659, 1.3, 2, .11, 'bell'], [1047, 1.6, 2.4, .12, 'bell'], [900, .2, 2.4, .04, 'noise', 4200]],
} satisfies Record<string, Note[]>;
export type SoundName = keyof typeof SOUNDS;
const BUZZ: Partial<Record<SoundName, number | number[]>> = { comeback: [14, 60, 20], perfect: [20, 40, 20, 40, 60], goal: 24, jubilee: [30, 60, 30, 60, 80], figure: 34, star: 10, right: 12, wrong: [18, 40, 18], level: [20, 50, 20, 50, 40], pass: [20, 50, 20, 50, 40], grow: [12, 60, 16, 60, 50], strike: [0, 420, 22], slam: [30, 40, 60], roar: [30, 40, 60], kroar: [40, 40, 80], kstrike: [0, 850, 26], kgross: [0, 850, 50], kslam: [0, 620, 60], kriss: [0, 620, 50, 40, 20, 40, 14], kfinal: [0, 1620, 110, 1120, 30, 40, 24, 40, 16], final: [0, 880, 90], lights: [60, 40, 90], lamp: 16, ally: [14, 60, 30], dawn: [20, 80, 20, 80, 60] };
/** Pentatonik: Mit jeder richtigen Antwort in Folge klettert der Klang eine Stufe höher. */
const CLIMB = [0, 2, 4, 7, 9, 12];
/** Kleine synthetische Klänge, keine Audiodateien nötig. run: Treffer in Folge, semi: Halbtöne höher */
export function play(name: SoundName, run = 0, semi = 0) {
  const s = settings(), b = BUZZ[name];
  if (s.vibrate && b !== undefined && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(b);
  if (!s.sound) return;
  try {
    const m = wake(); if (!m) return; const { ctx } = m, t0 = ctx.currentTime + .01, leise = (isEvening() ? .5 : 1) * (s.feier === 'ruhig' ? .6 : 1), up = run > 1 ? 2 ** (CLIMB[Math.min(CLIMB.length - 1, run - 1)] / 12) : 1, hi = 2 ** (semi / 12);
    const env = (at: number, len: number, vol: number, wet: boolean, att = .012) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol * leise, t0 + at + att); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len); g.connect(m.fx); if (wet) g.connect(m.wet); return g; };
    for (const [f, at, len, vol = .1, type = 'sine', to] of SOUNDS[name] as Note[]) {
      if (type === 'noise') {
        const n = ctx.createBufferSource(), q = ctx.createBiquadFilter(); n.buffer = m.noise; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f, t0 + at); if (to) q.frequency.exponentialRampToValueAtTime(to, t0 + at + len);
        n.connect(q).connect(env(at, len, vol, false, .015)); n.start(t0 + at, Math.random() * 2); n.stop(t0 + at + len + .02); continue;
      }
      // Glocke: Grundton plus zwei Obertöne, die schnell verklingen – klingt nach Holzstab statt nach Piepton
      const parts: [number, number, number][] = type === 'bell' ? [[1, 1, 1], [3.93, .28, .3], [9.2, .08, .12]] : [[1, 1, 1]];
      for (const [k, v, l] of parts) { const o = ctx.createOscillator(); o.type = type === 'bell' || type === 'drop' ? 'sine' : type; const fr = f * (type === 'bell' ? up : 1) * hi * k; if (fr > 15000) continue; o.frequency.setValueAtTime(fr, t0 + at); if (to) o.frequency.exponentialRampToValueAtTime(Math.min(15000, to * hi), t0 + at + len); o.connect(env(at, len * l, vol * v, type === 'bell' || type === 'drop', type === 'bell' ? .004 : .012)); o.start(t0 + at); o.stop(t0 + at + len * l + .03); }
    }
  } catch { /* kein Ton möglich */ }
}
