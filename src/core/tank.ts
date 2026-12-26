import { residents } from './boss';
import { isPassed } from './engine';
import type { Profile } from './model';
import type { AreaId } from './types';

export type Zone = 'floor' | 'swim' | 'top' | 'light';
export interface Deko { id: string; group: 'Pflanzen' | 'Kulisse' | 'Labor' | 'Tiere' | 'Licht'; name: string; cost: number; stage: number; zone: Zone; size: number; at: [number, number]; fact: string }
const D = (id: string, group: Deko['group'], name: string, cost: number, stage: number, zone: Zone, size: number, at: [number, number], fact: string): Deko => ({ id, group, name, cost, stage, zone, size, at, fact });
/** Einrichtung: Jedes Stück bringt eine Tatsache mit, die im Test nützlich sein kann. */
export const DEKO: Deko[] = [
  D('gras', 'Pflanzen', 'Seegras', 0, 0, 'floor', 78, [16, 88], 'Fotosynthese: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Der Sauerstoff stammt aus dem Wasser.'),
  D('pest', 'Pflanzen', 'Wasserpest', 40, 0, 'floor', 82, [84, 86], 'An ihr zählt man Sauerstoffbläschen: Mehr Licht bringt mehr Bläschen, aber nur bis zur Lichtsättigung.'),
  D('moos', 'Pflanzen', 'Mooskugel', 50, 0, 'floor', 44, [34, 93], 'Trotz des Namens kein Moos, sondern eine Grünalge.'),
  D('farn', 'Pflanzen', 'Javafarn', 70, 1, 'floor', 74, [70, 90], 'Farne bilden keine Samen. Sie verbreiten sich über Sporen.'),
  D('rose', 'Pflanzen', 'Seerose', 90, 1, 'top', 84, [74, 5], 'Ihre Spaltöffnungen liegen auf der Blattoberseite, denn unten ist Wasser.'),
  D('koralle', 'Tiere', 'Steinkoralle', 140, 3, 'floor', 76, [22, 84], 'Keine Pflanze, sondern eine Kolonie von Nesseltieren. Ihr Skelett besteht aus Calciumcarbonat.'),
  D('bogen', 'Kulisse', 'Kalksteinbogen', 70, 0, 'floor', 104, [62, 84], 'Kalk löst sich in Säure: CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂.'),
  D('topf', 'Kulisse', 'Tontopf', 60, 0, 'floor', 64, [44, 90], 'Axolotl sind dämmerungs- und nachtaktiv und mögen dunkle Verstecke.'),
  D('anker', 'Kulisse', 'Anker', 110, 1, 'floor', 70, [88, 92], 'Auftrieb ist so groß wie die Gewichtskraft der verdrängten Flüssigkeit.'),
  D('amphore', 'Kulisse', 'Amphore', 120, 2, 'floor', 66, [28, 90], 'Doppelt so hoch, breit und tief heißt achtmal so viel Inhalt: Das Volumen wächst mit der dritten Potenz.'),
  D('schatz', 'Kulisse', 'Schatztruhe', 180, 2, 'floor', 78, [76, 93], 'Gold ist ein Edelmetall. Salzsäure allein greift es nicht an.'),
  D('wrack', 'Kulisse', 'Wrack', 320, 4, 'floor', 140, [66, 80], 'Rosten ist Oxidation: Eisen gibt Elektronen ab.'),
  D('kolben', 'Labor', 'Erlenmeyerkolben', 130, 1, 'floor', 62, [52, 92], 'Phenolphthalein ist im Sauren farblos und im Basischen pink.'),
  D('prisma', 'Labor', 'Prisma', 170, 2, 'floor', 84, [38, 86], 'Violettes Licht wird stärker gebrochen als rotes.'),
  D('atom', 'Labor', 'Atommodell', 200, 2, 'swim', 72, [80, 26], 'Die Protonenzahl legt das Element fest, die Außenelektronen bestimmen sein Verhalten.'),
  D('dna', 'Labor', 'DNA-Helix', 220, 3, 'floor', 88, [12, 80], 'A paart mit T über zwei, G mit C über drei Wasserstoffbrücken.'),
  D('mikro', 'Labor', 'Mikroskop', 240, 3, 'floor', 78, [58, 92], 'Gesamtvergrößerung ist Okular mal Objektiv: 10 × 40 ergibt 400-fach.'),
  D('herz', 'Labor', 'Herzmodell', 260, 4, 'floor', 72, [40, 88], 'Die linke Kammer hat die dickste Wand: Sie pumpt in den Körperkreislauf.'),
  D('schnecke', 'Tiere', 'Posthornschnecke', 80, 0, 'floor', 46, [58, 95], 'Sie hat wie wir Hämoglobin, allerdings frei gelöst statt in Blutzellen.'),
  D('garnele', 'Tiere', 'Garnele', 120, 1, 'floor', 54, [24, 94], 'Ihr Außenskelett aus Chitin wächst nicht mit. Deshalb muss sie sich häuten.'),
  D('neon', 'Tiere', 'Neonschwarm', 160, 2, 'swim', 96, [24, 27], 'Das leuchtende Blau ist kein Farbstoff. Es entsteht, weil winzige Plättchen in der Haut das Licht überlagern.'),
  D('stern', 'Tiere', 'Seestern', 150, 3, 'floor', 52, [90, 95], 'Er kann verlorene Arme nachbilden, so wie Lotte.'),
  D('pferd', 'Tiere', 'Seepferdchen', 200, 3, 'swim', 66, [86, 50], 'Hier trägt das Männchen die Jungen in einer Bauchtasche aus.'),
  D('qualle', 'Tiere', 'Kristallqualle', 280, 5, 'swim', 76, [14, 36], 'Aus ihr stammt GFP, das grüne Leuchtprotein der Zellbiologie.'),
  D('strahlen', 'Licht', 'Sonnenstrahlen', 90, 1, 'light', 0, [50, 0], 'Wasser schluckt rotes Licht zuerst. Darum wirkt die Tiefe blau.'),
  D('funkeln', 'Licht', 'Leuchtplankton', 260, 4, 'light', 0, [50, 0], 'Biolumineszenz: Das Enzym Luciferase oxidiert Luciferin, dabei entsteht Licht.'),
];
export const DEKO_BY = new Map(DEKO.map(d => [d.id, d]));
/** Ausbaustufen: Das Becken wächst mit jeder bestandenen Lektion */
export const STAGES: { name: string; from: number; slots: number }[] = [
  { name: 'Kinderstube', from: 0, slots: 4 }, { name: 'Quellbecken', from: 6, slots: 7 }, { name: 'Seegraswiese', from: 18, slots: 10 }, { name: 'Lagune', from: 36, slots: 14 }, { name: 'Riff', from: 60, slots: 19 }, { name: 'Tiefseegarten', from: 85, slots: 26 },
];
export const stageOf = (lessons: number) => STAGES.reduce((s, x, i) => (lessons >= x.from ? i : s), 0);
export const owns = (p: Profile, id: string) => p.owned.includes(`deko:${id}`);
/** Eigene Stücke, die gerade im Becken stehen (nicht im Lager) */
export const placed = (p: Profile) => DEKO.filter(d => owns(p, d.id) && !p.tank.off.includes(d.id));
export const slotsFree = (p: Profile) => STAGES[stageOf(p.count.lessons)].slots - placed(p).length;
export const dekoLock = (p: Profile, d: Deko): string | null => (stageOf(p.count.lessons) < d.stage ? `ab „${STAGES[d.stage].name}“` : null);
/** Besiegte Bosse wohnen im Becken */
export const guests = (p: Profile): AreaId[] => residents(a => isPassed(p, a, 'boss')).filter(a => !p.tank.off.includes(`boss-${a}`));
export const GUEST: Record<AreaId, { zone: 'floor' | 'swim'; at: [number, number]; size: number }> = {
  natwi: { zone: 'floor', at: [30, 82], size: 78 }, mednat: { zone: 'floor', at: [90, 82], size: 78 }, quanti: { zone: 'swim', at: [20, 48], size: 58 }, fakten: { zone: 'swim', at: [88, 34], size: 64 }, text: { zone: 'floor', at: [48, 80], size: 78 }, diagramme: { zone: 'floor', at: [72, 95], size: 60 },
  arith: { zone: 'swim', at: [54, 21], size: 76 }, muster: { zone: 'swim', at: [40, 34], size: 62 }, schlauch: { zone: 'floor', at: [12, 95], size: 70 }, figuren: { zone: 'floor', at: [50, 97], size: 60 }, konz: { zone: 'swim', at: [68, 44], size: 84 },
};
const LIMITS: Record<Zone, [number, number, number, number]> = { floor: [6, 94, 74, 98], swim: [8, 92, 20, 70], top: [12, 88, 5, 5], light: [50, 50, 0, 0] };
const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const clampAt = (z: Zone, x: number, y: number): [number, number] => { const [a, b, c, d] = LIMITS[z]; return [Math.round(Math.max(a, Math.min(b, x)) * 10) / 10, Math.round(Math.max(c, Math.min(d, y)) * 10) / 10]; };
export const posOf = (p: Profile, key: string, z: Zone, at: [number, number]): [number, number] => { const s = p.tank.pos[key]; return clampAt(z, num(s?.[0], at[0]), num(s?.[1], at[1])); };
export const MEAL_PEARLS = 3;
