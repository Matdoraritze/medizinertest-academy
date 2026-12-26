import { personTasks } from '../content/fakten';
import { textBlock, TEXTS } from '../content/text';
import { Rng } from '../lib/rng';
import { AREA, EXAM_AREAS } from './areas';
import { getTask, pickTasks } from './tasks';
import type { AreaId, Diff } from './types';

export type Section =
  | { kind: 'tasks'; area: AreaId; ids: string[]; secs: number }
  | { kind: 'persons'; seed: number; n: number; secs: number }
  | { kind: 'break'; secs: number };
export type ExamKind = 'full' | 'vormittag' | 'nachmittag' | 'kompakt' | 'check' | 'single';
export interface ExamInfo { kind: ExamKind; area?: AreaId; title: string; sub: string; mins: number; n: number }
export interface Exam {
  id: string; kind: ExamKind; area?: AreaId; title: string; sections: Section[];
  started: number; day: string; finished?: number;
  cur: number; left: number; intro: boolean;
  /** Antworten, Markierungen, Bearbeitungszeit – Schlüssel „Abschnitt:Aufgabe“ */
  ans: Record<string, number>; mark: Record<string, boolean>; time: Record<string, number>; used: number[];
  score?: ExamScore;
  /** Papiermodus: angekreuzt wird auf dem ausgedruckten Bogen, übertragen vor der Pause und am Ende */
  paper?: boolean; xfer?: boolean;
}
export interface ExamScore { ok: number; n: number; share: number; areas: { area: AreaId; ok: number; n: number; open: number; secs: number; budget: number }[] }

/** Schwierigkeitsmischung: etwa ein Viertel leicht, die Hälfte mittel, ein Viertel schwer – leicht nach schwer wie im Test */
const mix = (n: number): Diff[] => Array.from({ length: n }, (_, i) => (i < n * .27 ? 1 : i < n * .75 ? 2 : 3));
type Part = [AreaId, number, number] | 'pause' | ['persons', number, number];
const FULL: Part[] = [['natwi', 40, 60], ['mednat', 20, 50], ['quanti', 20, 50], 'pause', ['persons', 15, 6], ['text', 20, 50], ['fakten', 20, 7], ['diagramme', 20, 50], ['arith', 16, 25]];
const PARTS: Record<Exclude<ExamKind, 'single'>, Part[]> = {
  full: FULL, vormittag: FULL.slice(0, 3), nachmittag: FULL.slice(4),
  kompakt: [['natwi', 12, 18], ['mednat', 5, 12.5], ['quanti', 5, 12.5], ['persons', 9, 3.5], ['text', 5, 12.5], ['fakten', 9, 3.25], ['diagramme', 5, 12.5], ['arith', 5, 7.75]],
  check: [['natwi', 6, 9], ['mednat', 2, 5], ['quanti', 2, 5], ['diagramme', 2, 5], ['arith', 3, 5]],
};
const count = (ps: Part[]) => ps.reduce((s, p) => s + (p === 'pause' || p[0] === 'persons' ? 0 : p[1]), 0);
const mins = (ps: Part[]) => ps.reduce((s, p) => s + (p === 'pause' ? 0 : p[2]), 0);
export const EXAMS: ExamInfo[] = [
  { kind: 'full', title: 'Volle Simulation', sub: 'Alle sieben Untertests in Originallänge, mit Mittagspause' },
  { kind: 'kompakt', title: 'Kompakt', sub: 'Alle Untertests im gleichen Verhältnis, etwa ein Viertel der Länge' },
  { kind: 'vormittag', title: 'Vormittag', sub: 'Naturwissenschaften, Grundverständnis, Quanti in voller Länge' },
  { kind: 'nachmittag', title: 'Nachmittag', sub: 'Fakten, Text, Diagramme, Arithmetik in voller Länge' },
  { kind: 'check', title: 'Standortcheck', sub: 'Kurzer Einstieg: Wo stehst du gerade?' },
].map(e => ({ ...e, kind: e.kind as ExamKind, mins: Math.round(mins(PARTS[e.kind as 'full'])), n: count(PARTS[e.kind as 'full']) }));
export const singleInfo = (a: AreaId): ExamInfo => ({ kind: 'single', area: a, title: AREA[a].name, sub: a === 'fakten' ? 'Einprägen, Störaufgaben, Abfrage' : 'Einzelner Untertest in Originallänge', mins: AREA[a].mins + (a === 'fakten' ? 12 : 0), n: AREA[a].n });

