import { lessonsOf } from '../content';
import { EXAM_AREAS } from './areas';
import { isPassed, studyPlan, type PlanWeek } from './engine';
import { lessonKey, type Profile } from './model';
import { addDays, diffDays, weekStart } from '../lib/date';

export interface Karte {
  all: number; done: number;
  /** Wochen seit dem Start, die älteste zuerst: Lektionen je Woche */
  past: { from: string; n: number }[];
  weeks: PlanWeek[];
  /** Lektionen vor (+) oder hinter (−) dem gleichmäßigen Weg vom ersten Tag bis zum Testtag; ohne Termin unbekannt */
  diff: number | null;
  /** Lottes Ort: Anteil am Vergangenen (z < 0: noch oberhalb von heute, −1 = Start) oder Woche ab heute mit Bruchteil */
  z: number;
}
/** Anteil der Zeit bis zum Test, nach dem alle Lektionen geschafft sein sollen. Der Rest gehört den Simulationen. */
export const LERNZEIT = .7;
export function karte(p: Profile, day: string): Karte {
  const list = EXAM_AREAS.flatMap(a => lessonsOf(a.id).map(l => ({ a: a.id, l: l.id }))), all = list.length, ok = list.filter(x => isPassed(p, x.a, x.l)), done = ok.length;
  const weeks = studyPlan(p, day), end = weeks[weeks.length - 1].to, start = p.created && p.created < day ? p.created : day, gone = diffDays(start, day), total = Math.max(1, diffDays(start, end));
  const past: Karte['past'] = []; if (gone >= 7) for (let w = weekStart(start); w < weekStart(day); w = addDays(w, 7)) past.push({ from: w, n: 0 });
  for (const x of ok) { const at = p.lessons[lessonKey(x.a, x.l)]?.at, w = at && past.find(q => q.from === weekStart(at)); if (w) w.n++; }
  const soll = Math.min(1, gone / (total * LERNZEIT)), ist = done / Math.max(1, all), termin = !!p.exam && p.exam > day;
  /* Wo auf der Zeitachse sollte der heutige Stand erreicht sein? Sind alle Lektionen geschafft, zählt nur noch die Zeit. */
  const tag = Math.min(ist * total * LERNZEIT, total), vor = tag - gone;
  const z = ist >= 1 ? Math.max(0, vor / 7) : vor >= 0 ? vor / 7 : past.length ? Math.max(-1, vor / gone) : 0;
  return { all, done, past, weeks, diff: termin && gone >= 3 ? Math.round(done - soll * all) : null, z: Math.min(z, weeks.length) };
}
/** Ein Satz zum Stand, ohne Vorwurf und mit dem nächsten sinnvollen Schritt */
export function lage(k: Karte, proTag: string): string {
  if (k.done >= k.all) return 'Alle Lektionen sind geschafft. Ab jetzt bringen dich Simulationen und Wiederholungen weiter.';
  if (k.diff === null) return 'Jede Station ist eine Woche. Tippe eine an, um zu sehen, was dort liegt.';
  if (k.diff > 1) return `Du bist ${k.diff} Lektionen voraus. Lotte taucht schon unterhalb der Linie für heute.`;
  if (k.diff < -1) return `Es fehlen ${-k.diff} Lektionen bis zur Linie für heute. Der Plan ist schon neu verteilt, ${proTag} pro Lerntag reichen.`;
  return 'Du bist genau im Plan.';
}
