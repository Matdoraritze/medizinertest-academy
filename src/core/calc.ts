import { fmt } from '../lib/format';
import { Rng } from '../lib/rng';

/** Eine Kopfrechenaufgabe: Zahl eintippen oder (beim Überschlagen) antippen */
export interface Calc { q: string; a: number; trick: string; opts?: number[]; /** Vorzeichentaste nötig */ neg?: boolean }
export type CalcKind = 'mal' | 'bruch' | 'prozent' | 'zehner' | 'schaetzen' | 'mix';
export interface CalcInfo { id: CalcKind; name: string; sub: string; hue: number; icon: string; tricks: [string, string][] }

export const CALCS: CalcInfo[] = [
  { id: 'mal', name: 'Mal und Geteilt', sub: 'Große Zahlen zerlegen', hue: 262, icon: 'arith', tricks: [
    ['Zerlegen', '17 · 6 = 10 · 6 + 7 · 6 = 60 + 42 = **102**'], ['Mal 5', 'Mal 10, dann halbieren: 48 · 5 = 480 : 2 = **240**'], ['Mal 25', 'Mal 100, dann durch 4: 36 · 25 = 3600 : 4 = **900**'],
    ['Mal 9 oder 99', 'Einmal zu viel nehmen, dann abziehen: 14 · 99 = 1400 − 14 = **1386**'], ['Geteilt durch 5', 'Verdoppeln, dann durch 10: 135 : 5 = 270 : 10 = **27**'], ['Nachbarn', '19 · 21 = 20² − 1² = **399**. Klappt immer, wenn beide Zahlen gleich weit von einer glatten Zahl entfernt sind.']] },
  { id: 'bruch', name: 'Brüche', sub: 'Umwandeln, kürzen, verrechnen', hue: 190, icon: 'chart', tricks: [
    ['Bruch von einer Zahl', 'Erst teilen, dann malnehmen: ¾ von 48 = 48 : 4 · 3 = **36**'], ['Achtel auswendig', '⅛ = 0,125, ⅜ = 0,375, ⅝ = 0,625, ⅞ = 0,875'], ['Zwanzigstel', 'Auf Hundertstel erweitern: 7/20 = 35/100 = **0,35**'],
    ['Teilen heißt Malnehmen', 'Durch einen Bruch teilen heißt mit dem Kehrwert malnehmen: ⅔ : 4/9 = ⅔ · 9/4 = **1,5**'], ['Kehrwerte addieren', 'Bei zwei Kehrwerten: ⅓ + ⅙ = ½, also ist der Kehrwert **2**. So rechnest du Linsen und parallele Widerstände.']] },
  { id: 'prozent', name: 'Prozente', sub: 'Anteile, Zu- und Abnahme, Grundwert', hue: 30, icon: 'target', tricks: [
    ['Über 10 % gehen', '15 % = 10 % + die Hälfte davon: 15 % von 80 = 8 + 4 = **12**'], ['Tauschen', '16 % von 25 ist dasselbe wie 25 % von 16 = **4**'], ['Auf- und Abschlag', '+ 15 % heißt · 1,15. − 15 % heißt · 0,85.'],
    ['Rückwärts', '36 sind 15 %? Dann sind 5 % = 12 und 100 % = **240**.'], ['Zweimal ist nicht einmal', '+ 20 %, dann − 20 % ergibt 1,2 · 0,8 = 0,96, also **4 % weniger**.']] },
  { id: 'zehner', name: 'Zehnerpotenzen', sub: 'Exponenten und Einheiten', hue: 305, icon: 'bolt', tricks: [
    ['Mal: Exponenten addieren', '10^3^ · 10^4^ = 10^7^'], ['Geteilt: Exponenten abziehen', '10^5^ : 10^−2^ = 10^7^'], ['Komma schieben', '0,00032: Das Komma wandert vier Stellen nach rechts, also 3,2 · 10^−4^'],
    ['Vorfaktoren getrennt', '(6 · 10^5^) · (4 · 10^−3^) = 24 · 10^2^ = 2,4 · 10^3^'], ['Einheitenleiter', 'k → 1 → m → µ → n: jede Stufe ist ein Faktor 1000.']] },
  { id: 'schaetzen', name: 'Überschlagen', sub: 'Runden und die richtige Größe treffen', hue: 75, icon: 'wave', tricks: [
    ['Gegensinnig runden', 'Beim Malnehmen eine Zahl auf-, die andere abrunden: 19,8 · 5,1 ≈ 20 · 5 = **100**'], ['Gleichsinnig runden', 'Beim Teilen beide in dieselbe Richtung: 398 : 4,05 ≈ 400 : 4 = **100**'], ['Erst die Größenordnung', '0,049 · 612 ≈ 0,05 · 600 = **30**. Zähle die Nullen, bevor du die Ziffern rechnest.'], ['Antworten nutzen', 'Liegen die Antworten weit auseinander, reicht der Überschlag. Liegen sie dicht beieinander, rechne genau.']] },
  { id: 'mix', name: 'Alles gemischt', sub: 'Wie im Test: Du weißt nie, was kommt', hue: 350, icon: 'dice', tricks: [] },
];
export const CALC = Object.fromEntries(CALCS.map(c => [c.id, c])) as Record<CalcKind, CalcInfo>;

