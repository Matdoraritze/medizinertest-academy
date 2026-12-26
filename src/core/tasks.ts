import { newSeed, Rng } from '../lib/rng';
import { AREA } from './areas';
import type { AreaId, Diff, Opt, Task, Template } from './types';

const byId = new Map<string, Template>();
const byArea = new Map<AreaId, Template[]>();

export function register(list: Template[]) {
  for (const t of list) {
    if (byId.has(t.id)) throw new Error(`Doppelte Aufgaben-ID: ${t.id}`);
    byId.set(t.id, t);
    (byArea.get(t.area) ?? byArea.set(t.area, []).get(t.area)!).push(t);
  }
}
export const templates = (area?: AreaId) => (area ? byArea.get(area) ?? [] : [...byId.values()]);
export const hasTask = (id: string) => byId.has(id.split('#')[0]);

/** Baut eine Aufgabe aus ihrer ID (vorlage#saat) – immer identisch. */
export function getTask(id: string): Task {
  const [tpl, s] = id.split('#');
  const t = byId.get(tpl);
  if (!t) throw new Error(`Unbekannte Aufgabe: ${id}`);
  const seed = Number(s) || 1, r = new Rng(seed);
  const d = t.make(r, t.diff);
  const right = typeof d.a === 'string' ? { t: d.a } : d.a;
  let options: Opt[] = [
    { ...right, ok: true },
    ...d.w.map(w => typeof w === 'string' ? { t: w, ok: false } : Array.isArray(w) ? { t: w[0], ok: false, why: w[1], trap: w[2] } : { ...w, ok: false }),
  ];
  if (d.keep) options.sort((a, b) => d.keep!.indexOf(a.t) - d.keep!.indexOf(b.t));
  else options = new Rng(seed * 7 + 13).shuffle(options);
  return {
    id, tpl, seed, area: t.area, skill: t.skill, diff: d.diff ?? t.diff, secs: d.secs ?? t.secs ?? AREA[t.area].secs,
    stem: d.q, ask: d.ask, figure: d.fig, statements: d.statements,
    options, answer: options.findIndex(o => o.ok), explain: d.ex, look: d.look,
  };
}

const sig = (t: Task) => t.stem + (t.ask ?? '') + JSON.stringify(t.figure ?? '') + (t.statements ? [...t.statements].sort().join() : '');

export interface PickOpts { /** nur Vorlagen genau dieser Stufen, auch wenn sie sich wiederholen */ exakt?: boolean; skills?: string[]; diffs: Diff[]; avoid?: Set<string>; recent?: Map<string, number>; r?: Rng }

/** Wählt Aufgaben passend zu Schwierigkeit und Fähigkeit; bevorzugt lange nicht gesehene Vorlagen. */
export function pickTasks(area: AreaId, o: PickOpts): Task[] {
  const r = o.r ?? new Rng(newSeed());
  const pool = templates(area).filter(t => (!o.skills?.length || o.skills.includes(t.skill)) && (!o.exakt || o.diffs.includes(t.diff)));
  const seen = new Set<string>(), used = new Map<string, number>(), out: Task[] = [], perSkill = new Map<string, number>();
  for (const d of o.diffs) {
    const cost = (t: Template) =>
      Math.abs(t.diff - d) * 6
      + (used.get(t.id) ?? 0) * (t.dynamic ? 14 : 60)
      + (o.avoid?.has(t.id) ? (t.dynamic ? 5 : 30) : 0)
      + (o.recent?.has(t.id) ? (t.dynamic ? 1.5 : 7) * (o.recent.get(t.id)!) : 0)
      + (perSkill.get(t.skill) ?? 0) * 1.2
      + r.next() * 4;
    let best: Template | undefined, bc = Infinity;
    for (const t of pool) { const c = cost(t); if (c < bc) { bc = c; best = t; } }
    if (!best) break;
    used.set(best.id, (used.get(best.id) ?? 0) + 1);
    perSkill.set(best.skill, (perSkill.get(best.skill) ?? 0) + 1);
    // gleiche Zahlenkombination in derselben Runde vermeiden
    let q = getTask(`${best.id}#${r.int(1, 999_999_999)}`);
    for (let i = 0; i < 24 && seen.has(sig(q)); i++) q = getTask(`${best.id}#${r.int(1, 999_999_999)}`);
    seen.add(sig(q)); out.push(q);
  }
  return out;
}

/** Aufgaben, die zu einem gemeinsamen Text gehören. */
export function groupsOf(area: AreaId, skills?: string[]): Map<string, Template[]> {
  const m = new Map<string, Template[]>();
  for (const t of templates(area)) {
    if (!t.group || (skills?.length && !skills.includes(t.group))) continue;
    (m.get(t.group) ?? m.set(t.group, []).get(t.group)!).push(t);
  }
  return m;
}
