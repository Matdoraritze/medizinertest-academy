import { addDays, diffDays, fromKey, weekStart } from '../lib/date';
import { AREA, EXAM_AREAS } from './areas';
import { buildDay } from './day';
import { corals, studyPlan, type PlanInput } from './engine';
import { DAILY } from './game';
import type { Day, ReviewItem } from './model';
import type { AreaId } from './types';

/** Montagsfilm: Was in dieser Woche an welchem Tag wartet, aus dem Plan und den Fälligkeiten von heute */
export type Sache = { k: 'lektion' | 'simulation' | 'runde' | 'truhe' | 'post' | 'test' | 'fertig' | 'pause'; icon: string; t: string; s: string; area?: AreaId };
export interface Wochentag { day: string; name: string; heute: boolean; vorbei: boolean; /** Hauptsache des Tages */ was: Sache; /** Was noch dazukommt */ dazu: Sache[] }
export interface Vorschau { from: string; to: string; tage: Wochentag[]; lektionen: number; auffrischen: number; left: number }
export const TAGNAMEN = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const z = (n: number, a: string, b: string) => `${n} ${n === 1 ? a : b}`;
export function vorschau(i: PlanInput & { now: number }, days: Map<string, Day>, review: ReviewItem[]): Vorschau {
  const { p, day } = i, from = weekStart(day), to = addDays(from, 6), neu = studyPlan(p, day)[0].lessons.slice(), left = p.exam ? diffDays(day, p.exam) : -1, erste = buildDay(i).find(s => s.k === 'lesson');
  // Die Lektion, die heute wirklich vorn steht, kommt auch im Film zuerst
  if (erste) { const id = erste.to.split('/')[3], k = neu.findIndex(l => l.area === erste.area && l.id === id); if (k >= 0) neu.unshift(...neu.splice(k, 1)); else neu.unshift({ area: erste.area!, id, title: erste.title }); }
  let gelernt = 0, lektionen = 0, auffrischen = 0;
  const tage = TAGNAMEN.map((name, n): Wochentag => {
    const d = addDays(from, n), heute = d === day, vorbei = d < day, tun = days.get(d)?.n ?? 0, dazu: Sache[] = []; if (!vorbei || tun) gelernt++;
    if (vorbei) return { day: d, name, heute, vorbei, was: tun ? { k: 'fertig', icon: 'check', t: z(tun, 'Aufgabe', 'Aufgaben'), s: 'geschafft' } : { k: 'pause', icon: 'moon', t: 'Pause', s: 'auch das gehört dazu' }, dazu };
    if (p.exam === d) return { day: d, name, heute, vorbei, was: { k: 'test', icon: 'flag', t: 'Dein Testtag', s: 'Alles, was du brauchst, ist schon da' }, dazu };
    const faellig = review.filter(r => (heute ? r.due <= d : r.due === d)), schritte = buildDay({ ...i, day: d, due: review.filter(r => r.due <= d), openExam: undefined }), sim = schritte.some(s => s.k === 'exam'), blass = EXAM_AREAS.flatMap(a => corals(p, a.id, day)).filter(c => c.n && c.due && (heute ? c.due <= d : c.due === d));
    const l = sim ? undefined : neu.shift(), wd = fromKey(d).getDay(), was: Sache = sim ? { k: 'simulation', icon: 'clipboard', t: 'Zeit für eine Simulation', s: 'Unter echten Bedingungen' } : l ? { k: 'lektion', icon: 'learn', t: l.title, s: AREA[l.area].name, area: l.area } : { k: 'runde', icon: 'bolt', t: DAILY[wd].name, s: DAILY[wd].text };
    if (l) lektionen++; auffrischen += blass.length;
    if (blass.length) dazu.push({ k: 'runde', icon: 'reef', t: `${blass.length === 1 ? blass[0].name : z(blass.length, 'Thema', 'Themen')} frisch halten`, s: 'Aus deinem Riff' }); if (faellig.length) dazu.push({ k: 'runde', icon: 'loop', t: `${z(faellig.length, 'alter Fehler', 'alte Fehler')} noch einmal`, s: 'Aus deinen Runden' });
    if (gelernt === 3) dazu.unshift({ k: 'truhe', icon: 'chest', t: 'Schatztruhe', s: 'nach drei Lerntagen' }); if (n === 6) dazu.unshift({ k: 'post', icon: 'book', t: 'Post von Lotte', s: 'jeden Sonntag' });
    if (!dazu.length && was.k !== 'runde') dazu.push({ k: 'runde', icon: 'bolt', t: DAILY[wd].name, s: 'Tages-Challenge' });
    return { day: d, name, heute, vorbei, was, dazu: dazu.slice(0, 2) };
  });
  return { from, to, tage, lektionen, auffrischen, left };
}
