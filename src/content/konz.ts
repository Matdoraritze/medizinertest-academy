import type { AreaContent, Diff, Step } from '../core/types';
import type { Rng } from '../lib/rng';
import { RULES } from '../lib/grid';

const g = (rule: string, diff: Diff, secs: number, points: number, r: Rng): Step => ({ t: 'grid', rule, diff, secs, points, seed: r.int(1, 9_999_999) });
const L = (rules: string[], d: [Diff, Diff], secs: [number, number]) => (phase: 'practice' | 'test', r: Rng): Step[] =>
  phase === 'practice' ? r.sample(rules, 2).map(q => g(q, d[0], secs[0], 4, r)).concat(rules.length === 1 ? [g(rules[0], d[0], secs[0], 4, r)] : []) : [g(r.pick(rules), d[1], secs[1], 10, r)];
const T = ['bq', 'zehn', 'pfeil', 'rahmen'];

export const konz: AreaContent = {
  templates: [],
  skills: Object.fromEntries(RULES.map(r => [r.id, r.name])),
  lessons: [
    { id: 'fluss', title: 'In den Fluss kommen', sub: 'Eine Regel, ein Rhythmus', skills: ['bq'], build: L(['bq'], [1, 1], [75, 60]), learn: [
      { k: 'text', title: 'Worum es ging', body: 'Bis 2021 Teil des TMS: **1.600 Zeichen in 8 Minuten**, markiert wird nach einer Regel. Kein Wissen, kein Trick – nur Tempo und Sorgfalt.\n\nIm TMSnat gibt es den Teil nicht. Als **Fokus-Training** zum Aufwärmen ist er ideal.' },
      { k: 'text', title: 'So wird gewertet', body: 'Es zählt alles **bis zu deiner letzten Markierung**:\n\n- richtig markiert: **+1**\n- falsch markiert: **−1**\n- übersehen: **−1**\n\nAlso Zeile für Zeile arbeiten und nie springen.' },
      { k: 'steps', title: 'Rhythmus finden', steps: [['Ein Auge voraus', 'Während der Finger markiert, liest das Auge schon das nächste Paar.'], ['Gleichmäßig', 'Lieber konstant als sprinten und stocken.'], ['Nicht zurück', 'Kein Kontrollblick. Vertrauen und weiter.']] },
      { k: 'check', q: 'Regel: „b, auf das ein q folgt“. Wie viele Treffer hat **b q b b q d b q**?', opts: ['3', '4', '2', '5'], a: 0, ex: 'bq · b · bq · d · bq → drei.' } ] },
    { id: 'zahlen', title: 'Zahlenpaare', sub: 'Zehn auf einen Blick', skills: ['zehn'], build: L(['zehn'], [1, 1], [80, 65]), learn: [
      { k: 'text', title: 'Paare statt Rechnen', body: 'Rechne nicht „3 plus 7“. **Erkenne** das Paar:\n\n1|9 · 2|8 · 3|7 · 4|6 · 5|5\n\nAchtung: Paare können sich **überlappen**. In 3 7 3 sind sowohl die erste 3 als auch die 7 Treffer.' },
      { k: 'check', q: 'Wie viele Treffer hat **4 6 4 5 5 2 9 1**?', opts: ['4', '3', '5', '2'], a: 0, ex: '4|6, 6|4, 5|5, 9|1 → vier. Markiert wird jeweils die linke Zahl.' } ] },
    { id: 'pfeile', title: 'Rückwärts denken', sub: 'Bedingung vor dem Zeichen', skills: ['pfeil'], build: L(['pfeil'], [1, 2], [75, 85]), learn: [
      { k: 'text', title: 'Such das Seltenere', body: 'Bei „markiere ↑, wenn davor ← steht“ suchst du nicht ↑, sondern **← ↑ als Einheit**. Sprich es innerlich als ein Wort.' },
      { k: 'check', q: '**← ↑ ↑ ← ↓ ↑ ← ↑** – wie viele Treffer?', opts: ['2', '3', '4', '1'], a: 0, ex: 'Erstes ← ↑ und letztes ← ↑. Das zweite ↑ hat ein ↑ davor, das dritte ein ↓.' } ] },
    { id: 'rahmen', title: 'Beide Seiten im Blick', sub: 'Drei Zeichen gleichzeitig', skills: ['rahmen'], build: L(['rahmen'], [1, 2], [80, 90]), learn: [
      { k: 'text', title: 'Weiter Blick', body: 'Jetzt zählen **beide** Nachbarn. Richte den Blick auf das o und nimm links und rechts gleichzeitig wahr, statt drei Zeichen nacheinander zu lesen.' },
      { k: 'check', q: '**n o n o u o u** – wie viele o sind eingerahmt?', opts: ['2', '3', '1', '0'], a: 0, ex: 'n o n ✓, n o u ✗, u o u ✓.' } ] },
    { id: 'wechsel', title: 'Regelwechsel', sub: 'Schnell umstellen', skills: T, build: L(T, [2, 2], [90, 85]), learn: [
      { k: 'text', title: 'Neue Regel, neuer Kopf', body: 'Nach einem Wechsel arbeitet das Gehirn kurz mit der **alten** Regel weiter. Gegenmittel: Regel laut sagen und die **erste Zeile bewusst langsam** bearbeiten.' },
      { k: 'check', q: 'Was hilft direkt nach einem Regelwechsel?', opts: ['Erste Zeile bewusst langsam', 'Sofort Höchsttempo', 'Alte Regel wiederholen', 'Erste Zeile auslassen'], a: 0, ex: 'Fünf Sekunden Umstellung verhindern eine Zeile voller Fehler.' } ] },
    { id: 'ausdauer', title: 'Ausdauer', sub: 'Große Raster, langer Atem', skills: T, build: L(T, [2, 3], [80, 130]), learn: [
      { k: 'text', title: 'Der Einbruch kommt', body: 'Nach etwa einer Minute lässt die Genauigkeit nach. Normal. Halte dagegen:\n\n- Schultern locker, ausatmen\n- alle 5 Zeilen einmal blinzeln\n- Tempo minimal senken statt Fehler machen' },
      { k: 'check', q: 'Du merkst, dass du unsicher wirst. Beste Reaktion?', opts: ['Tempo leicht senken', 'Zwei Zeilen überspringen', 'Alles noch einmal prüfen', 'Schneller werden'], a: 0, ex: 'Übersprungene Zeilen zählen als Fehler, sobald du danach markierst.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: 'Schnell und nahezu fehlerfrei', skills: T, build: L(T, [3, 3], [115, 105]), pass: .75, learn: [
      { k: 'text', title: 'Sauber schlägt schnell', body: 'Ein Fehler kostet so viel wie ein Treffer bringt. Bei 95 % Genauigkeit lohnt sich mehr Tempo, unter 90 % nicht.' },
      { k: 'check', q: '40 Treffer, 2 falsche, 3 übersehene von 60 möglichen. Punkte?', opts: ['35', '40', '45', '38'], a: 0, ex: '40 − 2 − 3 = 35.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Konzentration', sub: 'Zwei große Raster hintereinander', skills: T, pass: .75, build: (_p, r) => r.sample(T, 2).map(q => g(q, 3, 125, 10, r)) },
};