export function buildExam(info: { kind: ExamKind; area?: AreaId }, day: string, now: number, seed: number, recent: Map<string, number>, lastTexts: string[] = []): Exam {
  const r = new Rng(seed), pseed = r.int(1, 9_000_000);
  const parts: Part[] = info.kind !== 'single' ? PARTS[info.kind] : info.area === 'fakten' ? [['persons', 15, 6], ['arith', 4, 6], ['fakten', 20, 7]] : [[info.area!, AREA[info.area!].n, AREA[info.area!].mins]];
  const persons = parts.find(p => p !== 'pause' && p[0] === 'persons') as ['persons', number, number] | undefined;
  const sections: Section[] = parts.map(p => {
    if (p === 'pause') return { kind: 'break', secs: 3600 };
    const [a, n, m] = p, secs = Math.round(m * 60);
    if (a === 'persons') return { kind: 'persons', seed: pseed, n, secs };
    let ids: string[];
    if (a === 'text') {
      const fresh = r.shuffle(TEXTS).sort((x, y) => lastTexts.indexOf(x) - lastTexts.indexOf(y));
      ids = textBlock(r, fresh.slice(0, Math.max(n / 5, 1)), n / 5).map(s => (s.t === 'task' ? s.task.id : ''));
    } else if (a === 'fakten') ids = personTasks(pseed, persons![1], n, r).map(s => (s.t === 'task' ? s.task.id : ''));
    else ids = pickTasks(a, { diffs: mix(n), recent, r }).map(t => t.id);
    return { kind: 'tasks', area: a, ids, secs };
  });
  const title = info.kind === 'single' ? AREA[info.area!].name : EXAMS.find(e => e.kind === info.kind)!.title;
  return { id: `${day}-${now.toString(36)}`, kind: info.kind, area: info.area, title, sections, started: now, day, cur: 0, left: secsOf(sections[0]), intro: true, ans: {}, mark: {}, time: {}, used: [] };
}
/** Aufgabengruppen, die auf dem gerade abgegebenen Bogen stehen: alles seit der letzten Pause */
export const sheetSections = (e: Exam): number[] => { const out: number[] = []; for (let i = e.cur; i >= 0 && e.sections[i].kind !== 'break'; i--) if (e.sections[i].kind === 'tasks') out.unshift(i); return out; };
/** Ende eines Bogens: vor der Pause oder nach dem letzten Teil */
export const sheetEnds = (e: Exam) => e.cur + 1 >= e.sections.length || e.sections[e.cur + 1].kind === 'break';
export const PAPER: ExamKind[] = ['full', 'vormittag', 'nachmittag'];
export const secsOf = (s: Section) => s.secs;
/** Verbleibende Zeit einer laufenden Simulation in Sekunden */
export const restSecs = (e: Exam) => Math.max(0, e.left) + e.sections.slice(e.cur + 1).reduce((n, s) => n + secsOf(s), 0);
export const sectionTitle = (s: Section) => s.kind === 'break' ? 'Mittagspause' : s.kind === 'persons' ? 'Fakten lernen – Einprägen' : s.area === 'fakten' ? 'Fakten lernen – Abfrage' : AREA[s.area].name;

export function scoreExam(e: Exam): ExamScore {
  const areas = new Map<AreaId, ExamScore['areas'][number]>();
  e.sections.forEach((s, i) => {
    if (s.kind !== 'tasks' || (e.kind === 'single' && s.area !== e.area)) return;
    const v = areas.get(s.area) ?? { area: s.area, ok: 0, n: 0, open: 0, secs: 0, budget: 0 };
    s.ids.forEach((id, j) => { const a = e.ans[`${i}:${j}`]; v.n++; if (a === undefined) v.open++; else if (a === getTask(id).answer) v.ok++; });
    v.secs += e.used[i] ?? 0; v.budget += s.secs; areas.set(s.area, v);
  });
  const list = EXAM_AREAS.map(a => areas.get(a.id)).filter(v => !!v).concat([...areas.values()].filter(v => !AREA[v.area].exam));
  const ok = list.reduce((s, a) => s + a.ok, 0), n = list.reduce((s, a) => s + a.n, 0);
  return { ok, n, share: n ? ok / n : 0, areas: list };
}
