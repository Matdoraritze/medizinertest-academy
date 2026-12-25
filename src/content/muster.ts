import { author } from '../core/author';
import type { AreaContent, Diff, Draft } from '../core/types';
import { alter, CROP, KINDS, makeScene } from '../lib/pattern';

const x = author('muster');
const NAMES = ['zellen', 'staebchen', 'fasern', 'splitter', 'kristalle', 'blaetter'];
const SK = (d: Diff) => (d === 1 ? 'fehlt' : d === 2 ? 'form' : 'fein');
for (const level of [1, 2, 3] as Diff[]) {
  x.skill(SK(level));
  for (let kind = 0; kind < KINDS; kind++) x.gen(`${NAMES[kind]}-${level}`, level, r => {
    const seed = r.int(1, 9999), sc = makeScene(seed, kind, level), spots: { x: number; y: number }[] = [];
    let guard = 0;
    while (spots.length < 5 && guard++ < 500) {
      const p = { x: r.int(1, 99 - CROP), y: r.int(1, 99 - CROP) };
      if (spots.every(q => Math.hypot(p.x - q.x, p.y - q.y) > (guard < 300 ? 22 : 14))) spots.push(p);
    }
    while (spots.length < 5) spots.push({ x: r.int(1, 99 - CROP), y: r.int(1, 99 - CROP) });
    const L = ['A', 'B', 'C', 'D', 'E'], ok = r.int(0, 4), base = { k: 'pattern' as const, seed, kind, level };
    const errs = L.map(() => r.int(1, 999999));
    const opt = (i: number) => ({ t: L[i], fig: { ...base, crop: spots[i], ...(i === ok ? {} : { err: errs[i] }) } });
    const w: Draft['w'] = L.map((_, i) => i).filter(i => i !== ok).map(i => ({ ...opt(i), why: alter(sc, spots[i], errs[i], level).change.what, trap: 'detail' as const }));
    return { q: 'Welcher Ausschnitt stimmt **exakt** mit einer Stelle des Musters überein?', fig: base, a: opt(ok), w, keep: L, ex: `Ausschnitt **${L[ok]}** ist unverändert. In den anderen ist jeweils genau ein Element verändert – die Stelle ist eingekreist.` };
  });
}
const all = ['fehlt', 'form', 'fein'];
export const muster: AreaContent = {
  templates: x.list,
  skills: { fehlt: 'Fehlendes & Farbe', form: 'Drehung & Größe', fein: 'Feine Abweichungen' },
  lessons: [
    { id: 'raster', title: 'Systematisch schauen', sub: 'Vom Suchen zum Prüfen', skills: ['fehlt'], practice: [1, 1, 1, 1, 1], test: [1, 1, 1, 1, 1], learn: [
      { k: 'text', title: 'Worum es ging', body: 'Im TMS bis 2026: Ein großes Muster, fünf Ausschnitte. **Nur einer** stimmt exakt, die anderen enthalten einen Fehler. 24 Aufgaben in 30 Minuten – **75 Sekunden** pro Aufgabe.\n\nIm TMSnat kommt der Teil nicht mehr vor. Er schult aber genau die Sorgfalt, die du bei Diagrammen brauchst.' },
      { k: 'steps', title: 'Vier Schritte pro Ausschnitt', steps: [['Anker suchen', 'Ein auffälliges Element im Ausschnitt wählen'], ['Verorten', 'Denselben Anker im großen Muster finden'], ['Kreisen', 'Vom Anker aus im Uhrzeigersinn Nachbar für Nachbar vergleichen'], ['Entscheiden', 'Ein Unterschied genügt: **streichen** und weiter']] },
      { k: 'check', q: 'Du findest in Ausschnitt B einen Fehler. Was nun?', opts: ['B streichen und sofort zu C', 'B zu Ende prüfen', 'Den Fehler genau beschreiben', 'Noch einmal A prüfen'], a: 0, ex: 'Ein Fehler reicht. Jede weitere Sekunde ist verloren.' } ] },
    { id: 'anker', title: 'Starke Anker', sub: 'Schneller die richtige Stelle finden', skills: ['fehlt'], practice: [1, 1, 1, 1, 1], test: [1, 1, 1, 1, 1, 1], pace: .9, learn: [
      { k: 'text', title: 'Was ist ein guter Anker?', body: 'Etwas, das im Muster **selten** ist:\n- besonders großes oder kleines Element\n- ungewöhnliche Farbkombination\n- eine Lücke zwischen Elementen\n\nSchlecht: ein Element, das es zwanzigmal gibt.' },
      { k: 'check', q: 'Welcher Anker ist am besten?', opts: ['Die einzige große helle Fläche neben zwei dunklen', 'Ein mittelgroßes Element', 'Die linke obere Ecke des Ausschnitts', 'Die Hintergrundfarbe'], a: 0, ex: 'Je seltener die Kombination, desto schneller findest du sie.' } ] },
    { id: 'form', title: 'Drehung & Größe', sub: 'Unterschiede, die sich verstecken', skills: ['form'], practice: [1, 2, 2, 2, 2], test: [2, 2, 2, 2, 2], learn: [
      { k: 'text', title: 'Richtung vergleichen', body: 'Ab jetzt fehlt nicht nur etwas. Elemente können **gedreht** oder **kleiner** sein.\n\nTrick: Verlängere die Achse eines Elements in Gedanken. **Auf welchen Nachbarn zeigt sie?** Das vergleichst du viel sicherer als einen Winkel.' },
      { k: 'check', q: 'Wie erkennst du eine Drehung am zuverlässigsten?', opts: ['Prüfen, auf welchen Nachbarn das Element zeigt', 'Den Winkel schätzen', 'Die Farbe vergleichen', 'Die Elemente zählen'], a: 0, ex: 'Bezüge zu Nachbarn sind leichter zu vergleichen als absolute Winkel.' } ] },
    { id: 'abstand', title: 'Abstände lesen', sub: 'Die Lücken sind auch ein Muster', skills: ['form'], practice: [2, 2, 2, 2, 2], test: [2, 2, 2, 2, 2, 2], pace: .95, learn: [
      { k: 'text', title: 'Sieh auf den Hintergrund', body: 'Vergleiche nicht nur die Elemente, sondern die **Zwischenräume**. Eine Lücke, die plötzlich größer ist, verrät ein fehlendes, geschrumpftes oder verschobenes Element.' },
      { k: 'check', q: 'Ein Zwischenraum ist im Ausschnitt größer als im Muster. Was kann die Ursache sein?', opts: ['Ein Nachbarelement ist kleiner oder verschoben', 'Der Ausschnitt ist vergrößert', 'Das Muster ist gespiegelt', 'Nichts – das ist normal'], a: 0, ex: 'Alle Ausschnitte haben denselben Maßstab wie das Muster.' } ] },
    { id: 'fein', title: 'Feine Abweichungen', sub: 'Kleine Elemente, kleine Fehler', skills: ['fein'], practice: [2, 3, 3, 3], test: [2, 3, 3, 3, 3], pass: .6, learn: [
      { k: 'text', title: 'Der Fehler sitzt selten in der Mitte', body: 'Unser Blick bleibt an großen Elementen hängen. Deshalb bewusst **klein vor groß** prüfen: erst die kleinen Ringe, dann die großen Formen.' },
      { k: 'check', q: 'Du hast alle fünf geprüft und bei keinem einen Fehler gefunden. Was tun?', opts: ['Bei jedem gezielt nur die kleinen Elemente prüfen', 'Raten', 'Alles noch einmal genauso prüfen', 'Die Aufgabe hat keine Lösung'], a: 0, ex: 'Wechsle die Strategie, statt dieselbe zu wiederholen.' } ] },
    { id: 'tempo', title: '75 Sekunden', sub: 'Original-Tempo, alle Fehlerarten', skills: all, practice: [1, 2, 2, 3, 3], test: [1, 2, 2, 2, 3, 3], learn: [
      { k: 'steps', title: 'Dein Zeitbudget', steps: [['15 s pro Ausschnitt', 'Anker, Kreis, Entscheidung'], ['Nach 60 s', 'Noch zwei übrig? Den verdächtigeren streichen'], ['Nach 75 s', 'Ankreuzen und weiter']] },
      { k: 'check', q: 'Nach drei Ausschnitten hast du drei Fehler gefunden. Lohnt es sich, beide letzten zu prüfen?', opts: ['Nein – findest du in einem den Fehler, ist es der andere', 'Ja, immer beide', 'Nein, einfach raten', 'Ja, und die ersten drei noch einmal'], a: 0, ex: 'Einer von beiden ist richtig. Ein Fehler in D beweist E – und umgekehrt.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: 'Dichteste Muster, feinste Fehler', skills: ['fein', 'form'], practice: [3, 3, 3, 3], test: [2, 3, 3, 3, 3, 3], pass: .6, pace: .9, learn: [
      { k: 'text', title: 'Augen entspannen', body: 'Nach 20 Minuten Muster sieht man nichts mehr. Alle fünf Aufgaben: **3 Sekunden in die Ferne** schauen, blinzeln, weiter. Das kostet 15 Sekunden und spart Fehler.' },
      { k: 'check', q: 'Welche Reihenfolge ist bei schweren Mustern sinnvoll?', opts: ['Kleine Elemente, Drehungen, dann große Flächen', 'Große Flächen, dann raten', 'Von rechts unten nach links oben', 'Zufällig'], a: 0, ex: 'Große Unterschiede siehst du ohnehin sofort.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Muster', sub: '10 Aufgaben im Original-Tempo', skills: all, test: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3], pass: .7 },
};