const n = (x: number) => fmt(x), pow = (e: number) => `10^${e < 0 ? `−${-e}` : e}^`, frac = (a: number, b: number) => `${a}/${b}`;
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const r6 = (x: number) => +x.toFixed(6);

const GEN: Record<Exclude<CalcKind, 'mix'>, ((r: Rng) => Calc)[]> = {
  mal: [
    r => { const a = r.int(12, 19), b = r.int(3, 9); return r.chance(.6) ? { q: `${a} · ${b}`, a: a * b, trick: `10 · ${b} + ${a - 10} · ${b} = ${10 * b} + ${(a - 10) * b} = ${a * b}` } : { q: `${a * b} : ${b}`, a, trick: `10 · ${b} = ${10 * b}, bleiben ${(a - 10) * b}. Das sind ${a - 10} · ${b}, zusammen ${a}` }; },
    r => { const k = r.pick([5, 25, 50, 99, 11]), b = k === 25 ? 4 * r.int(3, 16) : k === 99 ? r.int(6, 18) : k === 11 ? r.int(12, 18) : 2 * r.int(9, 34), w = k * b; return { q: `${b} · ${k}`, a: w, trick: k === 5 ? `${b} · 10 = ${n(b * 10)}, davon die Hälfte: ${n(w)}` : k === 25 ? `${b} · 100 = ${n(b * 100)}, davon ein Viertel: ${n(w)}` : k === 50 ? `${b} · 100 = ${n(b * 100)}, davon die Hälfte: ${n(w)}` : k === 99 ? `${b} · 100 − ${b} = ${n(w)}` : `${b} · 10 + ${b} = ${n(w)}` }; },
    r => { if (r.chance(.45)) { const m = 10 * r.int(2, 6), d = r.int(1, 3); return { q: `${m - d} · ${m + d}`, a: m * m - d * d, trick: `${m}² − ${d}² = ${n(m * m)} − ${d * d} = ${n(m * m - d * d)}` }; } const a = r.int(13, 29), b = r.int(11, 19), t = Math.floor(a / 10) * 10; return a % 10 ? { q: `${a} · ${b}`, a: a * b, trick: `${t} · ${b} + ${a - t} · ${b} = ${t * b} + ${(a - t) * b} = ${a * b}` } : { q: `${a} · ${b}`, a: a * b, trick: `${a / 10} · ${b} · 10 = ${n(a * b)}` }; },
    r => { if (r.chance(.5)) { const a = r.int(3, 12), b = r.int(3, 9); return { q: `${n(a / 10)} · ${n(b / 10)}`, a: r6(a * b / 100), trick: `${a} · ${b} = ${a * b}, dann zwei Stellen nach links: ${n(r6(a * b / 100))}` }; } const b = r.pick([5, 20, 25, 50]), a = r.int(13, 48), w = a * b; return { q: `${n(w)} : ${b}`, a, trick: b === 5 ? `${n(w)} · 2 = ${n(w * 2)}, dann durch 10: ${a}` : b === 20 ? `${n(w)} : 2 = ${n(w / 2)}, dann durch 10: ${a}` : b === 25 ? `${n(w)} · 4 = ${n(w * 4)}, dann durch 100: ${a}` : `${n(w)} · 2 = ${n(w * 2)}, dann durch 100: ${a}` }; },
  ],
  bruch: [
    r => { const b = r.pick([3, 4, 5, 6, 8]), a = r.int(2, b - 1), k = r.int(3, 12); if (gcd(a, b) > 1) return { q: `1/${b} von ${b * k}`, a: k, trick: `${b * k} : ${b} = ${k}` }; return { q: `${frac(a, b)} von ${b * k}`, a: a * k, trick: `${b * k} : ${b} = ${k}, mal ${a} = ${a * k}` }; },
    r => { const b = r.pick([4, 5, 8, 20, 25]), a = r.pick([1, 2, 3, 4, 7, 9, 11].filter(x => x < b && gcd(x, b) === 1)), w = r6(a / b); return { q: `${frac(a, b)} als Dezimalzahl`, a: w, trick: b === 8 ? `1/8 = 0,125${a > 1 ? `, mal ${a} = ${n(w)}` : ''}` : `Erweitern auf Hundertstel: ${a * (100 / b)}/100 = ${n(w)}` }; },
    r => { const [b, d] = r.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8]]), l = b * d / gcd(b, d), a = r.pick([1, 2, 3, 5].filter(x => x < b && gcd(x, b) === 1)), c = r.pick([1, 2, 3, 5].filter(x => x < d && gcd(x, d) === 1)), w = a * (l / b) + c * (l / d); return { q: `${frac(a, b)} + ${frac(c, d)} = ?/${l}`, a: w, trick: `${a * (l / b)}/${l} + ${c * (l / d)}/${l} = ${w}/${l}` }; },
    r => { if (r.chance(.5)) { const [x, y, z] = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [20, 30, 12], [5, 20, 4], [8, 24, 6], [12, 24, 8], [30, 60, 20], [10, 40, 8]]); return { q: `1/${x} + 1/${y} = 1/?`, a: z, trick: `Produkt durch Summe: ${x} · ${y} : ${x + y} = ${n(x * y)} : ${x + y} = ${z}` }; } const [a, b, c, d] = r.pick([[2, 3, 4, 9], [3, 4, 3, 8], [3, 5, 3, 10], [5, 6, 5, 12], [1, 2, 1, 8], [3, 4, 1, 8], [2, 3, 1, 6], [9, 10, 3, 5], [4, 5, 2, 15], [7, 8, 7, 2]]), w = r6(a * d / (b * c)); return { q: `${frac(a, b)} : ${frac(c, d)}`, a: w, trick: `Mal Kehrwert: ${frac(a, b)} · ${frac(d, c)} = ${a * d}/${b * c} = ${n(w)}` }; },
  ],
  prozent: [
    r => { const p = r.pick([10, 20, 25, 50, 5]), b = p === 25 ? 4 * r.int(3, 30) : p === 5 ? 20 * r.int(2, 15) : 10 * r.int(3, 45), w = r6(p * b / 100); return { q: `${p} % von ${b}`, a: w, trick: p === 10 ? `Komma eine Stelle nach links: ${n(w)}` : p === 20 ? `10 % = ${n(b / 10)}, verdoppelt ${n(w)}` : p === 25 ? `Ein Viertel: ${b} : 4 = ${n(w)}` : p === 50 ? `Die Hälfte: ${n(w)}` : `10 % = ${n(b / 10)}, davon die Hälfte ${n(w)}` }; },
    r => { const p = r.pick([15, 35, 12, 30, 45, 60, 75]), b = 20 * r.int(2, 20), w = r6(p * b / 100), t = Math.floor(p / 10) * 10; return { q: `${p} % von ${b}`, a: w, trick: p === 75 ? `Ein Viertel ist ${n(b / 4)}, mal 3 = ${n(w)}` : p === t ? `10 % = ${n(b / 10)}, mal ${p / 10} = ${n(w)}` : `${t} % = ${n(r6(t * b / 100))} und ${p - t} % = ${n(r6((p - t) * b / 100))}, zusammen ${n(w)}` }; },
    r => { const up = r.chance(.5), p = r.pick([5, 10, 15, 20, 25, 30]), b = 20 * r.int(2, 24), d = r6(p * b / 100), w = up ? b + d : b - d; return { q: `${b} ${up ? '+' : '−'} ${p} %`, a: w, trick: `${p} % von ${b} = ${n(d)}, also ${b} ${up ? '+' : '−'} ${n(d)} = ${n(w)}` }; },
    r => { if (r.chance(.35)) { const p = r.pick([10, 20, 30, 40, 50]); return { q: `+ ${p} %, dann − ${p} %: Um wie viel % kleiner?`, a: p * p / 100, trick: `${n(1 + p / 100)} · ${n(1 - p / 100)} = ${n(r6(1 - p * p / 1e4))}, also ${n(p * p / 100)} % kleiner` }; } const p = r.pick([5, 15, 20, 25, 30, 40, 60]), g = 20 * r.int(2, 20), w = r6(p * g / 100); return { q: `${n(w)} sind ${p} % von ?`, a: g, trick: p === 25 ? `Mal 4: ${n(w)} · 4 = ${g}` : p === 5 ? `Mal 20: ${n(w)} · 20 = ${g}` : p === 20 ? `Mal 5: ${n(w)} · 5 = ${g}` : p === 15 ? `5 % = ${n(r6(w / 3))}, mal 20 = ${g}` : `10 % = ${n(r6(w / p * 10))}, mal 10 = ${g}` }; },
  ],
  zehner: [
    r => { const a = r.int(2, 9), b = r.int(2, 8); return r.chance(.5) ? { q: `${pow(a)} · ${pow(b)} = 10^?^`, a: a + b, neg: true, trick: `Addieren: ${a} + ${b} = ${a + b}` } : { q: `${pow(a)} : ${pow(b)} = 10^?^`, a: a - b, neg: true, trick: `Abziehen: ${a} − ${b} = ${n(a - b)}` }; },
    r => { if (r.chance(.4)) { const a = r.int(2, 6) * r.pick([1, -1]), b = r.int(2, 4); return { q: `(${pow(a)})^${b}^ = 10^?^`, a: a * b, neg: true, trick: `Potenz von Potenz: malnehmen, ${n(a)} · ${b} = ${n(a * b)}` }; } const a = r.int(-6, 7), b = -r.int(2, 6); return r.chance(.5) ? { q: `${pow(a)} : ${pow(b)} = 10^?^`, a: a - b, neg: true, trick: `${n(a)} − (${n(b)}) = ${n(a - b)}` } : { q: `${pow(a)} · ${pow(b)} = 10^?^`, a: a + b, neg: true, trick: `${n(a)} + (${n(b)}) = ${n(a + b)}` }; },
    r => { if (r.chance(.5)) { const m = r.pick([1.5, 2.4, 3.2, 4.5, 6.8, 7.1]), e = r.pick([-6, -5, -4, -3, -2, 3, 4, 5, 6]), v = m * 10 ** e; return { q: `${v >= 1 ? n(Math.round(v)) : fmt(+v.toFixed(9), 9)} = ${n(m)} · 10^?^`, a: e, neg: true, trick: `Das Komma wandert ${Math.abs(e)} Stellen nach ${e > 0 ? 'links, also plus' : 'rechts, also minus'}` }; } const [u, v, f] = r.pick<[string, string, number]>([['km', 'm', 1000], ['m', 'cm', 100], ['L', 'mL', 1000], ['g', 'mg', 1000], ['mg', 'µg', 1000], ['µm', 'nm', 1000], ['h', 'min', 60], ['kJ', 'J', 1000]]), k = r.pick([.04, .25, .3, .5, 1.5, 2.5, 3.2, 4]); return { q: `${n(k)} ${u} = ? ${v}`, a: r6(k * f), trick: `1 ${u} = ${n(f)} ${v}, also ${n(k)} · ${n(f)} = ${n(r6(k * f))}` }; },
    r => { const e = r.int(3, 8), g = -r.int(2, 6); if (r.chance(.5)) { const [a, b] = r.pick([[6, 4], [5, 5], [8, 3], [3, 7], [9, 2], [4, 8]]), w = a * b; return { q: `(${a} · ${pow(e)}) · (${b} · ${pow(g)}) = ${n(w / 10)} · 10^?^`, a: e + g + 1, neg: true, trick: `${a} · ${b} = ${w} = ${n(w / 10)} · 10, also ${e} + (${n(g)}) + 1 = ${n(e + g + 1)}` }; } const [a, b] = r.pick([[8, 2], [9, 3], [6, 4], [7, 2], [5, 4]]); return { q: `(${a} · ${pow(g)}) : (${b} · ${pow(e)}) = ${n(a / b)} · 10^?^`, a: g - e, neg: true, trick: `${n(g)} − ${e} = ${n(g - e)}` }; },
  ],
  schaetzen: [
    r => { const a = 10 * r.int(2, 9), b = r.int(3, 9); return est(r, r6(a + r.pick([-.3, -.2, .2, .3])), r6(b + r.pick([-.1, .1])), a, b, '·'); },
    r => { const b = r.int(3, 9), k = 10 * r.int(4, 12), a = b * k, s = r.pick([1, -1]); return est(r, a + s * r.int(2, Math.max(3, Math.round(a * .012))), r6(b + s * r.pick([.05, .1])), a, b, ':'); },
    r => { const b = r.pick([2, 4, 5]), a = b * r.int(2, 6), c = 10 * r.int(1, 4), x = r6(a - .1), y = r6(c + .2), z = r6(b + r.pick([-.05, .05])), w = a * c / b; return pickOpts(r, { q: `(${n(x)} · ${n(y)}) : ${n(z)}`, a: w, trick: `${a} · ${c} : ${b} = ${n(w)}` }, x * y / z); },
    r => { if (r.chance(.4)) { const s = r.int(5, 19), v = s * s + r.pick([-2, -1, 1, 2]); return pickOpts(r, { q: `√${v}`, a: s, trick: `${s}² = ${s * s}, also knapp ${v > s * s ? 'über' : 'unter'} ${s}` }, Math.sqrt(v), true); } const k = r.pick([.05, .02, .03, .04]), b = 100 * r.int(3, 9); return est(r, r6(k + r.pick([-.001, .001])), b + r.int(-9, 12), k, b, '·'); },
  ],
};
function est(r: Rng, x: number, y: number, a: number, b: number, op: '·' | ':'): Calc {
  const w = r6(op === '·' ? a * b : a / b), exact = op === '·' ? x * y : x / y;
  return pickOpts(r, { q: `${n(x)} ${op} ${n(y)}`, a: w, trick: `${n(a)} ${op} ${n(b)} = ${n(w)}` }, exact);
}
/** Vier Antworten, deren Abstand groß genug zum Überschlagen ist */
function pickOpts(r: Rng, c: Omit<Calc, 'opts'>, exact: number, near = false): Calc {
  const fs = near ? r.sample([.72, 1.3, 1.55, .5], 3) : [r.pick([10, .1]), ...r.sample([.5, .65, 1.4, 1.7, 2], 2)], seen = new Set([c.a]);
  for (const f of fs) { let v = c.a * f; const d = 10 ** (Math.floor(Math.log10(v)) - 1); v = r6(near ? Math.round(v) : Math.round(v / d) * d); while (seen.has(v) || Math.abs(v / exact - 1) < .2) v = r6(v * 1.5); seen.add(v); }
  return { ...c, opts: [...seen].sort((x, y) => x - y) };
}
export const LEVELS = 4;
export function makeCalc(kind: CalcKind, level: number, seed: number): Calc {
  const r = new Rng(seed * 7 + level), k = kind === 'mix' ? r.pick(['mal', 'bruch', 'prozent', 'zehner', 'schaetzen'] as const) : kind;
  return GEN[k][Math.max(1, Math.min(LEVELS, level)) - 1](r);
}
/** Liest eine getippte Zahl („−3,5“) */
export const typed = (s: string) => { const v = s.replace('−', '-').replace(',', '.'); return /^-?\d+(\.\d*)?$/.test(v) ? Number(v) : NaN; };
export const hits = (s: string, a: number) => Math.abs(typed(s) - a) < 1e-9;
/** So viele Zeichen hat die richtige Eingabe – erst dann gilt eine falsche Zahl als Fehler */
export const width = (a: number) => fmt(a).replace(/[.\s\u202f\u00a0]/g, '').length;
