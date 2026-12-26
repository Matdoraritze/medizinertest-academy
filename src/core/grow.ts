import { CONTENT } from '../content';
import { EXAM_AREAS, EXAM_TOTAL } from './areas';
import { masteryNow } from './engine';
import { skillKey, type Profile } from './model';

/** Lottes Entwicklung. Beim echten Axolotl kommen die Vorderbeine auch vor den Hinterbeinen. */
export interface GrowStep { name: string; from: number; text: string }
export const GROW: GrowStep[] = [
  { name: 'Ei', from: 0, text: 'Noch liegt Lotte im Ei. Wasser und Wissen machen sie groß.' },
  { name: 'Larve', from: .015, text: 'Geschlüpft! Kiemen hat sie schon, Beine noch nicht.' },
  { name: 'Junglarve', from: .12, text: 'Die Vorderbeine kommen beim Axolotl zuerst.' },
  { name: 'Jungtier', from: .35, text: 'Alle vier Beine sind da. Jetzt wird sie kräftig.' },
  { name: 'Erwachsen', from: .65, text: 'Ausgewachsen, und die Kiemen bleiben ein Leben lang.' },
];
/** So sicher sitzt ein Thema, 0 bis 1. Ab 72 % und vier Antworten zählt es voll. */
const solid = (m: number, n: number) => Math.max(0, Math.min(1, (m - .35) / .37)) * Math.min(1, n / 4);
/** Können 0 bis 1 über alle Prüfungsbereiche, gewichtet wie im Test. Zeit und XP spielen keine Rolle. */
export function ability(p: Profile, day: string): number {
  return EXAM_AREAS.reduce((s, a) => {
    const ks = Object.keys(CONTENT[a.id].skills); if (!ks.length) return s;
    return s + a.n * ks.reduce((x, k) => { const st = p.skills[skillKey(a.id, k)]; return x + (st ? solid(masteryNow(st, day), st.n) : 0); }, 0) / ks.length;
  }, 0) / EXAM_TOTAL;
}
/** Die erste bestandene Lektion lässt Lotte in jedem Fall schlüpfen. */
export function growStep(p: Profile, day: string): number {
  const v = ability(p, day), i = GROW.reduce((n, g, k) => (v >= g.from ? k : n), 0);
  return Math.max(i, p.count.lessons > 0 ? 1 : 0);
}
/** Höchste erreichte Stufe: Lotte wächst nie zurück. */
export const lotteStep = (p: Profile): number => Math.max(0, Math.min(GROW.length - 1, Math.floor(p.rec.lotte ?? 0)));
export function growNext(p: Profile, day: string): { step: GrowStep; v: number; need: number } | null {
  const step = GROW[lotteStep(p) + 1]; return step ? { step, v: ability(p, day), need: step.from } : null;
}
