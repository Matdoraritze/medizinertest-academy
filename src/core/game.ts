import { lessonsOf } from '../content';
import { AREAS, EXAM_AREAS } from './areas';
import { areaProgress, isPassed, levelOf, skillViews, strengths, xpFor } from './engine';
import type { Profile } from './model';
import type { Diff } from './types';

/* ── XP ── */
export const answerXp = (ok: boolean, diff: Diff, test: boolean) => ok ? Math.round([5, 8, 12][diff - 1] * (test ? 1.5 : 1)) : 1;
export const BONUS = { firstPass: 30, perfect: 25, boss: 60, learn: 10, daily: 25, review: 10 };
export const PEARLS = { pass: 10, star: 3, boss: 40, daily: 15, goal: 10, level: 20, trophy: 15 };

/* ── Trophäen ── */
export interface Trophy { id: string; name: string; text: string; icon: string; tier: 1 | 2 | 3; secret?: boolean; prog: (p: Profile, day: string) => [number, number] }
const T = (id: string, tier: 1 | 2 | 3, icon: string, name: string, text: string, prog: Trophy['prog'], secret = false): Trophy => ({ id, tier, icon, name, text, prog, secret });
const albs = (p: Profile) => Object.keys(p.rec).filter(k => k.startsWith('alb:') && p.rec[k] > 0).length;
const passedAll = (p: Profile, ids: (a: (typeof AREAS)[number]) => string[], areas = EXAM_AREAS): [number, number] => { const l = areas.flatMap(a => ids(a).map(i => [a.id, i] as const)); return [l.filter(([a, i]) => isPassed(p, a, i)).length, l.length]; };
const basics = (p: Profile) => passedAll(p, a => [lessonsOf(a.id)[0].id]);
const experts = (p: Profile) => AREAS.filter(a => { const l = lessonsOf(a.id); return isPassed(p, a.id, l[l.length - 2].id); }).length;
const bosses = (p: Profile) => AREAS.filter(a => isPassed(p, a.id, 'boss')).length;
export const TROPHIES: Trophy[] = [
  T('erste', 1, 'sprout', 'Erster Tauchgang', 'Schließe deine erste Lektion ab.', p => [p.count.lessons, 1]),
  T('zehn', 1, 'path', 'Zehn Meter tief', 'Schließe 10 Lektionen ab.', p => [p.count.lessons, 10]),
  T('dreissig', 2, 'path', 'Freitaucher', 'Schließe 30 Lektionen ab.', p => [p.count.lessons, 30]),
  T('alle', 3, 'path', 'Am Meeresgrund', 'Schließe jede Lektion der sieben Prüfungsbereiche ab.', p => passedAll(p, a => lessonsOf(a.id).map(l => l.id))),
  T('grund', 1, 'layers', 'Solides Fundament', 'Bestehe die erste Lektion in allen sieben Prüfungsbereichen.', basics),
  T('r100', 1, 'check', 'Hundert Treffer', 'Beantworte 100 Aufgaben richtig.', p => [p.count.correct, 100]),
  T('r500', 2, 'check', 'Fünfhundert Treffer', 'Beantworte 500 Aufgaben richtig.', p => [p.count.correct, 500]),
  T('r2000', 3, 'check', 'Zweitausend Treffer', 'Beantworte 2.000 Aufgaben richtig.', p => [p.count.correct, 2000]),
  T('puls3', 1, 'pulse', 'Stabiler Puls', 'Lerne 3 Tage in Folge.', p => [p.streak.best, 3]),
  T('puls7', 1, 'pulse', 'Eine Woche Rhythmus', 'Lerne 7 Tage in Folge.', p => [p.streak.best, 7]),
  T('puls30', 2, 'pulse', 'Dauerläufer', 'Lerne 30 Tage in Folge.', p => [p.streak.best, 30]),
  T('puls100', 3, 'pulse', 'Herz aus Gold', 'Lerne 100 Tage in Folge.', p => [p.streak.best, 100]),
  T('test10', 1, 'flag', 'Zehnmal bestanden', 'Bestehe 10 Lektionstests.', p => [p.count.tests, 10]),
  T('perfekt', 1, 'star', 'Makellos', 'Schließe einen Test ohne Fehler ab.', p => [p.count.perfect, 1]),
  T('perfekt10', 2, 'star', 'Präzisionsarbeit', 'Schließe 10 Tests ohne Fehler ab.', p => [p.count.perfect, 10]),
  T('boss1', 2, 'crown', 'Pfad vollendet', 'Bestehe deinen ersten Abschlusstest eines Bereichs.', p => [bosses(p), 1]),
  T('boss7', 3, 'crown', 'Siebenfach', 'Bestehe die Abschlusstests aller sieben Prüfungsbereiche.', p => [EXAM_AREAS.filter(a => isPassed(p, a.id, 'boss')).length, 7]),
  T('licht', 3, 'bulb', 'Das Licht ist an', 'Besiege Blackout, den Endgegner.', p => [p.rec['finale:won'] ?? 0, 1]),
  T('alb1', 2, 'moon', 'Wieder aufgewacht', 'Besiege deinen ersten Albtraum-Boss.', p => [albs(p), 1]),
  T('alb7', 3, 'moon', 'Traumlos', 'Besiege die Albträume aller sieben Prüfungsbereiche.', p => [EXAM_AREAS.filter(a => p.rec[`alb:${a.id}`]).length, 7]),
  T('experte', 2, 'flame', 'Expertenmodus', 'Meistere in einem Bereich die Expertenlektion.', p => [experts(p), 1]),
  T('experte5', 3, 'flame', 'Fünf Fachgebiete', 'Meistere die Expertenlektion in fünf Bereichen.', p => [experts(p), 5]),
  T('klassik', 2, 'eye', 'Klassik-Kenner:in', 'Schließe in allen vier Klassik-Modulen die erste Lektion ab.', p => passedAll(p, a => [lessonsOf(a.id)[0].id], AREAS.filter(a => !a.exam))),
  T('sim1', 1, 'clipboard', 'Generalprobe', 'Beende deine erste Simulation.', p => [p.count.exams, 1]),
  T('sim5', 2, 'clipboard', 'Prüfungsroutine', 'Beende 5 Simulationen.', p => [p.count.exams, 5]),
  T('sim70', 3, 'clipboard', 'Bestform', 'Erreiche in einer Simulation 80 %.', p => [Math.round(p.best.exam * 100), 80]),
  T('wdh', 1, 'loop', 'Nachgewachsen', 'Löse 25 Aufgaben richtig, die du früher falsch hattest.', p => [p.count.repaired, 25]),
  T('wdh100', 2, 'loop', 'Regeneration', 'Löse 100 Aufgaben richtig, die du früher falsch hattest.', p => [p.count.repaired, 100]),
  T('lauf15', 2, 'bolt', 'Im Flow', 'Beantworte 15 Aufgaben in Folge richtig.', p => [p.count.bestRun, 15]),
  T('blitz', 1, 'bolt', 'Blitzgescheit', 'Schaffe 12 Punkte in einer Blitzrunde.', p => [p.best.blitz, 12]),
  T('schwer', 2, 'mountain', 'Dicke Bretter', 'Löse 100 schwere Aufgaben.', p => [p.count.hard, 100]),
  T('daily7', 1, 'calendar', 'Tagesgeschäft', 'Schließe 7 Tages-Challenges ab.', p => [p.count.daily, 7]),
  T('stark', 2, 'chart', 'Breit aufgestellt', 'Habe 15 Themen auf über 72 %.', (p, d) => [strengths(skillViews(p, d)).length, 15]),
  T('fakten15', 2, 'brain', 'Personengedächtnis', 'Beantworte nach einer vollen Liste 90 % richtig.', p => [Math.round(p.best.fakten * 100), 90]),
  T('stufe10', 1, 'spark', 'Vorklinik geschafft', 'Erreiche Stufe 10.', p => [p.xp, xpFor(10)]),
  T('stufe30', 3, 'spark', 'Approbiert', 'Erreiche Stufe 30.', p => [p.xp, xpFor(30)]),
  T('deko', 1, 'fish', 'Schöner wohnen', 'Richte Lottes Aquarium mit 8 Dingen ein.', p => [p.owned.filter(o => o.startsWith('deko:')).length, 8]),
  T('gaeste', 3, 'fish', 'Friedliche Tiefe', 'Besiege alle elf Bosse. Sie ziehen dann bei Lotte ein.', p => [bosses(p), AREAS.length]),
  T('futter', 2, 'fish', 'Stammgast', 'Füttere Lotte an 14 Tagen.', p => [p.tank.meals, 14]),
  T('kopf', 1, 'calc', 'Kopfrechner', 'Erreiche 20 Punkte in einer Runde Kopfrechnen.', p => [Math.max(0, ...Object.entries(p.rec).filter(([k]) => k.startsWith('calc:')).map(([, v]) => v)), 20]),
  T('palast', 2, 'brain', 'Palastbau', 'Finde im Gedächtnispalast alle zehn Bilder wieder.', p => [p.rec['palast:bilder'] ?? 0, 10]),
  T('ehrlich', 2, 'eye', 'Gute Selbstkenntnis', 'Sage 100-mal „Sicher“ und liege in mindestens 90 % der Fälle richtig.', p => { const [n, ok] = p.conf[2]; return n && ok / n >= .9 ? [n, 100] : [Math.min(n, 99), 100]; }),
  T('frueh', 1, 'sun', 'Frühvisite', 'Lerne vor 7 Uhr morgens.', p => [p.count.early, 1], true),
  T('spaet', 1, 'moon', 'Nachtdienst', 'Lerne nach 23 Uhr.', p => [p.count.late, 1], true),
  T('sicher', 1, 'shield', 'Doppelt gesichert', 'Lege eine Sicherung deines Lernstands an.', p => [p.backupAt ? 1 : 0, 1], true),
];
export const newTrophies = (p: Profile, day: string) => TROPHIES.filter(t => { if (p.trophies[t.id]) return false; const [a, b] = t.prog(p, day); return a >= b; });

