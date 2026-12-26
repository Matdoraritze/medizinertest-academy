import { AREA } from './areas';
import type { AreaId } from './types';

/** Offizielle Termine für den ersten TMSnat (tms-info.org, abgerufen im Dezember 2026) */
export const DATES = { from: '2027-02-02', to: '2027-03-02', days: ['2027-05-08', '2027-05-09'], result: '2027-06-30' } as const;
export type DateState = 'kommt' | 'läuft' | 'vorbei';
export const stateOf = (day: string, from: string, to = from): DateState => (day < from ? 'kommt' : day > to ? 'vorbei' : 'läuft');

export interface Check { id: string; t: string; d: string }
export const CHECKS: { title: string; items: Check[] }[] = [
  { title: 'Pflicht', items: [
    { id: 'einladung', t: 'Einladung', d: 'Am besten ausgedruckt. Dort stehen Ort, Uhrzeit und alle Vorgaben.' },
    { id: 'ausweis', t: 'Ausweis im Original', d: 'Personalausweis, Reisepass oder Führerschein, gültig. Ein Schülerausweis reicht nicht.' },
    { id: 'stifte', t: 'Zwei Bleistifte', d: 'Stärke HB, B oder 2B' },
    { id: 'radierer', t: 'Radiergummi', d: 'Weich und sauber, damit nichts schmiert' },
    { id: 'u18', t: 'Unter 18: Einverständniserklärung', d: 'Nur falls deine Einladung sie verlangt. Sonst einfach abhaken.' }] },
  { title: 'Hilfreich', items: [
    { id: 'spitzer', t: 'Spitzer', d: 'Eine stumpfe Mine kostet Zeit' },
    { id: 'marker', t: 'Textmarker oder Buntstifte aus Holz', d: 'Nur fürs Aufgabenheft, nie für den Antwortbogen' },
    { id: 'uhr', t: 'Einfacher Wecker', d: 'Ohne Rechner, ohne Ticken, ohne Piepen. Armbanduhren sind nicht erlaubt.' },
    { id: 'essen', t: 'Essen und Wasser', d: 'Etwas Leichtes, das nicht raschelt' },
    { id: 'kleines', t: 'Taschentücher, Medikamente, Geld', d: 'Alles in einen durchsichtigen Beutel' }] },
  { title: 'Vorher erledigen', items: [
    { id: 'angemeldet', t: 'Angemeldet und bezahlt', d: 'Bis 2. März 2027. Ohne Bezahlung gilt die Anmeldung nicht.' },
    { id: 'probe', t: 'Voller Probelauf', d: 'Mindestens einmal am Stück, mit Pause und auf Papier' },
    { id: 'weg', t: 'Weg geprüft', d: 'Verbindung und eine Ausweichroute notiert' },
    { id: 'schlaf', t: 'Drei Nächte gut geschlafen', d: 'Die Nacht davor zählt weniger, als viele denken' }] },
];
export const CHECK_N = CHECKS.reduce((s, g) => s + g.items.length, 0);
export const AT_HOME = ['Handy', 'Smartwatch und Armbanduhr', 'Taschenrechner', 'Kopfhörer und Ohrstöpsel', 'Kamera', 'Formelsammlung und Notizen'];

export const RULES: string[] = [
  'Nur was auf dem Antwortbogen steht, zählt. Übertrage laufend, nicht erst am Schluss.',
  'Eine Markierung je Aufgabe. Zwei Markierungen gelten als falsch.',
  'Es gibt keine Minuspunkte. Lass kein Feld leer.',
  'Zurückblättern in eine andere Aufgabengruppe ist nicht erlaubt.',
  'Im Heft darfst du schreiben und zeichnen, nur nicht in der Einprägephase.',
];

