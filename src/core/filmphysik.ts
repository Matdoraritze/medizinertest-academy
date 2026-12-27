import { clamp, ramp } from '../lib/ease';

/** Rechenmodelle der Erklärfilme. Alles, was ein Film zeigt, wird hier berechnet und ist getestet. */

/* Senkrechter Wurf, g gerundet auf 10 m/s² */
export const WURF = { v0: 15, g: 10, T: 3 };
export const wurf = (t: number) => ({ h: WURF.v0 * t - WURF.g * t * t / 2, v: WURF.v0 - WURF.g * t, a: -WURF.g });

/* Stromkreis: zwei Widerstände in Reihe oder nebeneinander */
export const REIHE = { U: 9, R: [10, 20] as const }, PARALLEL = { U: 6, R: [10, 20] as const };
export const reihe = (() => { const I = REIHE.U / (REIHE.R[0] + REIHE.R[1]); return { I, U: REIHE.R.map(r => r * I) }; })();
export const parallel = (() => { const I = PARALLEL.R.map(r => PARALLEL.U / r), sum = I[0] + I[1]; return { I, sum, R: PARALLEL.U / sum }; })();

/* Sauerstoffbindung nach Hill, Drücke in mmHg */
export const HILL = 2.7, P50 = { normal: 27, muskel: 36, kind: 19.5 };
export const o2 = (p: number, p50 = P50.normal) => 1 / (1 + (p50 / Math.max(p, 1e-6)) ** HILL);

/* Titration von 25 ml Säure (0,1 mol/l) mit Natronlauge (0,1 mol/l): exakt aus der Ladungsbilanz */
export const TITR = { C: .1, V: 25, pKs: 4.75 };
export function titr(ml: number, stark = false) {
  const V = TITR.V + ml, ca = TITR.C * TITR.V / V, na = TITR.C * ml / V, Ks = 10 ** -TITR.pKs, base = (h: number) => (stark ? ca : ca * Ks / (Ks + h));
  let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, h = 10 ** -m; if (h + na > base(h) + 1e-14 / h) lo = m; else hi = m; }
  const pH = (lo + hi) / 2, h = 10 ** -pH;
  return { pH, /** Anteil der Säure, der sein H⁺ abgegeben hat */ base: stark ? 1 : Ks / (Ks + h), /** Anteil der Säure, die schon neutralisiert ist */ weg: clamp(ml / TITR.V) };
}
/** Titrationsfilm: Zeit → ml Lauge. Um den Äquivalenzpunkt läuft er langsamer. */
export const mlAt = (u: number) => ramp(u, [[0, 0], [.08, 1], [.2, 6], [.36, 12.5], [.52, 21], [.6, 24.4], [.66, 25], [.72, 25.6], [.82, 30], [1, 50]]);

/* Ein Herzschlag der linken Kammer, 0,8 s: Füllung, Vorhof, Anspannung, Austreibung, Entspannung */
export type Phase = 'füllt' | 'vorhof' | 'spannt' | 'treibt' | 'löst';
export const HERZ = { T: .8, vor: .34, zu: .44, auf: .49, ende: .74, edv: 130, esv: 60 };
export function herz(t: number) {
  const { T, vor, zu, auf, ende, edv, esv } = HERZ, phase: Phase = t < vor ? 'füllt' : t < zu ? 'vorhof' : t < auf ? 'spannt' : t < ende ? 'treibt' : 'löst', s = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
  const kick = t > vor && t < zu ? Math.sin(Math.PI * (t - vor) / (zu - vor)) : 0;
  const vol = t < zu ? esv + (edv - esv) * (.8 * (1 - Math.exp(-t / .09)) / (1 - Math.exp(-vor / .09)) * (t < vor ? 1 : 0) + (t < vor ? 0 : .8 + .2 * s((t - vor) / (zu - vor)))) : t < auf ? edv : t < ende ? edv - (edv - esv) * s((t - auf) / (ende - auf)) : esv;
  // Aorta: fällt in der Pause langsam ab, folgt beim Auswurf der Kammer
  const pause = (x: number) => 78 + 20 * Math.exp(-x / .22), end = pause(auf), rise = (x: number) => end + (122 - end) * Math.sin(Math.PI * Math.min(1, x / .62) / 2) - 24 * s((x - .62) / .38);
  const lv = t < zu ? 5 + 4 * clamp(t / vor) + 6 * kick : t < auf ? 9 + (end - 9) * s((t - zu) / (auf - zu)) : t < ende ? rise((t - auf) / (ende - auf)) + 3 * Math.sin(Math.PI * clamp((t - auf) / (ende - auf) / .7)) : 98 - 93 * s((t - ende) / (T - ende));
  const aorta = t < auf ? pause(t) : t < ende ? rise((t - auf) / (ende - auf)) : 98 + 2.5 * Math.sin(Math.PI * clamp((t - ende) / (T - ende))), vorhof = t < zu ? 6 + 4 * clamp(t / vor) + 7 * kick : 5 + 4 * clamp((t - zu) / (T - zu));
  return { phase, vol, lv, aorta, vorhof, segel: t < zu, tasche: t >= auf && t < ende };
}
/** Herzfilm: Zeit → Sekunden. Die beiden kurzen Phasen mit geschlossenen Klappen laufen in Zeitlupe. */
export const herzAt = (u: number) => ramp(u, [[0, 0], [.2, HERZ.vor], [.34, HERZ.zu], [.52, HERZ.auf], [.74, HERZ.ende], [.92, HERZ.T], [1, HERZ.T]]);

