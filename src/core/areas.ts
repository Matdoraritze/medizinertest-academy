import type { Area, AreaId } from './types';

/** Reihenfolge = offizielle Reihenfolge am Testtag (geplante Zusammensetzung des TMSnat, Stand 26.06.2026). */
export const AREAS: Area[] = [
  { id: 'natwi', name: 'Naturwissenschaftliche Kenntnisse', short: 'Naturwissenschaften', hue: 165, exam: true, n: 40, mins: 60, secs: 90, blurb: 'Bio, Chemie, Physik und Mathe auf Abiturniveau', official: '40 Aufgaben in 60 Minuten. Der einzige Teil, für den du Fachwissen brauchst und der sich damit am besten lernen lässt.' },
  { id: 'mednat', name: 'Medizinisch-naturwissenschaftliches Grundverständnis', short: 'Grundverständnis', hue: 25, exam: true, n: 20, mins: 50, secs: 150, blurb: 'Kurze Fachtexte lesen und logisch schließen', official: '20 Aufgaben in 50 Minuten. Alles Nötige steht im Text. Geprüft wird, was daraus wirklich folgt.' },
  { id: 'quanti', name: 'Quantitative und formale Probleme', short: 'Quanti', hue: 262, exam: true, n: 20, mins: 50, secs: 150, blurb: 'Mit Größen, Einheiten und Formeln rechnen', official: '20 Aufgaben in 50 Minuten, ohne Taschenrechner. Formeln werden angegeben, Mittelstufen-Mathe musst du mitbringen.' },
  { id: 'fakten', name: 'Fakten lernen', short: 'Fakten lernen', hue: 350, exam: true, n: 20, mins: 7, secs: 21, blurb: '15 Personen in 6 Minuten einprägen', official: '15 Personen in 6 Minuten einprägen, dann 50 Minuten Textverständnis, dann 20 Fragen in 7 Minuten.' },
  { id: 'text', name: 'Textverständnis', short: 'Textverständnis', hue: 215, exam: true, n: 20, mins: 50, secs: 150, blurb: 'Lehrbuchtexte zügig und genau auswerten', official: '20 Aufgaben in 50 Minuten zu mehreren lehrbuchähnlichen Texten. Der Text bleibt beim Antworten sichtbar.' },
  { id: 'diagramme', name: 'Diagramme und Tabellen', short: 'Diagramme', hue: 75, exam: true, n: 20, mins: 50, secs: 150, blurb: 'Daten ablesen, vergleichen, richtig deuten', official: '20 Aufgaben in 50 Minuten. Alle Informationen stecken in Abbildung und Begleittext.' },
  { id: 'arith', name: 'Arithmetisches Problemlösen', short: 'Arithmetik', hue: 305, exam: true, n: 16, mins: 25, secs: 94, blurb: 'Textaufgaben schnell in Rechnungen übersetzen', official: '16 Aufgaben in 25 Minuten, ohne Taschenrechner, ganz am Ende des Testtags.' },
  { id: 'muster', name: 'Muster zuordnen', short: 'Muster', hue: 130, exam: false, n: 24, mins: 30, secs: 75, blurb: 'Den fehlerfreien Bildausschnitt finden', official: 'Bis November 2026 Teil des TMS: 24 Aufgaben in 30 Minuten.' },
  { id: 'schlauch', name: 'Schlauchfiguren', short: 'Schlauchfiguren', hue: 45, exam: false, n: 24, mins: 15, secs: 38, blurb: 'Räumlich denken: Von wo schaust du?', official: 'Bis November 2026 Teil des TMS: 24 Aufgaben in 15 Minuten.' },
  { id: 'figuren', name: 'Figuren lernen', short: 'Figuren', hue: 285, exam: false, n: 20, mins: 5, secs: 15, blurb: '20 Figuren und ihre schwarze Fläche merken', official: 'Bis November 2026 Teil des TMS: 20 Figuren in 4 Minuten einprägen, 5 Minuten Abfrage.' },
  { id: 'konz', name: 'Konzentriertes und sorgfältiges Arbeiten', short: 'Konzentration', hue: 190, exam: false, n: 1, mins: 8, secs: 60, blurb: 'Zeichen nach Regel markieren, schnell und sauber', official: 'Bis 2021 Teil des TMS: 1.600 Zeichen in 8 Minuten. Als Fokus-Training weiterhin nützlich.' },
];
export const AREA = Object.fromEntries(AREAS.map(a => [a.id, a])) as Record<AreaId, Area>;
export const EXAM_AREAS = AREAS.filter(a => a.exam);
export const CLASSIC_AREAS = AREAS.filter(a => !a.exam);
/** Anteil an den 156 gewerteten Aufgaben */
export const EXAM_TOTAL = EXAM_AREAS.reduce((s, a) => s + a.n, 0);
