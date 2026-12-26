import { figureTasks } from '../content/figuren';
import { personTasks } from '../content/fakten';
import { SUBJECT } from '../content/natwi';
import { textBlock, TEXTS } from '../content/text';
import { RULES } from '../lib/grid';
import { newSeed, Rng } from '../lib/rng';
import { ARM_NAMES } from './boss';
import { isPassed } from './engine';
import type { Profile } from './model';
import { pickTasks, templates } from './tasks';
import type { AreaId, Diff, Step, Task } from './types';

/**
 * Albtraum-Bosse: Jeder besiegte Boss kehrt als sein eigener Albtraum zurück. Nur schwere Aufgaben und zwei neue Angriffe.
 * Schlag: Wer richtig antwortet, bevor der Balken leer ist, wehrt ihn ab. Schleier: Die Antworten sind verdeckt, bis man selbst ein Ergebnis hat.
 */
export interface Alb { kind: string; story: string; rush: string; veil: string; cover: string }
export const ALB: Record<AreaId, Alb> = {
  natwi: { kind: 'Die Krake der Tiefnacht', story: 'Oktavia schläft längst in deinem Aquarium. Das hier ist ihr Albtraum: größer, dunkler und ohne Geduld.', rush: 'Sie holt mit allen Armen aus', veil: 'Tinte über den Antworten', cover: 'Sie hat Tinte über die Antworten gespritzt.' },
  mednat: { kind: 'Der Schlund', story: 'Im Traum hat Morlas Höhle kein Ende, und sie lauert hinter jeder Biegung.', rush: 'Sie schnellt aus der Höhle', veil: 'Schatten über den Antworten', cover: 'Ihr Schatten liegt auf den Antworten.' },
  quanti: { kind: 'Der Stachelstern', story: 'Baron Blubb träumt jede Nacht, dass er platzt. Heute stehst du direkt daneben.', rush: 'Seine Stacheln stellen sich auf', veil: 'Er verdeckt die Antworten', cover: 'Er ist so dick geworden, dass er die Antworten verdeckt.' },
  fakten: { kind: 'Das Gewitter', story: 'In Nebulas Traum vergisst jeder jeden Namen. Halte dagegen.', rush: 'Ein Blitz lädt sich auf', veil: 'Nebel über den Antworten', cover: 'Nebel liegt über den Antworten.' },
  text: { kind: 'Das Buch ohne Ende', story: 'Saga träumt von einem Text, der mit jeder Zeile dichter wird.', rush: 'Eine Welle aus Wörtern rollt an', veil: 'Verwischte Antworten', cover: 'Sie hat die Antworten verwischt.' },
  diagramme: { kind: 'Die Riesenschere', story: 'Im Traum zieht Zacke am Seil, und niemand kann ihn halten. Außer dir vielleicht.', rush: 'Beide Scheren gehen auf', veil: 'Sand über den Antworten', cover: 'Aufgewirbelter Sand verdeckt die Antworten.' },
  arith: { kind: 'Der Ungebremste', story: 'Turbo träumt, dass er immer Zweiter wird. Das macht ihn schneller als je zuvor.', rush: 'Er nimmt Anlauf', veil: 'Strudel über den Antworten', cover: 'Sein Strudel hat die Antworten verschluckt.' },
  muster: { kind: 'Der Unsichtbare', story: 'Im Traum findet niemand Kasimir wieder, nicht einmal er selbst.', rush: 'Seine Haut beginnt zu flackern', veil: 'Getarnte Antworten', cover: 'Er hat die Antworten getarnt.' },
  schlauch: { kind: 'Die Endlosschleife', story: 'Karl träumt von einem Knoten, der sich bei jedem Zug fester zieht. Lockere Knoten gibt es hier nicht.', rush: 'Er zieht die Schlinge zu', veil: 'Schlingen über den Antworten', cover: 'Seine Schlingen liegen über den Antworten.' },
  figuren: { kind: 'Das Echo', story: 'Perla träumt, ihre Perle sei weg. Jetzt traut sie niemandem mehr.', rush: 'Ihre Schale spannt sich', veil: 'Schale über den Antworten', cover: 'Ihre Schale ist über den Antworten zugeklappt.' },
  konz: { kind: 'Tausend Augen', story: 'Im Traum sind es keine kleinen Fische mehr, sondern ein einziger großer Jäger.', rush: '', veil: '', cover: '' },
};
export const ALB_PASS = .7;
/** Sekunden nach dem Aufdecken, Abzug für einen Treffer des Bosses, Bonus für eine Abwehr */
export const AUF = 25, HIEB = 20, ABWEHR = 10;

/** Der Albtraum öffnet sich, sobald der Boss im Pfad besiegt ist */
export const albOffen = (p: Profile, a: AreaId) => isPassed(p, a, 'boss');
export const albKey = (a: AreaId) => `alb:${a}`;
/** Sterne aus dem besten Albtraum-Kampf, 0 = noch nicht besiegt */
export const albSterne = (p: Profile, a: AreaId) => p.rec[albKey(a)] ?? 0;

