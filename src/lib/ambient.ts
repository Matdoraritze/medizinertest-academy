import { useEffect } from 'preact/hooks';
import { onSettings, settings, type Settings } from '../state/settings';
import { mixer, wake, type Desk } from './audio';

/** Klangwelt: endlose, leise Kulissen aus Rauschen und einzelnen Tönen. „saal“ gehört zum Stresstraining. */
export type Bed = Settings['amb'] | 'saal';
let now: Bed = 'aus', force: Bed | null = null, level = 1, off: (() => void) | null = null, armed = false;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Bausteine einer Kulisse; alles, was hier entsteht, lässt sich mit stop() wieder abbauen. */
function kit(m: Desk) {
  const { ctx } = m, bus = ctx.createGain(), nodes: (AudioScheduledSourceNode)[] = [], timers = new Set<number>(); let dead = false;
  bus.gain.value = 0; bus.connect(m.amb); bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 2.5);
  const hiss = (type: BiquadFilterType, f: number, vol: number, q = .7, sway = 0, rate = .06) => {
    const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = m.noise; n.loop = true; n.playbackRate.value = rnd(.85, 1); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = vol; n.connect(b).connect(g).connect(bus); n.start(0, rnd(0, 3)); nodes.push(n);
    if (sway) { const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = rate; k.gain.value = vol * sway; o.connect(k).connect(g.gain); o.start(); nodes.push(o); }
  };
  const drone = (f: number, vol: number, rate: number) => { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = f; o2.frequency.value = f * 1.004; g.gain.value = vol; l.frequency.value = rate; k.gain.value = vol * .7; l.connect(k).connect(g.gain); o.connect(g); o2.connect(g); g.connect(bus); [o, o2, l].forEach(x => { x.start(); nodes.push(x); }); };
  const side = (p: number) => { if (!ctx.createStereoPanner) return bus; const s = ctx.createStereoPanner(); s.pan.value = p; s.connect(bus); return s; };
  /** Einzelner Ton mit Hüllkurve */
  const tone = (f: number, to: number, len: number, vol: number, at = 0, pan = 0, type: OscillatorType = 'sine', att = .02) => { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(side(pan)); o.start(t); o.stop(t + len + .05); };
  const puff = (type: BiquadFilterType, f: number, to: number, len: number, vol: number, at = 0, pan = 0, q = 1, att = .01) => { const t = ctx.currentTime + at, n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = m.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(b).connect(g).connect(side(pan)); n.start(t, rnd(0, 3)); n.stop(t + len + .05); };
  /** Wiederkehrendes Ereignis in zufälligen Abständen (Sekunden) */
  const every = (a: number, b: number, f: () => void, first = rnd(a, b) * .5) => { const go = (s: number) => { const id = window.setTimeout(() => { timers.delete(id); if (dead) return; if (!document.hidden && ctx.state === 'running') f(); go(rnd(a, b)); }, s * 1000); timers.add(id); }; go(first); };
  const stop = () => { dead = true; timers.forEach(clearTimeout); const t = ctx.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(0, t + .8); window.setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch { /* schon aus */ } }); bus.disconnect(); }, 1000); };
  return { hiss, drone, tone, puff, every, stop };
}
type Kit = ReturnType<typeof kit>;
const bubbles = (k: Kit, vol: number) => { const n = Math.round(rnd(3, 8)), p = rnd(-.7, .7); for (let i = 0; i < n; i++) { const f = rnd(260, 620); k.tone(f, f * rnd(1.7, 2.6), rnd(.05, .12), vol * rnd(.4, 1), i * rnd(.06, .16), p); } };
const BEDS: Record<Exclude<Bed, 'aus'>, (k: Kit) => void> = {
  tiefe: k => { k.hiss('lowpass', 220, .19, .4, .35, .05); k.hiss('bandpass', 420, .05, .6, .6, .09); k.drone(73.4, .05, .031); k.drone(110, .035, .047); k.drone(164.8, .018, .023); k.every(7, 16, () => bubbles(k, .05)); k.every(18, 38, () => { const f = rnd(150, 230), p = rnd(-.8, .8); k.tone(f, f * rnd(1.25, 1.6), 2.8, .045, 0, p, 'sine', .9); k.tone(f * 1.4, f * .8, 3.6, .03, 2.4, p, 'sine', 1.1); }); },
  riff: k => { k.hiss('lowpass', 480, .22, .5, .4, .08); k.hiss('bandpass', 1500, .018, .5, .7, .13); k.drone(146.8, .02, .04); k.every(3.5, 9, () => bubbles(k, .06)); k.every(.09, .5, () => k.puff('highpass', 3800, 5200, .012, rnd(.006, .022), 0, rnd(-1, 1))); const N = [587, 659, 880, 988, 1175]; k.every(6, 14, () => { const p = rnd(-.6, .6), a = N[Math.floor(rnd(0, 5))]; k.tone(a, a, 2.6, .02, 0, p, 'sine', .01); if (Math.random() < .5) k.tone(a * 1.5, a * 1.5, 2.2, .012, .35, -p, 'sine', .01); }); },
  regen: k => { k.hiss('highpass', 2400, .05, .3, .3, .07); k.hiss('bandpass', 900, .06, .4, .35, .05); k.hiss('lowpass', 160, .3, .4, .5, .035); k.every(.05, .3, () => k.tone(rnd(900, 2600), rnd(700, 1400), .04, rnd(.004, .016), 0, rnd(-1, 1))); k.every(12, 30, () => bubbles(k, .035)); },
  /* Prüfungssaal: Lüftung, Husten, Stühle, Blättern, Kugelschreiber, Schritte, Getuschel */
  saal: k => {
    k.hiss('lowpass', 320, .2, .4, .15, .05); k.hiss('bandpass', 1100, .012, .4, .2, .08);
    const step = (p: number, v: number) => { const n = Math.round(rnd(4, 8)); for (let i = 0; i < n; i++) { const q = Math.max(-1, Math.min(1, p + (i / n - .5) * 1.6)); k.puff('lowpass', 420, 130, .1, v, i * .56, q); k.puff('bandpass', 2300, 1500, .02, v * .22, i * .56, q); } };
    const L: [number, () => void][] = [
      [3, () => { const p = rnd(-.9, .9), n = Math.random() < .5 ? 2 : 3; for (let i = 0; i < n; i++) { k.puff('bandpass', rnd(620, 900), 300, .2, .32 * (1 - i * .2), i * .28, p, 1.1); k.tone(rnd(190, 240), 120, .14, .05, i * .28, p, 'sawtooth'); } }],
      [2.4, () => { const p = rnd(-.9, .9); for (let i = 0; i < 3; i++) k.puff('highpass', rnd(2600, 4200), 2000, rnd(.12, .3), .06, i * rnd(.16, .3), p, .5, .05); }],
      [1.6, () => { const p = rnd(-.9, .9), n = Math.round(rnd(2, 6)); for (let i = 0; i < n; i++) k.puff('bandpass', 3400, 2600, .014, .14, i * rnd(.2, .34), p, 3, .001); }],
      [1.5, () => { const p = rnd(-.8, .8), f = rnd(420, 620); k.tone(f, f * rnd(1.3, 1.7), .34, .035, 0, p, 'sawtooth', .06); k.puff('bandpass', 700, 1100, .34, .05, 0, p, 4, .05); }],
      [1.3, () => step(rnd(-.6, .6), .16)],
      [1.1, () => { const p = rnd(-.9, .9); for (let i = 0; i < 9; i++) k.puff('bandpass', rnd(700, 2100), rnd(600, 1500), rnd(.06, .16), .022, i * rnd(.11, .19), p, 3, .03); }],
      [.7, () => { k.puff('lowpass', 500, 90, .28, .3, 0, rnd(-1, 1)); }],
    ], sum = L.reduce((s, x) => s + x[0], 0);
    const one = () => { let r = Math.random() * sum; for (const [w, f] of L) { r -= w; if (r <= 0) { f(); return; } } };
    k.every(2.2, 6.5, one, 1.2); k.every(4, 11, one, 4);
  },
};
function sync() {
  const want: Bed = force ?? (settings().sound ? settings().amb : 'aus');
  const m = want === 'aus' && !off ? null : mixer(); if (!m) { now = want; return; }
  m.amb.gain.setTargetAtTime((want === 'saal' ? 1.8 : settings().vol) * level, m.ctx.currentTime, .3);
  if (want === now && (off || want === 'aus')) return;
  off?.(); off = null; now = want; if (want === 'aus') return;
  const k = kit(m); BEDS[want](k); off = k.stop;
}
/** Einmal beim Start: Browser geben Ton erst nach der ersten Berührung frei. */
export function armAmbient() {
  if (armed || typeof document === 'undefined') return; armed = true;
  const first = () => { if (settings().sound && (force ?? settings().amb) !== 'aus') { wake(); sync(); } };
  addEventListener('pointerdown', first, { passive: true }); addEventListener('keydown', first);
  onSettings(() => { if (off || (navigator.userActivation?.hasBeenActive ?? true)) { if ((force ?? settings().amb) !== 'aus' && settings().sound) wake(); sync(); } });
  document.addEventListener('visibilitychange', () => { const m = off ? mixer() : null; if (!m) return; if (document.hidden) void m.ctx.suspend().catch(() => { }); else void m.ctx.resume().catch(() => { }); });
}
/** Andere Kulisse erzwingen (Stresstraining) oder Stille (Prüfung); null gibt die eigene Wahl zurück. */
export function stage(bed: Bed | null, vol = 1) { force = bed; level = bed === null ? 1 : vol; if (bed && bed !== 'aus') wake(); if (bed !== null || off || settings().amb !== 'aus') sync(); }
/** Prüfungssituationen haben ihre eigene Kulisse; beim Verlassen kommt die eigene Wahl zurück. */
export function useStage(bed: Bed | null, vol = 1) { useEffect(() => { if (bed === null) return; stage(bed, vol); return () => stage(null); }, [bed, vol]); }
export const ambientNow = () => (off ? now : 'aus');
