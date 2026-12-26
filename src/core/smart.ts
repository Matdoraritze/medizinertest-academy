import { CONTENT } from '../content';
import { TEXTS, textBlock } from '../content/text';
import { newSeed, Rng } from '../lib/rng';
import { AREA, EXAM_AREAS } from './areas';
import { bestLesson, fading, isPassed, masteryNow } from './engine';
import { skillKey, type Attempt, type Profile, type ReviewItem } from './model';
import { NEEDS_MEMO } from './rounds';
import { getTask, hasTask, pickTasks, templates } from './tasks';
import type { AreaId, Diff, Lesson, Step, Task } from './types';

const wrap = (task: Task): Step => ({ t: 'task', task });
/** Übbare Prüfungsbereiche ohne lange Texte und Merkphasen */
export const QUICK: AreaId[] = EXAM_AREAS.map(a => a.id).filter(a => !NEEDS_MEMO.includes(a) && a !== 'text');

/* ── „Ich habe 10 Minuten“ ── */
/** Eigenes Tempo: gebrauchte Zeit geteilt durch Prüfungszeit, aus den letzten Antworten. Ohne Daten gilt .8. */
export function tempoOf(attempts: Attempt[], a: AreaId): number {
  const xs = attempts.filter(x => x.area === a && x.secs > 2).slice(-40).map(x => Math.min(2, x.secs / x.budget)); if (xs.length < 5) return .8;
  return Math.max(.25, Math.min(1.4, xs.reduce((s, x) => s + x, 0) / xs.length));
}
/** Lesen der Rückmeldung nach jeder Antwort, in Sekunden */
const PAUSE = 14;
export interface Part { k: 'fehler' | 'riff' | 'schwach' | 'neu' | 'text'; n: number; title: string; why: string }
export interface TimePlan { steps: Step[]; parts: Part[]; secs: number }
export const names = (xs: string[], max = 3) => { const l = xs.slice(0, max); return `${l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` : l[0] ?? ''}`; };
/** Stellt eine Runde zusammen, die in die Zeit passt: erst fällige Fehler, dann Verblassendes, dann die größten Lücken. Ein Vorrat hängt hintendran, falls es schneller geht. */
export function timePlan(p: Profile, day: string, mins: number, due: ReviewItem[], attempts: Attempt[], recent: Map<string, number>, seed = newSeed()): TimePlan {
  const r = new Rng(seed), total = mins * 60, tempo = new Map(EXAM_AREAS.map(a => [a.id, tempoOf(attempts, a.id)])), cost = (t: Task) => t.secs * (tempo.get(t.area) ?? .8) + PAUSE, used = new Set<string>(); let left = total;
  const main: Task[][] = [], extra: Task[] = [], parts: Part[] = [];
  /** nimmt Aufgaben, bis der Anteil verbraucht ist; mindestens eine */
  const take = (list: Task[], share: number, k: Part['k'], title: (t: Task[]) => string, why: string) => { let room = Math.min(left, total * share); const got: Task[] = []; for (const t of list) { if (used.has(t.tpl)) continue; const c = cost(t); if (c > room + (got.length ? 8 : 40) || c > left + 20) { extra.push(t); continue; } got.push(t); used.add(t.tpl); room -= c; left -= c; } if (got.length) { main.push(got); parts.push({ k, n: got.length, title: title(got), why }); } };
  const err = due.filter(d => hasTask(d.id) && d.area !== 'text').slice(0, 20).map(d => getTask(d.id));
  if (err.length) take(err, .45, 'fehler', g => (g.length === 1 ? 'Ein alter Fehler' : `${g.length} alte Fehler`), 'Heute fällig. Jetzt wiederholt, bleiben sie am längsten.');
  const fade = fading(p, day).filter(c => QUICK.includes(c.area)).slice(0, 5);
  if (fade.length) take([0, 1].flatMap(() => fade.flatMap(c => pickTasks(c.area, { skills: [c.skill], diffs: [c.m < .5 ? 1 : 2], recent, r, avoid: used }))), .35, 'riff', g => names([...new Set(g.map(t => CONTENT[t.area].skills[t.skill]))]), 'Verblasst gerade in deinem Riff.');
  // Lange Runde: ein Textblock gehört dazu, wenn noch Luft ist
  if (mins >= 30 && left > 420) { const b = textBlock(r, TEXTS, 1).flatMap(s => (s.t === 'task' ? [s.task] : [])), c = b.reduce((s, t) => s + cost(t), 0); if (b.length && c < left) { main.push(b); left -= c; parts.push({ k: 'text', n: b.length, title: 'Ein Text mit Fragen', why: 'Dafür braucht man Zeit am Stück, und die hast du heute.' }); } }
  // Lücken: Gewicht im Test mal das, was noch fehlt
  const weak = QUICK.flatMap(a => Object.keys(CONTENT[a].skills).map(k => ({ a, k, s: p.skills[skillKey(a, k)] }))).filter(x => x.s?.n && !fade.some(c => c.area === x.a && c.skill === x.k)).map(x => { const m = masteryNow(x.s, day); return { ...x, m, g: AREA[x.a].n / Object.keys(CONTENT[x.a].skills).length * (1.05 - m) }; }).filter(x => x.m < .8).sort((x, y) => y.g - x.g).slice(0, 6);
  const wide = weak.slice(0, mins < 15 ? 3 : 6), diffOf = (m: number): Diff => (m < .4 ? 1 : m < .7 ? 2 : 3);
  if (wide.length) take([0, 1, 2].flatMap(i => wide.flatMap(x => pickTasks(x.a, { skills: [x.k], diffs: [Math.max(1, Math.min(3, diffOf(x.m) + (i === 2 ? 1 : 0))) as Diff], recent, r, avoid: used }))), 1, 'schwach', g => names([...new Set(g.map(t => CONTENT[t.area].skills[t.skill]))]), 'Hier bringt dir jede Aufgabe gerade am meisten.');
  // Noch Platz oder noch keine Daten: Grundlagen der nächsten Lektionen
  const next = r.shuffle(QUICK).map(a => ({ a, l: bestLesson(p, a)?.lesson })).flatMap(x => (x.l ? x.l.skills.map(k => ({ a: x.a, k })) : Object.keys(CONTENT[x.a].skills).map(k => ({ a: x.a, k })))).slice(0, 12);
  if (left > 45) take([0, 1, 2].flatMap(i => next.flatMap(x => pickTasks(x.a, { skills: [x.k], diffs: [i ? 2 : 1], recent, r, avoid: used }))), 1, 'neu', g => (parts.length ? `${g.length} gemischte Aufgaben` : 'Grundlagen aus allen Bereichen'), parts.length ? 'Füllt die Zeit mit dem, was auf deinem Pfad als Nächstes kommt.' : 'Damit ich sehe, was du schon kannst.');
  // Verschränkt statt geblockt: reihum aus jedem Teil, Texte bleiben zusammen am Ende
  const texts = main.filter(l => l[0].area === 'text').flat(), rest = main.filter(l => l[0].area !== 'text'), out: Task[] = []; for (let i = 0; out.length < rest.reduce((s, l) => s + l.length, 0); i++) rest.forEach(l => { if (l[i]) out.push(l[i]); });
  const spare = extra.filter(t => !used.has(t.tpl)).filter((t, i, l) => l.findIndex(x => x.tpl === t.tpl) === i).slice(0, 12);
  return { steps: [...out, ...texts, ...spare].map(wrap), parts, secs: total };
}

/* ── Einstufung ── */
export interface Block { id: string; title: string; sub: string; icon: string; skills: [AreaId, string][] }
const nat = (s: string): [AreaId, string][] => s.split(' ').map(k => ['natwi', k]), all = (a: AreaId): [AreaId, string][] => Object.keys(CONTENT[a].skills).map(k => [a, k]);
export const BLOCKS: Block[] = [
  { id: 'bio', title: 'Biologie', sub: 'Zelle, Genetik, Körper', icon: 'sprout', skills: nat('zelle genetik molgen gentechnik evolution stoff nerven sinne') },
  { id: 'chemie', title: 'Chemie', sub: 'Atome, Reaktionen, Säuren', icon: 'natwi', skills: nat('atombau huelle reaktion saeure phasen organik') },
  { id: 'physik', title: 'Physik und Mathe', sub: 'Mechanik, Strom, Wellen, Statistik', icon: 'wave', skills: nat('mathe geometrie mechanik bewegung elektro wellen') },
  { id: 'denken', title: 'Medizinisch denken', sub: 'Texte genau lesen, folgern', icon: 'mednat', skills: all('mednat') },
  { id: 'zahlen', title: 'Rechnen und Daten', sub: 'Quanti, Diagramme, Arithmetik', icon: 'diagramme', skills: [...all('quanti'), ...all('diagramme'), ...all('arith')] },
];
export type Level = 'sitzt' | 'wackelt' | 'luecke';
/** Eine Aufgabe je Thema. Wer sie löst, bekommt eine schwerere als Gegenprobe. */
export function probe(a: AreaId, k: string, hard: boolean, avoid: Set<string>, r: Rng): Task {
  const n = (d: Diff) => templates(a).filter(t => t.skill === k && t.diff === d && !avoid.has(t.id)).length, d: Diff = hard ? (n(3) ? 3 : 2) : n(2) > 1 || (n(2) && n(3)) ? 2 : 1;
  return pickTasks(a, { skills: [k], diffs: [d], avoid, r })[0];
}
export const levelFrom = (first: boolean, second?: boolean): Level => (!first ? 'luecke' : second ? 'sitzt' : 'wackelt');
/** Lektionen, deren Themen alle sicher sitzen. Abschlusstests und Mischlektionen bleiben. */
export function skippable(p: Profile, lv: Map<string, Level>): { area: AreaId; l: Lesson }[] {
  return QUICK.flatMap(a => CONTENT[a].lessons.filter(l => l.id !== 'boss' && l.skills.length > 0 && l.skills.length <= 2 && !isPassed(p, a, l.id) && l.skills.every(k => lv.get(skillKey(a, k)) === 'sitzt')).map(l => ({ area: a, l })));
}
export const blockDone = (p: Profile, id: string) => p.rec[`ort:${id}`] ?? 0;

/* ── Stresstraining ── */
export interface Stress { n: number; name: string; pace: number; vol: number; text: string }
export const STRESS: Stress[] = [
  { n: 1, name: 'Voller Saal', pace: 1, vol: .7, text: 'Prüfungszeit, dazu die Geräusche von 200 Menschen.' },
  { n: 2, name: 'Uhr im Nacken', pace: .85, vol: 1, text: '15 % weniger Zeit und ein unruhiger Saal.' },
  { n: 3, name: 'Härter als der Test', pace: .7, vol: 1.25, text: '30 % weniger Zeit. Wer das schafft, dem reicht die echte Zeit.' },
];
export const STRESS_PASS = .6;
const MIX: AreaId[] = ['natwi', 'natwi', 'natwi', 'natwi', 'mednat', 'mednat', 'quanti', 'quanti', 'diagramme', 'diagramme', 'arith', 'arith'];
export function stressSteps(p: Profile, day: string, recent: Map<string, number>, seed = newSeed()): Step[] {
  const r = new Rng(seed), per = new Map<AreaId, number>(); MIX.forEach(a => per.set(a, (per.get(a) ?? 0) + 1));
  // Geübte Themen zuerst: Gemessen wird der Druck, nicht fehlender Stoff
  const ts = [...per].flatMap(([a, n]) => { const known = Object.keys(CONTENT[a].skills).filter(k => masteryNow(p.skills[skillKey(a, k)], day) >= .4); return pickTasks(a, { ...(known.length >= 2 ? { skills: known } : {}), diffs: Array.from({ length: n }, (_, i) => (i % 3 === 2 ? 3 : i % 3 === 1 ? 2 : 1) as Diff), recent, r }); });
  return r.shuffle(ts).map(wrap);
}
/** Trefferquote ohne Druck in denselben Bereichen, aus den letzten 80 Antworten; null bei zu wenig Daten */
export function calmShare(attempts: Attempt[]): number | null { const xs = attempts.filter(a => MIX.includes(a.area) && ['free', 'lesson', 'review', 'daily', 'zeit'].includes(a.mode)).slice(-80); return xs.length < 20 ? null : xs.filter(x => x.ok).length / xs.length; }