/* ── Shop ── */
export interface Item { id: string; kind: 'morph' | 'item' | 'theme' | 'defi'; name: string; text: string; cost: number; level?: number; trophy?: string }
export const SHOP: Item[] = [
  { id: 'morph:rosa', kind: 'morph', name: 'Leuzistisch', text: 'Hell mit rosa Kiemen, so kennt man Axolotl', cost: 0 },
  { id: 'morph:wild', kind: 'morph', name: 'Wildtyp', text: 'Olivbraun getupft wie im See Xochimilco', cost: 60 },
  { id: 'morph:gold', kind: 'morph', name: 'Gold-Albino', text: 'Goldgelb mit schimmernden Punkten', cost: 120 },
  { id: 'morph:melanoid', kind: 'morph', name: 'Melanoid', text: 'Fast schwarz und sehr elegant', cost: 160 },
  { id: 'morph:kupfer', kind: 'morph', name: 'Kupfer', text: 'Warmes Rotbraun, selten', cost: 200, level: 6 },
  { id: 'morph:gfp', kind: 'morph', name: 'GFP', text: 'Leuchtet grün, dank Quallenprotein aus der Forschung', cost: 300, level: 10 },
  { id: 'morph:chimaere', kind: 'morph', name: 'Chimäre', text: 'Links hell, rechts dunkel: eine echte Laune der Natur', cost: 0, trophy: 'boss7' },
  { id: 'morph:nacht', kind: 'morph', name: 'Sternenhaut', text: 'Nachtblau mit leuchtenden Punkten', cost: 0, trophy: 'alb1' },
  { id: 'item:ohne', kind: 'item', name: 'Natürlich', text: 'Ganz ohne Accessoire', cost: 0 },
  { id: 'item:brille', kind: 'item', name: 'Lesebrille', text: 'Für das Textverständnis', cost: 40 },
  { id: 'item:stetho', kind: 'item', name: 'Stethoskop', text: 'Der Klassiker', cost: 80 },
  { id: 'item:haube', kind: 'item', name: 'OP-Haube', text: 'Steril und schick', cost: 100, level: 4 },
  { id: 'item:lampe', kind: 'item', name: 'Stirnlampe', text: 'Bringt Licht ins Dunkel', cost: 140, level: 8 },
  { id: 'item:krone', kind: 'item', name: 'Krone', text: 'Nur für die, die den Grund erreicht haben', cost: 0, trophy: 'boss1' },
  { id: 'item:laterne', kind: 'item', name: 'Leuchtangel', text: 'Blackouts Abschiedsgeschenk', cost: 0, trophy: 'licht' },
  { id: 'theme:standard', kind: 'theme', name: 'Koralle', text: 'Der Ausgangspunkt', cost: 0 },
  { id: 'theme:op', kind: 'theme', name: 'OP-Grün', text: 'Ruhig und konzentriert', cost: 120 },
  { id: 'theme:roentgen', kind: 'theme', name: 'Röntgen', text: 'Kühles Blau wie am Leuchtkasten', cost: 160 },
  { id: 'theme:bernstein', kind: 'theme', name: 'Bernstein', text: 'Warm wie ein Präparat im Harz', cost: 160, level: 7 },
  { id: 'theme:riff', kind: 'theme', name: 'Korallenriff', text: 'Türkises Wasser, leuchtendes Rot', cost: 200 },
  { id: 'theme:polar', kind: 'theme', name: 'Polarmeer', text: 'Klar, hell und eisig blau', cost: 240 },
  { id: 'theme:tiefsee', kind: 'theme', name: 'Tiefsee', text: 'Am schönsten im Dunkelmodus', cost: 280 },
  { id: 'defi', kind: 'defi', name: 'Defi', text: 'Rettet deinen Puls, wenn du einen Tag auslässt', cost: 50 },
];
export const itemOf = (id: string) => SHOP.find(s => s.id === id)!;
export const itemLock = (p: Profile, i: Item): string | null => i.trophy && !p.trophies[i.trophy] ? `Trophäe „${TROPHIES.find(t => t.id === i.trophy)!.name}“` : i.level && levelOf(p.xp).level < i.level ? `ab Stufe ${i.level}` : null;
export const MAX_DEFIS = 3;