const ANZAHL: Partial<Record<AreaId, number>> = { mednat: 8, quanti: 10, diagramme: 8, arith: 10, muster: 8, schlauch: 8 };
/** So viele Aufgaben müssen sich verdecken lassen, damit der Schleier sicher kommt, egal in welcher Reihenfolge man die Arme der Krake wählt */
const DECK: Partial<Record<AreaId, number>> = { natwi: 5, mednat: 2 };
const gut = (s: Step) => s.t === 'task' && verdeckbar(s.task), figur = (s: Step) => (s.t === 'task' && s.task.figure?.k === 'passage' ? s.task.figure.id : '');
/** Holt eine verdeckbare Aufgabe an die zweite Stelle, dort kommt der erste Angriff. Bei Texten nur innerhalb desselben Textes. */
function vor(st: Step[]): Step[] { const i = st.findIndex((s, k) => k !== 1 && gut(s) && figur(s) === figur(st[1])); if (gut(st[1]) || i < 0) return st; const z = [...st]; [z[1], z[i]] = [z[i], z[1]]; return z; }
export function albSteps(a: AreaId, recent: Map<string, number>, seed = newSeed()): Step[] {
  const r = new Rng(seed), set = r.int(1, 9_000_000);
  if (a === 'fakten') return [{ t: 'persons', seed: set, n: 15, secs: 300 }, ...pickTasks('arith', { diffs: [2, 2, 2], r }).map((task): Step => ({ t: 'task', task, filler: true })), ...personTasks(set, 15, 15, r)];
  if (a === 'figuren') return [{ t: 'figures', seed: set, n: 20, secs: 180 }, ...figureTasks(set, 20, 15, r)];
  if (a === 'konz') return r.sample(RULES.map(x => x.id), 3).map((rule, i): Step => ({ t: 'grid', rule, diff: 3, secs: 120 - i * 10, points: 10, seed: r.int(1, 9_999_999) }));
  if (a === 'text') return vor(textBlock(r, TEXTS.filter(t => templates('text').some(x => x.group === t && x.diff === 3)), 2));
  // Jeder Arm der Krake hält gleich viele Aufgaben
  const zug = () => (a === 'natwi' ? r.shuffle(ARM_NAMES.flatMap(s => pickTasks(a, { skills: Object.keys(SUBJECT).filter(k => SUBJECT[k] === s), diffs: [3, 3, 3], exakt: true, recent, r }))) : pickTasks(a, { diffs: Array<Diff>(ANZAHL[a] ?? 8).fill(3), exakt: true, recent, r })).map((task): Step => ({ t: 'task', task }));
  let st = zug(); for (let i = 0; i < 40 && st.filter(gut).length < (DECK[a] ?? 0); i++) st = zug();
  return a === 'natwi' ? st : vor(st);
}
/** Ein Zehntel weniger Zeit als im normalen Test, auf volle Minuten gerundet */
export const albSecs = (steps: Step[]) => Math.ceil(steps.reduce((s, x) => s + (x.t === 'task' && !x.filler ? x.task.secs : 0), 0) * .9 / 60) * 60;

/** Verdecken lohnt nur, wenn man das Ergebnis ohne Blick auf die Antworten finden kann: Zahlen, kurze Begriffe oder nummerierte Aussagen. */
export const verdeckbar = (t: Task) => t.options.every(o => !o.fig) && (!!t.statements || (t.options.every(o => o.t.length <= 26) && !/\b(welche[rsnm]?|was) (der folgenden|dieser|aussage|antwort)|trifft\b.*\bzu|außer|\bnicht\b/i.test(`${t.stem} ${t.ask ?? ''}`)));
export interface Angriff { art: 'rush' | 'veil'; /** Sekunden bis zum Treffer, beim Schleier ab dem Aufdecken */ secs: number }
/** Was nach dem Takt dran wäre: anfangs bei jeder zweiten Aufgabe ein Angriff, in der zweiten Kampfhälfte bei jeder */
const takt = (k: number, wild: boolean) => (wild ? (k % 2 ? 'rush' : 'veil') : k % 2 === 0 ? null : k % 4 === 1 ? 'veil' : 'rush');
/** Angriff bei der k-ten Aufgabe (ab 0). neu: Der Lesetext ist noch unbekannt. offen: Ein Schleier war dran, passte aber nicht zur Aufgabe und wird nachgeholt. */
export function angriff(k: number, wild: boolean, t: Task, neu = false, offen = false): Angriff | null {
  if (neu) return null;
  const will = takt(k, wild); if ((offen || will === 'veil') && verdeckbar(t)) return { art: 'veil', secs: AUF };
  return will && { art: 'rush', secs: Math.max(15, Math.round(t.secs * .7)) };
}
/** Steht nach der k-ten Aufgabe noch ein Schleier aus? */
export const schleierOffen = (k: number, wild: boolean, art: Angriff['art'] | undefined, offen: boolean) => art !== 'veil' && (offen || takt(k, wild) === 'veil');
