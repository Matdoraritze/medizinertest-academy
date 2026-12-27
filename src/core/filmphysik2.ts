import { clamp, mix, ramp, seg } from '../lib/ease';

/* Muskel: ein Sarkomer mit runden Werten aus dem Lehrbuch, Längen in µm. Kein Faden wird kürzer, nur die Überlappung wächst. */
export const SARKO = { aktin: 1, myosin: 1.6, ruhe: 2.6, kurz: 2, huebe: 6 };
export const sarkomer = (k: number) => { const L = mix(SARKO.ruhe, SARKO.kurz, clamp(k)); return { L, A: SARKO.myosin, I: L - SARKO.myosin, H: Math.max(0, L - 2 * SARKO.aktin) }; };
/** Zyklus eines Kopfes, eine Runde von 0 bis 1: binden, kippen, lösen, spannen */
export const kopf = (z: number) => { const f = z - Math.floor(z); return { bindet: f < .12 ? f / .12 : f < .5 ? 1 : f < .62 ? 1 - (f - .5) / .12 : 0, kippt: f < .14 ? 0 : f < .5 ? seg(f, .14, .48) : f < .66 ? 1 : 1 - seg(f, .68, .98), atp: f > .51 && f < .72 ? Math.min(1, (f - .51) / .05) * (f > .66 ? 1 - (f - .66) / .06 : 1) : 0, adp: f < .2 ? 1 - seg(f, .12, .2) : f > .72 ? seg(f, .72, .8) : 0, huebe: Math.floor(z) + (f < .14 ? 0 : seg(f, .14, .48)) }; };
export const muskelAt = (u: number) => ramp(u, [[0, 0], [.36, 0], [.42, .13], [.54, .5], [.63, .64], [.74, .99], [.78, 1], [.98, SARKO.huebe], [1, SARKO.huebe]]);

/* Blutzucker: ein kleines Regelmodell in Schritten von einer Minute. Zucker in mg/dl, Hormone und Speicher von 0 bis 1. Kein Rechenwerk für echte Dosen. */
export interface Zuckerstand { g: number; ins: number; glu: number; leber: number; darm: number; harn: number }
function lauf(typ1: boolean): Zuckerstand[] {
  const out: Zuckerstand[] = []; let g = typ1 ? 165 : 88, ins = typ1 ? 0 : .06, glu = .3, leber = .55; const dt = 1 / 60, ende = typ1 ? 9 : 10, spritze = (t: number) => (t < 5.5 ? 0 : .86 * (1 - Math.exp(-(t - 5.5) / .5)) * Math.exp(-(t - 5.5) / 2.2));
  for (let i = 0; i <= ende * 60; i++) {
    const t = i * dt, s = t - .7, darm = s > 0 ? 3.1 * s / .55 * Math.exp(1 - s / .55) * .42 : 0, zi = typ1 ? spritze(t) : clamp((g - 86) / 52, .03, 1), zg = typ1 && t < 5.5 ? .55 : clamp((96 - g) / 22, .08, 1); ins += (zi - ins) * dt / .16; glu += (zg - glu) * dt / .25;
    const abgabe = 34 * glu * (1 - .92 * ins) * (leber > .02 ? 1 : .4) + 13, hin = ins * (g - 48) * 1.35, hirn = 21, harn = Math.max(0, g - 180) * .5; g += (darm * 105 + abgabe - hin - hirn - harn) * dt; leber = clamp(leber + (ins * .17 - glu * .11) * dt);
    out.push({ g, ins, glu, leber, darm: darm / 1.31, harn: harn / 60 });
  }
  return out;
}
const RUNS = { gesund: lauf(false), typ1: lauf(true) };
/** Filmzeit → Stunden: Die Mahlzeit bekommt mehr Zeit als die Nacht */
export const zuckerAt = (v: 'gesund' | 'typ1', u: number) => (v === 'gesund' ? ramp(u, [[0, 0], [.1, .72], [.26, 1.25], [.44, 1.95], [.64, 3.7], [.72, 4.6], [1, 10]]) : ramp(u, [[0, 0], [.14, .8], [.3, 2.2], [.54, 4.6], [.62, 5.45], [.92, 7.7], [1, 9]]));
export const zuckerEnde = (v: 'gesund' | 'typ1') => (RUNS[v].length - 1) / 60;
export const blutzucker = (v: 'gesund' | 'typ1', t: number): Zuckerstand => { const l = RUNS[v], q = clamp(t * 60, 0, l.length - 1), i = Math.min(l.length - 2, Math.floor(q)), k = q - i, a = l[i], b = l[i + 1]; return { g: mix(a.g, b.g, k), ins: mix(a.ins, b.ins, k), glu: mix(a.glu, b.glu, k), leber: mix(a.leber, b.leber, k), darm: mix(a.darm, b.darm, k), harn: mix(a.harn, b.harn, k) }; };

/* Strömung im Rohr nach Hagen und Poiseuille: Radius relativ zum Ausgangswert */
export const fluss = (r: number) => r ** 4;
export const radiusAt = (u: number) => ramp(u, [[0, 1], [.17, 1], [.3, 2 ** -.25], [.42, 2 ** -.25], [.56, .5], [.74, .5], [.88, 2 ** .25], [1, 2 ** .25]]);

/* Antikörper nach der Impfung, relative Einheiten. Kontakt mit dem echten Erreger an Tag 300. */
export const KONTAKT = 300;
export function antikoerper(tag: number, passiv = false): number {
  if (passiv) return Math.max(1, 400 * .5 ** (tag / 21)); const a = tag < 6 ? 1 : 10 ** (2 * seg(tag, 5, 21)), ab = tag > 21 ? 100 * (.18 + .82 * Math.exp(-(tag - 21) / 28)) * Math.exp(-(tag - 21) / 400) : a;
  return tag < KONTAKT ? Math.max(1, ab) : Math.max(ab, 10 ** mix(Math.log10(ab), 4, seg(tag, KONTAKT + 1.5, KONTAKT + 9)));
}
export const tagAt = (u: number) => ramp(u, [[0, 0], [.16, 2], [.3, 5], [.46, 10], [.6, 21], [.73, 60], [.77, KONTAKT], [1, KONTAKT + 14]]);

/* pH-Wert */
export const protonen = (pH: number) => 10 ** -pH;