/* ── Fundstücke ── */
export type Find = { kind: 'pearls'; n: number } | { kind: 'defi' } | { kind: 'item'; item: Item };
export function rollFind(p: Profile, rnd: () => number): Find {
  const x = rnd(), free = SHOP.filter(i => i.kind === 'item' && i.cost > 0 && i.cost <= 100 && !p.owned.includes(i.id));
  if (x < .12 && free.length) return { kind: 'item', item: free[Math.floor(rnd() * free.length)] };
  if (x < .3 && p.streak.defis < MAX_DEFIS) return { kind: 'defi' };
  return { kind: 'pearls', n: 15 + Math.floor(rnd() * 8) * 5 };
}

/* ── Tages-Challenge ── */
export const DAILY = [
  { name: 'Ruhiger Sonntag', text: '5 leichte bis mittlere Aufgaben zum Warmbleiben', diffs: [1, 1, 2, 2, 2], areas: ['natwi', 'arith', 'diagramme', 'mednat', 'quanti'] },
  { name: 'Montagsvisite', text: '5 Aufgaben quer durch alle Bereiche', diffs: [1, 2, 2, 2, 3], areas: ['natwi', 'mednat', 'quanti', 'diagramme', 'arith'] },
  { name: 'Rechen-Dienstag', text: '5-mal Quanti und Arithmetik', diffs: [2, 2, 2, 2, 3], areas: ['arith', 'quanti', 'arith', 'quanti', 'arith'] },
  { name: 'Labor-Mittwoch', text: '5-mal Naturwissenschaften', diffs: [2, 2, 2, 3, 3], areas: ['natwi', 'natwi', 'natwi', 'natwi', 'natwi'] },
  { name: 'Datendonnerstag', text: 'Diagramme und Tabellen im Fokus', diffs: [1, 2, 2, 3, 3], areas: ['diagramme', 'diagramme', 'diagramme', 'diagramme', 'quanti'] },
  { name: 'Freitagsfalle', text: '5 Aufgaben mit besonders gemeinen Fallen', diffs: [3, 3, 3, 3, 3], areas: ['mednat', 'quanti', 'natwi', 'diagramme', 'arith'] },
  { name: 'Samstags-Spezial', text: 'Mit zwei Klassikern aus dem alten TMS', diffs: [2, 2, 1, 2, 2], areas: ['schlauch', 'mednat', 'muster', 'natwi', 'arith'] },
] as const;
export const progressAll = (p: Profile) => EXAM_AREAS.map(a => ({ a, v: areaProgress(p, a.id) }));
