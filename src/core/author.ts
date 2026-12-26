import type { AreaId, Diff, Draft, Mark, Template, Trap } from './types';
import type { Rng } from '../lib/rng';

type W = string | [string, string?, Trap?];

/** Werkzeuge zum Schreiben von Aufgaben eines Bereichs. */
export function author(area: AreaId) {
  const list: Template[] = [];
  let skill = '', group: string | undefined;
  const push = (id: string, diff: Diff, dynamic: boolean, make: Template['make'], secs?: number) =>
    list.push({ id: `${area}/${id}`, area, skill, diff, dynamic, make, secs, group });
  return {
    list,
    skill(s: string) { skill = s; group = undefined; },
    group(g?: string) { group = g; },
    /** feste Multiple-Choice-Aufgabe */
    mc(id: string, diff: Diff, q: string, a: string, w: W[], ex: string, more: Partial<Draft> = {}) {
      push(id, diff, false, () => ({ q, a, w, ex, ...more }), more.secs);
    },
    /** Aussagen-Aufgabe (I, II, III): Kombinationsantworten entstehen automatisch */
    st(id: string, diff: Diff, q: string, s: [string, boolean, string][], ex = '', more: Partial<Draft> = {}) {
      push(id, diff, false, r => statements(r, q, s, ex, more), more.secs);
    },
    /** Generator mit Zufallswerten */
    gen(id: string, diff: Diff, make: (r: Rng, diff: Diff) => Draft, secs?: number) { push(id, diff, true, make, secs); },
  };
}

const R = ['I', 'II', 'III', 'IV'];
function comboName(bits: number, n: number): string {
  const on = Array.from({ length: n }, (_, i) => i).filter(i => bits >> i & 1);
  if (!on.length) return 'Keine der Aussagen ist richtig.';
  if (on.length === n) return `Alle ${n === 3 ? 'drei' : n === 2 ? 'beiden' : 'vier'} Aussagen sind richtig.`;
  if (on.length === 1) return `Nur Aussage ${R[on[0]]} ist richtig.`;
  return `Nur die Aussagen ${on.slice(0, -1).map(i => R[i]).join(', ')} und ${R[on[on.length - 1]]} sind richtig.`;
}
const comboRank = (bits: number, n: number) => { let c = 0; for (let i = 0; i < n; i++) c += bits >> i & 1; return c === 0 ? 99 : c * 10 + bits; };

export function statements(r: Rng, q: string, s: [string, boolean, string, Mark[]?][], ex: string, more: Partial<Draft> = {}): Draft {
  const order = r.shuffle(s), n = order.length;
  const right = order.reduce((b, x, i) => b | (x[1] ? 1 << i : 0), 0);
  // Alternativen bevorzugt aus „fast richtigen“ Kombinationen – die Position der Lösung bleibt dabei zufällig
  const others = r.shuffle(Array.from({ length: 1 << n }, (_, b) => b).filter(b => b !== right)).sort((x, y) => bits(x ^ right) - bits(y ^ right));
  const lo = others.filter(b => comboRank(b, n) < comboRank(right, n)), hi = others.filter(b => comboRank(b, n) > comboRank(right, n));
  const t = r.int(Math.max(0, 4 - hi.length), Math.min(4, lo.length));
  const pick = [...lo.slice(0, t), ...hi.slice(0, 4 - t)];
  const all = [right, ...pick].sort((x, y) => comboRank(x, n) - comboRank(y, n));
  if (r.chance(.5)) all.reverse();
  return {
    q, ask: more.ask ?? 'Welche der Aussagen lassen sich aus den Informationen ableiten?',
    statements: order.map(x => x[0]),
    a: comboName(right, n),
    w: pick.map(b => {
      const i = order.findIndex((_, j) => (b ^ right) >> j & 1);
      const over = !!(b >> i & 1);
      return [comboName(b, n), `Aussage ${R[i]} ist ${over ? 'nicht ableitbar' : 'richtig'}: ${order[i][2]}`, over ? 'zuviel' : 'uebersehen'] as [string, string, Trap];
    }),
    keep: all.map(b => comboName(b, n)),
    ex: order.map((x, i) => `**${R[i]} – ${x[1] ? 'richtig' : 'falsch'}.** ${x[2]}`).join('\n') + (ex ? `\n\n${ex}` : ''),
    ...(order.some(x => x[3]?.length) ? { look: { steps: order.map((x, i) => ({ head: R[i], t: x[2], marks: x[3] ?? [], ok: x[1] })), note: ex || undefined } } : {}),
    ...more,
  };
}
function bits(b: number) { let c = 0; while (b) { c += b & 1; b >>= 1; } return c; }

/** Zahlenantworten: Fallen zuerst, dann Füllwerte – sortiert, mit zufälliger Position der Lösung. `lim` hält alle Antworten im sinnvollen Bereich. */
export function numeric(r: Rng, right: number, traps: [number, string, Trap?][], show: (n: number) => string, fill = [0.5, 0.75, 0.8, 1.2, 1.25, 1.5, 2, 0.6, 1.4, 1.75, 0.4, 2.5, 3], lim: { min?: number; max?: number } = {}): Pick<Draft, 'a' | 'w' | 'keep'> {
  const a = show(right), seen = new Set([a]), nil = (t: string) => /^0(?![,\d])/.test(t), free = (v: number) => { const t = show(v); return v >= (lim.min ?? 0) && v <= (lim.max ?? Infinity) && !seen.has(t) && !nil(t); }, target = r.int(0, 4);
  // zuerst typische Denkfehler, aber höchstens so viele kleinere/größere Werte, dass die Position der Lösung zufällig bleibt
  let below = target, above = 4 - target;
  const items: [number, string, string?, Trap?][] = [];
  for (const [v, why, trap] of r.shuffle(traps.filter(([v]) => Number.isFinite(v) && v > 0))) {
    const t = show(v);
    if (!free(v) || (v < right ? below : above) <= 0) continue;
    if (v < right) below--; else above--;
    seen.add(t); items.push([v, t, why, trap]);
  }
  // Füllwerte wirken wie echte Ergebnisse: ganze Lösung → ganze Füllwerte
  const whole = Number.isInteger(right) && right >= 5;
  const pool = r.shuffle(fill).map(f => whole ? Math.round(right * f) : right * f).filter(v => v > 0);
  while (items.length < 4) {
    const below = items.filter(x => x[0] < right).length;
    const wantBelow = below < target;
    let i = pool.findIndex(v => (v < right) === wantBelow && free(v));
    if (i < 0) i = pool.findIndex(free);
    if (i < 0) { pool.push(whole ? right + r.int(1, 9) : right * (lim.max ? r.float(.3, lim.max / right) : r.float(1.1, 4))); if (pool.length > 200) break; continue; }
    const v = pool.splice(i, 1)[0]; seen.add(show(v)); items.push([v, show(v)]);
  }
  const sorted = [...items.map(x => ({ v: x[0], t: x[1] })), { v: right, t: a }].sort((x, y) => x.v - y.v);
  return { a, w: items.map(x => [x[1], x[2], x[3]] as [string, string?, Trap?]), keep: sorted.map(x => x.t) };
}