export interface Slot { at: number; to: number; title: string; sub?: string; area?: AreaId; kind: 'weg' | 'test' | 'pause' }
const PARTS: ([AreaId, number, string] | 'pause')[] = [['natwi', 60, '40 Aufgaben'], ['mednat', 50, '20 Aufgaben'], ['quanti', 50, '20 Aufgaben'], 'pause', ['fakten', 6, '15 Personen einprägen'], ['text', 50, '20 Aufgaben'], ['fakten', 7, '20 Fragen aus dem Gedächtnis'], ['diagramme', 50, '20 Aufgaben'], ['arith', 25, '16 Aufgaben']];
/** Zeitplan in Minuten seit Mitternacht. Testzeit ohne Einweisung und Austeilen, denn deren Dauer ist nicht veröffentlicht. */
export function dayPlan(arrive: number, travel: number, start = 600): Slot[] {
  const leave = arrive - travel - 15, out: Slot[] = [
    { at: leave - 75, to: leave, title: 'Aufstehen und frühstücken', sub: 'Etwas Gewohntes, keine Experimente', kind: 'weg' },
    { at: leave, to: arrive, title: 'Losgehen', sub: `${travel} min Weg und 15 min Reserve`, kind: 'weg' },
    { at: arrive, to: start, title: 'Registrieren und Platz finden', sub: 'Einlass 8:30 bis 9:50 Uhr. Danach kommt niemand mehr hinein.', kind: 'weg' }];
  let t = start;
  for (const p of PARTS) { if (p === 'pause') { out.push({ at: t, to: t + 60, title: 'Mittagspause', sub: 'Erstes Heft und erster Bogen sind abgegeben', kind: 'pause' }); t += 60; } else { const [area, m, sub] = p; out.push({ at: t, to: t + m, title: area === 'fakten' ? (m === 6 ? 'Fakten einprägen' : 'Fakten abrufen') : area === 'mednat' ? 'Med.-naturw. Grundverständnis' : AREA[area].name, sub, area, kind: 'test' }); t += m; } }
  return out;
}
export const hm = (m: number) => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };

/** Die Mittagspause in fünf Schritten: [ab Minute, bis Minute, Titel, Text] */
export const BREAK: [number, number, string, string][] = [
  [0, 10, 'Raus an die Luft', 'Aufstehen, strecken, Toilette. Der Vormittag ist abgegeben und vorbei.'],
  [10, 30, 'Essen und trinken', 'Etwas Leichtes. Ein voller Bauch macht müde.'],
  [30, 45, 'Abschalten', 'Ein paar Schritte gehen, in die Ferne schauen. Keine Lösungen vergleichen.'],
  [45, 55, 'Zurückkommen', 'Noch einmal zur Toilette, dann an den Platz.'],
  [55, 60, 'Route durchgehen', 'Gleich kommen die Fakten. Geh deine Merkroute einmal im Kopf ab.'],
];
/** Schritt der Pause bei `left` verbleibenden Sekunden */
export const breakStep = (left: number, total = 3600) => { const m = (total - left) / 60, i = BREAK.findIndex(([a, b]) => m >= a && m < b); return i < 0 ? (m < 0 ? 0 : BREAK.length - 1) : i; };

/** Was gerade dran ist, abhängig von den Tagen bis zum Test */
export function focusOf(left: number | null): { h: string; t: string } {
  if (left === null || left < 0) return { h: 'Trag deinen Testtag ein', t: 'Dann sagt dir diese Seite, was gerade wichtig ist.' };
  if (left === 0) return { h: 'Heute ist es so weit', t: 'Nichts Neues mehr lernen. Früh los, ruhig atmen, Aufgabe für Aufgabe.' };
  if (left === 1) return { h: 'Morgen ist Testtag', t: 'Tasche packen, Wecker stellen, früh aufhören. Mehr bringt heute nichts.' };
  if (left <= 7) return { h: 'Letzte Woche', t: 'Nur noch auffrischen. Kein voller Probelauf mehr, dafür feste Schlafzeiten.' };
  if (left <= 21) return { h: 'Generalprobe', t: 'Mach jetzt den letzten vollen Probelauf, am besten an einem Samstag ab 10 Uhr.' };
  if (left <= 60) return { h: 'Ausdauer aufbauen', t: 'Alle ein bis zwei Wochen ein voller Probelauf. Danach die Fehler nacharbeiten.' };
  return { h: 'Noch genug Zeit', t: 'Erst die Lektionen, dann die Probeläufe. Ein erster kompletter Durchgang zeigt dir trotzdem früh, worauf du dich einstellst.' };
}
