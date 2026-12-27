import { addDays, weekStart } from '../lib/date';
import { dayNum } from './bilder';
import { residents } from './boss';
import { isPassed } from './engine';
import type { Day, Profile } from './model';

/** Lottes Höhle: acht Plätze, je drei Stücke. Vierzehn erlernst du dir, zehn liegen in den Schatztruhen. */
export type Platz = 'bett' | 'teppich' | 'lampe' | 'tisch' | 'regal' | 'pflanze' | 'bild' | 'spiel';
export const PLAETZE: [Platz, string][] = [['bett', 'Bett'], ['teppich', 'Teppich'], ['lampe', 'Lampe'], ['tisch', 'Tisch'], ['regal', 'Wand'], ['pflanze', 'Pflanze'], ['bild', 'Bild'], ['spiel', 'Spielecke']];
export interface Stueck3 { id: string; platz: Platz; name: string; /** So bekommst du es */ weg: string; /** Stand und Ziel */ von: (p: Profile) => [number, number]; truhe?: number }
const bosse = (p: Profile) => residents(a => isPassed(p, a, 'boss')).length, boss = (p: Profile, ...a: ('natwi' | 'mednat')[]): [number, number] => [a.some(x => isPassed(p, x, 'boss')) ? 1 : 0, 1];
const S = (id: string, platz: Platz, name: string, weg: string, von: Stueck3['von']): Stueck3 => ({ id, platz, name, weg, von });
const T = (id: string, platz: Platz, name: string, n: number): Stueck3 => ({ id, platz, name, weg: n === 1 ? 'In deiner ersten Schatztruhe' : `In deiner ${n}. Schatztruhe`, von: p => [Math.min(n, geoeffnet(p)), n], truhe: n });
export const STUECKE: Stueck3[] = [
  S('muschelbett', 'bett', 'Muschelbett', 'Bestehe deine erste Lektion', p => [p.count.lessons, 1]), S('seerosenbett', 'bett', 'Seerosenbett', 'Bestehe 20 Lektionen', p => [p.count.lessons, 20]), S('himmelbett', 'bett', 'Himmelbett', 'Bestehe 60 Lektionen', p => [p.count.lessons, 60]),
  S('algenteppich', 'teppich', 'Geflochtener Teppich', 'Löse 50 Aufgaben richtig', p => [p.count.correct, 50]), T('sternteppich', 'teppich', 'Seesternteppich', 2), T('sonnenteppich', 'teppich', 'Sonnenteppich', 8),
  S('quallenlampe', 'lampe', 'Quallenlampe', 'Lerne 5 Tage am Stück', p => [p.streak.best, 5]), T('laternen', 'lampe', 'Laternenkette', 4), S('mondlampe', 'lampe', 'Mondlampe', 'Schließe eine Simulation ab', p => [p.count.exams, 1]),
  S('steintisch', 'tisch', 'Lesetisch', 'Wiederhole 25 Aufgaben', p => [p.count.reviews, 25]), S('labortisch', 'tisch', 'Labortisch', 'Besiege Oktavia oder Morla', p => boss(p, 'natwi', 'mednat')), T('teetisch', 'tisch', 'Teetisch', 5),
  T('uhr', 'regal', 'Pendeluhr', 1), S('buecherregal', 'regal', 'Bücherregal', 'Bestehe 10 Lektionstests', p => [p.count.tests, 10]), S('pokalregal', 'regal', 'Pokalregal', 'Besiege 3 Bosse', p => [bosse(p), 3]),
  S('seegras', 'pflanze', 'Seegras im Topf', 'Löse 200 Aufgaben richtig', p => [p.count.correct, 200]), T('anemone', 'pflanze', 'Anemone', 6), T('leuchtkoralle', 'pflanze', 'Leuchtkoralle', 10),
  S('herzbild', 'bild', 'Herz im Rahmen', 'Löse 500 Aufgaben richtig', p => [p.count.correct, 500]), S('helixbild', 'bild', 'Doppelhelix im Rahmen', 'Löse 1.500 Aufgaben richtig', p => [p.count.correct, 1500]), T('sternbild', 'bild', 'Sternbild', 7),
  S('bauklotz', 'spiel', 'Bauklötze', 'Schließe 3 Tests ohne Fehler ab', p => [p.count.perfect, 3]), T('ball', 'spiel', 'Wasserball', 3), T('fernrohr', 'spiel', 'Fernrohr', 9),
];
export const STUECK = new Map(STUECKE.map(s => [s.id, s]));
export const geoeffnet = (p: Profile) => p.rec['truhe:n'] ?? 0;
export const besitzt = (p: Profile, s: Stueck3) => { const [a, b] = s.von(p); return a >= b; };
export const besitz = (p: Profile) => STUECKE.filter(s => besitzt(p, s));
/** Was an einem Platz steht. 0 = leer, sonst Nummer im Sortiment. Ohne eigene Wahl das erste Stück, das dir gehört. */
export function gestellt(p: Profile, platz: Platz): Stueck3 | null { const l = STUECKE.filter(s => s.platz === platz), w = p.rec[`h:${platz}`]; if (w === 0) return null; const g = w ? l[w - 1] : undefined; return g && besitzt(p, g) ? g : l.find(s => besitzt(p, s)) ?? null; }
export const nummer = (s: Stueck3) => STUECKE.filter(x => x.platz === s.platz).indexOf(s) + 1;
/** Das Stück, dem du beim Lernen am nächsten bist */
export const naechstes = (p: Profile) => STUECKE.filter(s => !s.truhe && !besitzt(p, s)).map(s => { const [a, b] = s.von(p); return { s, a, b, q: a / b }; }).sort((x, y) => y.q - x.q || x.b - y.b)[0] ?? null;

/* ── Schatztruhen: eine je Woche mit drei Lerntagen. Sie warten, bis du sie öffnest. ── */
/** Ein Lerntag zählt ab so vielen Aufgaben, wie beim Puls */
export const LERNTAG = 5;
export const TRUHE_TAGE = 3, TRUHE_PERLEN = 25;
export const lerntage = (days: Map<string, Day>, montag: string) => Array.from({ length: 7 }, (_, i) => days.get(addDays(montag, i))?.n ?? 0).filter(n => n >= LERNTAG).length;
/** Montage aller verdienten, noch geschlossenen Truhen, die älteste zuerst */
export function truhen(p: Profile, days: Map<string, Day>, day: string): string[] {
  const ab = p.rec['truhe:ab'], jetzt = weekStart(day), l: string[] = []; if (!ab) return l;
  for (let m = jetzt, i = 0; i < 60 && dayNum(m) >= ab; m = addDays(m, -7), i++) if (!p.rec[`truhe:${dayNum(m)}`] && lerntage(days, m) >= TRUHE_TAGE) l.unshift(m); return l;
}
/** Inhalt der nächsten Truhe. Nichts wird ausgelost: Die Reihenfolge steht fest. */
export const inhalt = (p: Profile): { perlen: number; stueck: Stueck3 | null } => { const s = STUECKE.find(x => x.truhe === geoeffnet(p) + 1) ?? null; return { perlen: s ? TRUHE_PERLEN : TRUHE_PERLEN * 2, stueck: s }; };
