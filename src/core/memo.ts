import { makePersons } from '../content/fakten';
import { ROUTES, THINGS } from '../content/merken';
import { Rng } from '../lib/rng';
import type { Profile } from './model';

export type PalaceKind = 'bilder' | 'frei' | 'patienten';
export interface PalaceInfo { id: PalaceKind; name: string; sub: string; n: number }
export const PALACES: PalaceInfo[] = [
  { id: 'bilder', name: 'Mit Bildideen', sub: '10 Dinge an 10 Orten, ich helfe dir', n: 10 },
  { id: 'frei', name: 'Mit eigenen Bildern', sub: '10 Dinge an 10 Orten, die Bilder erfindest du', n: 10 },
  { id: 'patienten', name: 'Fünf Patienten', sub: 'Name, Beruf und Diagnose wie im Test', n: 5 },
];
export const PALACE = Object.fromEntries(PALACES.map(p => [p.id, p])) as Record<PalaceKind, PalaceInfo>;
/** Eigene Route, leere Plätze füllt die Standardroute */
export const routeOf = (p: Pick<Profile, 'memo'>): string[] => ROUTES[0].stops.map((s, i) => p.memo.route[i]?.trim() || s);
export interface Place { stop: string; title: string; lines: string[]; image?: string }
export interface Recall { at: number; ask: string; opts: string[]; a: number }
export interface Palace { places: Place[]; recall: Recall[] }
export function makePalace(kind: PalaceKind, route: string[], seed: number): Palace {
  const r = new Rng(seed);
  if (kind === 'patienten') {
    const all = makePersons(r.int(1, 9_000_000), 15), jobs = new Set<string>(), P = Array.from({ length: 5 }, (_, g) => all.slice(g * 3, g * 3 + 3)).map(g => { const q = g.find(x => !jobs.has(x.diag)) ?? g[0]; jobs.add(q.diag); return q; }), stops = [0, 2, 4, 6, 9].map(i => route[i]);
    const ask = (at: number, q: string, f: (x: typeof P[number]) => string): Recall => { const o = r.shuffle([...new Set(P.map(f))]); return { at, ask: q, opts: o, a: o.indexOf(f(P[at])) }; }, name = (x: typeof P[number]) => `${x.sex === 'm' ? 'Herr' : 'Frau'} ${x.name}`;
    return { places: P.map((x, i) => ({ stop: stops[i], title: name(x), lines: [`ca. ${x.age} Jahre`, x.job, x.trait, x.diag] })), recall: P.flatMap((_, i) => [ask(i, 'Wer wartet hier?', name), ask(i, 'Welcher Beruf gehört dazu?', x => x.job), ask(i, 'Und welche Diagnose?', x => x.diag)]) };
  }
  const w = r.sample(THINGS, 14), pick = w.slice(0, 10), pool = r.shuffle(w.map(x => x[0]));
  return { places: pick.map(([t, img], i) => ({ stop: route[i], title: t, lines: [], ...(kind === 'bilder' ? { image: img } : {}) })), recall: pick.map(([t], i) => ({ at: i, ask: 'Was ist hier passiert?', opts: pool, a: pool.indexOf(t) })) };
}

/** Merk-Sprint: mehr Personen, weniger Zeit je Person. Im Test sind es 15 Personen zu je 24 Sekunden. */
export const SPRINT: { n: number; per: number }[] = [{ n: 6, per: 28 }, { n: 6, per: 22 }, { n: 9, per: 26 }, { n: 9, per: 22 }, { n: 12, per: 25 }, { n: 12, per: 21 }, { n: 15, per: 24 }, { n: 15, per: 20 }];
export const SPRINT_PASS = .75;
