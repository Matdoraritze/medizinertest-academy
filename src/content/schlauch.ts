import { author } from '../core/author';
import type { AreaContent, Diff, TubeView } from '../core/types';
import { VIEWS } from '../lib/tube';

const x = author('schlauch');
const LABEL: Record<TubeView, string> = { vorne: 'von vorne', rechts: 'von rechts', links: 'von links', oben: 'von oben', unten: 'von unten', hinten: 'von hinten' };
const KEEP = VIEWS.map(v => LABEL[v]);
const OPP: Partial<Record<TubeView, TubeView>> = { rechts: 'links', links: 'rechts', oben: 'unten', unten: 'oben' };
const TIP: Record<TubeView, string> = {
  rechts: 'Von rechts gilt: Was in der Vorderansicht **vorne** liegt, erscheint jetzt **links**. Die Höhe bleibt gleich.',
  links: 'Von links gilt: Was in der Vorderansicht **vorne** liegt, erscheint jetzt **rechts**. Die Höhe bleibt gleich.',
  oben: 'Von oben gilt: Links bleibt links. Was **vorne** liegt, erscheint jetzt **unten** im Bild, was oben war, liegt nah bei dir.',
  unten: 'Von unten gilt: Links bleibt links. Was **vorne** liegt, erscheint jetzt **oben** im Bild, was unten war, liegt nah bei dir.',
  hinten: 'Von hinten gilt: Alles ist **spiegelverkehrt** – links wird rechts. Die Höhe bleibt gleich.', vorne: '',
};
for (const level of [1, 2, 3] as Diff[]) {
  x.skill(level === 1 ? 'einfach' : level === 2 ? 'windung' : 'doppelt');
  const views: TubeView[][] = level === 1 ? [['rechts', 'links'], ['oben', 'unten', 'hinten']] : [VIEWS];
  views.forEach((vs, i) => x.gen(`${['einfach', 'windung', 'doppelt'][level - 1]}${views.length > 1 ? (i ? '-hoch' : '-seite') : ''}`, level, r => {
    const seed = r.int(1, 999999), v = r.pick(vs);
    return { q: 'Links siehst du den Würfel **von vorne**. Von wo wird er im **rechten** Bild betrachtet?', fig: { k: 'tube', seed, level, view: v, pair: true }, a: LABEL[v],
      w: VIEWS.filter(o => o !== v).map(o => [LABEL[o], o === OPP[v] ? 'Gegenseite: Der Umriss ist gespiegelt.' : TIP[o], 'seite'] as [string, string, 'seite']), keep: KEEP, ex: TIP[v] };
  }));
}
const all = ['einfach', 'windung', 'doppelt'];
export const schlauch: AreaContent = {
  templates: x.list,
  skills: { einfach: 'Einfache Schläuche', windung: 'Verschlungene Schläuche', doppelt: 'Zwei Schläuche' },
  lessons: [
    { id: 'wuerfel', title: 'Um den Würfel gehen', sub: 'Rechts, links – was wandert wohin?', skills: ['einfach'], practice: [1, 1, 1, 1, 1], test: [1, 1, 1, 1, 1], learn: [
      { k: 'text', title: 'Worum es ging', body: 'Im TMS bis 2026: Ein Schlauch in einem durchsichtigen Würfel, einmal von vorne, einmal aus einer anderen Richtung. **24 Aufgaben in 15 Minuten** – rund 37 Sekunden pro Aufgabe.\n\nIm TMSnat gestrichen, als Training für räumliches Denken weiterhin lohnend.' },
      { k: 'widget', title: 'Dreh ihn selbst', body: 'Zieh am Würfel oder tippe auf eine Ansicht. Achte auf **ein** Schlauchende und verfolge, wohin es wandert.', w: 'cube' },
      { k: 'text', title: 'Die erste Regel', body: 'Seitliche Ansichten ändern die **Höhe** nicht. Was oben ist, bleibt oben.\n\n- **von rechts**: vorne → **links** im Bild\n- **von links**: vorne → **rechts** im Bild\n- **von hinten**: links ↔ rechts gespiegelt' },
      { k: 'check', q: 'Ein Schlauchende ist vorne unten rechts. Du schaust von **rechts**. Wo siehst du es?', opts: ['links unten', 'rechts unten', 'links oben', 'rechts oben'], a: 0, ex: 'Von rechts betrachtet liegt „vorne“ links. Die Höhe bleibt: unten.' } ] },
    { id: 'oben', title: 'Oben & unten', sub: 'Die Vogelperspektive', skills: ['einfach'], practice: [1, 1, 1, 1, 1], test: [1, 1, 1, 1, 1], learn: [
      { k: 'text', title: 'Die zweite Regel', body: 'Bei Ansichten von oben und unten bleibt **links links** und rechts rechts.\n\n- **von oben**: vorne → **unten** im Bild\n- **von unten**: vorne → **oben** im Bild\n\nStell dir vor, du kippst den Würfel zu dir oder von dir weg.' },
      { k: 'widget', title: 'Kippen', body: 'Kippe den Würfel nach oben und unten. Welche Seite kommt auf dich zu?', w: 'cube' },
      { k: 'check', q: 'Ein Ende liegt hinten links oben. Du schaust von **oben**. Wo siehst du es?', opts: ['links oben, nah bei dir', 'links unten, nah bei dir', 'rechts oben, weit weg', 'links oben, weit weg'], a: 0, ex: 'Hinten → oben im Bild. Links bleibt links. Was oben lag, ist dir jetzt am nächsten.' } ] },
    { id: 'enden', title: 'Folge einem Ende', sub: 'Ein Punkt genügt', skills: ['einfach', 'windung'], practice: [1, 1, 2, 2, 2], test: [1, 2, 2, 2, 2], learn: [
      { k: 'steps', title: 'Das 3-Schritte-Verfahren', steps: [['Ein Ende wählen', 'Am besten eines in einer Ecke'], ['Höhe prüfen', 'Gleich hoch? → rechts, links oder hinten. Sonst → oben oder unten'], ['Seite prüfen', 'Liegt es jetzt links oder rechts? Damit ist es entschieden']] },
      { k: 'check', q: 'Beide Enden sind im zweiten Bild auf derselben Höhe wie im ersten. Welche Ansichten scheiden aus?', opts: ['oben und unten', 'rechts und links', 'nur hinten', 'keine'], a: 0, ex: 'Von oben und unten geht die Höheninformation verloren – beide Enden auf exakt gleicher Höhe wäre Zufall.' } ] },
    { id: 'tiefe', title: 'Vorne oder hinten?', sub: 'Überkreuzungen lesen', skills: ['windung'], practice: [2, 2, 2, 2, 2], test: [2, 2, 2, 2, 2, 2], learn: [
      { k: 'text', title: 'Was verdeckt was?', body: 'An jeder Überkreuzung siehst du, welcher Teil **vorne** liegt. Das ist die Information, die rechts von links und oben von unten trennt.\n\nDer verdeckende Teil liegt näher bei dir – also in der Seitenansicht von rechts **links**.' },
      { k: 'check', q: 'In der Vorderansicht verdeckt Schleife A die Schleife B. Von **links** gesehen liegt A …', opts: ['weiter rechts als B', 'weiter links als B', 'genau hinter B', 'höher als B'], a: 0, ex: 'A liegt vorne. Von links betrachtet erscheint „vorne“ rechts.' } ] },
    { id: 'tempo', title: '37 Sekunden', sub: 'Original-Tempo', skills: ['einfach', 'windung'], practice: [1, 2, 2, 2, 2], test: [1, 1, 2, 2, 2, 2, 2], pace: .95, learn: [
      { k: 'text', title: 'Ausschließen statt drehen', body: 'Du musst den Würfel nicht im Kopf drehen. Zwei Fragen reichen:\n\n1. **Höhe gleich?** → trennt {rechts, links, hinten} von {oben, unten}\n2. **Gespiegelt?** → hinten. Sonst: Wo ist „vorne“?' },
      { k: 'check', q: 'Das zweite Bild ist das genaue Spiegelbild des Umrisses der Vorderansicht. Ansicht?', opts: ['von hinten', 'von rechts', 'von links', 'von oben'], a: 0, ex: 'Nur von hinten entsteht derselbe Umriss gespiegelt.' } ] },
    { id: 'doppelt', title: 'Zwei Schläuche', sub: 'Einen verfolgen, den anderen ignorieren', skills: ['doppelt'], practice: [2, 3, 3, 3], test: [3, 3, 3, 3, 3], pass: .6, learn: [
      { k: 'text', title: 'Weniger ansehen', body: 'Zwei Schläuche verwirren nur, wenn du beide verfolgst. **Such dir den einfacheren** und nutze ihn allein. Der zweite dient zur Kontrolle.' },
      { k: 'check', q: 'Welcher Schlauch eignet sich besser?', opts: ['Der mit einem Ende in einer Ecke', 'Der mit den meisten Windungen', 'Immer der vordere', 'Immer der dunklere'], a: 0, ex: 'Ecken sind in jeder Ansicht eindeutig zu verorten.' } ] },
    { id: 'experte', title: 'Expertenmodus', sub: 'Alles gemischt, 30 Sekunden', skills: ['windung', 'doppelt'], practice: [2, 3, 3, 3], test: [2, 2, 3, 3, 3, 3], pass: .6, pace: .8, learn: [
      { k: 'text', title: 'Zweimal prüfen, aber anders', body: 'Entscheide mit einem Ende. Kontrolliere mit **einer Überkreuzung** – nicht mit demselben Ende noch einmal. So findest du Links-rechts-Fehler.' },
      { k: 'check', q: 'Von **unten** gesehen erscheint, was vorne lag, …', opts: ['oben im Bild', 'unten im Bild', 'links im Bild', 'rechts im Bild'], a: 0, ex: 'Du kippst den Würfel nach hinten: Die Vorderseite wandert nach oben.' } ] },
  ],
  boss: { id: 'boss', title: 'Abschlusstest Schlauchfiguren', sub: '12 Aufgaben im Original-Tempo', skills: all, test: [1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3], pass: .7 },
};