/* Zellatmung, Bilanz für ein Molekül Glucose. NADH aus dem Zellplasma liefert durch den Transport weniger. */
export const ATMUNG = { glyk: { atp: 2, nadh: 2 }, citrat: { atp: 2, nadh: 8, fadh: 2, co2: 6 }, je: { plasma: 1.5, nadh: 2.5, fadh: 1.5 } };
export const KETTE = ATMUNG.glyk.nadh * ATMUNG.je.plasma + ATMUNG.citrat.nadh * ATMUNG.je.nadh + ATMUNG.citrat.fadh * ATMUNG.je.fadh;

/* Vom Gen zum Protein: ein winziges Beispiel. Der Matrizenstrang steht hier von 3′ nach 5′. */
export const GEN = { matrize: 'TACAAACCGACT', kette: ['Met', 'Phe', 'Gly'] };
const PAAR: Record<string, string> = { A: 'U', T: 'A', G: 'C', C: 'G', U: 'A' };
export const mrna = [...GEN.matrize].map(c => PAAR[c]).join('');
export const codierend = mrna.replace(/U/g, 'T');
export const codon = (i: number) => mrna.slice(i * 3, i * 3 + 3);
export const anticodon = (i: number) => [...codon(i)].map(c => PAAR[c]).join('');

/* Niere: Liter und Gramm pro Tag entlang des Nephrons, x von 0 (Kapsel) bis 5 (Ende des Sammelrohrs) */
export const NEPHRON = ['Filter', 'proximal', 'Henle', 'distal', 'Sammelrohr'] as const;
export const wasser = (x: number, adh: boolean) => ramp(x, [[0, 0], [.8, 180], [1, 180], [2, 60], [3, 35], [4, 20], [5, adh ? 1.5 : 18]]);
export const zucker = (x: number) => ramp(x, [[0, 0], [.8, 180], [1, 180], [1.7, 0], [5, 0]]);

/* Auge: ein vereinfachtes Auge mit einer brechenden Fläche. Längen in m, Brechkraft in dpt. */
export const AUGE = { n: 1.336, normal: .0226, kurz: .0246, weit: .021 };
export const P0 = AUGE.n / AUGE.normal;
/** Abstand des scharfen Bildes hinter der brechenden Fläche. e = 1/Gegenstandsweite, brille in dpt */
export const bildweite = (P: number, e = 0, brille = 0) => AUGE.n / (P + brille - e);
/** Brille, die ein Auge der Länge L für die Ferne scharf stellt */
export const korrektur = (L: number) => AUGE.n / L - P0;

/* Enzymhemmung nach Michaelis und Menten: Hemmstoff in der Menge, bei der V halbiert (nicht kompetitiv) oder Km verdreifacht wird (kompetitiv) */
export const ENZYM = { V: 100, K: 2, S: 20, komp: 2, nicht: 1 };
export const enzym = (S: number, art?: 'komp' | 'nicht') => { const V = art === 'nicht' ? ENZYM.V / (1 + ENZYM.nicht) : ENZYM.V, K = art === 'komp' ? ENZYM.K * (1 + ENZYM.komp) : ENZYM.K; return { v: V * S / (K + S), V, K }; };
