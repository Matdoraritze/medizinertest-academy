import { describe, expect, it } from 'vitest';
import { CALCS, hits, LEVELS, makeCalc, typed, width, type Calc } from '../src/core/calc';
import { fmt } from '../src/lib/format';

/** Unabhängiger Rechner: liest nur den angezeigten Text */
const num = (s: string) => Number(s.replace(/\./g, '').replace(',', '.').replace('−', '-'));
const N = '−?[\\d.]+(?:,\\d+)?', re = (s: string) => new RegExp(`^${s.replace(/#/g, `(${N})`)}$`);
const RULES: [RegExp, (...v: number[]) => number][] = [
  [re('# · #'), (a, b) => a * b], [re('# : #'), (a, b) => a / b], [re('#/# von #'), (a, b, c) => a / b * c], [re('#/# als Dezimalzahl'), (a, b) => a / b],
  [re('#/# \\+ #/# = \\?/#'), (a, b, c, d, l) => (a / b + c / d) * l], [re('1/# \\+ 1/# = 1/\\?'), (a, b) => 1 / (1 / a + 1 / b)], [re('#/# : #/#'), (a, b, c, d) => a / b / (c / d)],
  [re('# % von #'), (p, b) => p * b / 100], [re('# \\+ # %'), (b, p) => b * (1 + p / 100)], [re('# − # %'), (b, p) => b * (1 - p / 100)], [re('\\+ # %, dann − # %: Um wie viel % kleiner\\?'), (a, b) => 100 - (100 + a) * (100 - b) / 100], [re('# sind # % von \\?'), (w, p) => w / p * 100],
  [re('10\\^#\\^ · 10\\^#\\^ = 10\\^\\?\\^'), (a, b) => a + b], [re('10\\^#\\^ : 10\\^#\\^ = 10\\^\\?\\^'), (a, b) => a - b], [re('\\(10\\^#\\^\\)\\^#\\^ = 10\\^\\?\\^'), (a, b) => a * b], [re('# = # · 10\\^\\?\\^'), (v, m) => Math.round(Math.log10(v / m) * 1e6) / 1e6],
  [re('\\(# · 10\\^#\\^\\) · \\(# · 10\\^#\\^\\) = # · 10\\^\\?\\^'), (a, e, b, g, m) => Math.round(Math.log10(a * 10 ** e * b * 10 ** g / m) * 1e6) / 1e6], [re('\\(# · 10\\^#\\^\\) : \\(# · 10\\^#\\^\\) = # · 10\\^\\?\\^'), (a, e, b, g, m) => Math.round(Math.log10(a * 10 ** e / (b * 10 ** g) / m) * 1e6) / 1e6],
  [re('\\(# · #\\) : #'), (a, b, c) => a * b / c], [re('√#'), a => Math.sqrt(a)],
];
const UNIT: Record<string, number> = { km: 1e3, m: 1, cm: .01, L: 1, mL: .001, g: 1, mg: .001, 'µg': 1e-6, 'µm': 1e-6, nm: 1e-9, h: 60, min: 1, kJ: 1e3, J: 1 };
function solve(q: string): number {
  const u = /^(\S+) (\S+) = \? (\S+)$/.exec(q); if (u && UNIT[u[2]]) return num(u[1]) * UNIT[u[2]] / UNIT[u[3]];
  for (const [x, f] of RULES) { const m = x.exec(q); if (m) return f(...m.slice(1).map(num)); }
  throw new Error(`nicht lesbar: ${q}`);
}
const all = (f: (c: Calc, id: string) => void) => { for (const k of CALCS) for (let l = 1; l <= LEVELS; l++) for (let s = 1; s <= 260; s++) f(makeCalc(k.id, l, s * 31 + 7), `${k.id} ${l} ${s}`); };

describe('Kopfrechnen', () => {
  it('jede Lösung stimmt mit einem unabhängigen Rechner überein', () => {
    all((c, id) => { const v = solve(c.q); if (c.opts) { const near = [...c.opts].sort((a, b) => Math.abs(a - v) - Math.abs(b - v)); expect(near[0], `${id}: ${c.q}`).toBe(c.a); expect(Math.abs(c.a / v - 1), `${id}: ${c.q}`).toBeLessThan(.09); } else expect(Math.abs(v - c.a), `${id}: ${c.q} = ${c.a}, nicht ${v}`).toBeLessThan(1e-6 * Math.max(1, Math.abs(v))); });
  });
  it('Antworten beim Überschlagen liegen weit genug auseinander', () => {
    all((c, id) => { if (!c.opts) return; expect(c.opts.length, id).toBe(4); expect(new Set(c.opts.map(o => fmt(o))).size, id).toBe(4); c.opts.filter(o => o !== c.a).forEach(o => expect(Math.abs(o / solve(c.q) - 1), `${id}: ${c.q} ${o}`).toBeGreaterThanOrEqual(.19)); });
  });
  it('jede Zahl lässt sich auf dem Tastenfeld eintippen, der Tipp nennt das Ergebnis', () => {
    all((c, id) => { const t = fmt(c.a).replace(/\./g, ''); expect(hits(t, c.a), id).toBe(true); expect(t.length, id).toBe(width(c.a)); expect(width(c.a), id).toBeLessThanOrEqual(6); expect(c.neg || c.opts || c.a > 0, id).toBeTruthy(); expect(c.trick, id).not.toMatch(/NaN|undefined|--|−−/); if (!c.q.startsWith('√') && !/= [\d,.]+ · 10|wandert/.test(c.q + c.trick)) expect(c.trick.replace(/\./g, ''), `${id}: ${c.q}`).toContain(t); });
  });
  it('liest nur vollständige Zahlen', () => { expect(typed('−3,5')).toBe(-3.5); expect(typed('−')).toBeNaN(); expect(typed('')).toBeNaN(); expect(hits('0,', 0)).toBe(true); expect(hits('12', 120)).toBe(false); });
});
