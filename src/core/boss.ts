import { SUBJECT } from '../content/natwi';
import type { AreaId, Task } from './types';

/** Der Abschlusstest eines Bereichs als Kampf: gleiche Aufgaben, gleiche Bestehensgrenze, aber je Bereich eine eigene Spielmechanik. */
export interface BossInfo { name: string; kind: string; story: string; rules: [icon: string, text: string][]; win: string; lose: string; home: string; /** Satz zur zweiten Kampfhälfte */ rage: string }
export const BOSSES: Record<AreaId, BossInfo> = {
  natwi: { name: 'Oktavia', kind: 'Riesenkrake', story: 'Vier ihrer Arme halten je ein Fach fest umklammert.', rules: [['target', 'Du entscheidest, welchen Arm du angreifst: Bio, Chemie, Physik oder Mathe.'], ['bolt', 'Ein Arm lässt los, sobald du dort genug Treffer hast. Das bringt 20 Sekunden extra.']], win: 'Oktavia lässt los und winkt dir zu.', lose: 'Oktavia hält noch zu viel fest.', home: 'spielt Verstecken zwischen den Pflanzen', rage: 'Jetzt peitscht sie das Wasser auf.' },
  mednat: { name: 'Morla', kind: 'Muräne', story: 'Sie wartet in ihrer Höhle und riecht jede Unsicherheit.', rules: [['wave', 'Vor jedem Schlag sagst du, ob du sicher bist.'], ['clock', 'Sicher und richtig bringt 30 Sekunden. Sicher, aber falsch kostet 45. Unsicher bleibt ohne Folgen.']], win: 'Morla zieht sich zufrieden in ihre Höhle zurück.', lose: 'Morla hat dich beim Zögern erwischt.', home: 'schaut neugierig aus ihrer Höhle', rage: 'Sie schiebt sich weit aus ihrer Höhle.' },
  quanti: { name: 'Baron Blubb', kind: 'Kugelfisch', story: 'Je länger du rechnest, desto dicker wird er. Lass ihn nicht platzen.', rules: [['clock', 'Du startest mit knapper Zeit. Jede Antwort lässt Luft ab und gibt dir neue Minuten.'], ['bolt', 'Schnelle Treffer lassen besonders viel Luft ab.']], win: 'Dem Baron ist die Luft ausgegangen.', lose: 'Der Baron ist geplatzt vor Stolz.', home: 'bläht sich nur noch zum Spaß auf', rage: 'Sein Monokel beschlägt vor Zorn.' },
  fakten: { name: 'Nebula', kind: 'Nebelqualle', story: 'Sie hüllt alles in Nebel, was du dir gerade gemerkt hast.', rules: [['grid', 'Hinter jedem Nebelfeld steckt eine Frage. Du wählst die Reihenfolge.'], ['pearl', 'Räumst du eine ganze Reihe frei, liegen dort 3 Perlen.']], win: 'Der Nebel ist weg, die Erinnerung ist da.', lose: 'Der Nebel war diesmal zu dicht.', home: 'leuchtet nachts ganz sanft', rage: 'Ihre Fäden knistern vor Strom.' },
  text: { name: 'Saga', kind: 'Seeschlange', story: 'Sie erzählt endlose Geschichten und hofft, dass du den Faden verlierst.', rules: [['link', 'Richtige Antworten in Folge schmieden eine Kette.'], ['pearl', 'Ab dem dritten Glied bringt jedes weitere eine Perle.']], win: 'Saga hat dir gern zugehört. Du liest wie ein Profi.', lose: 'Saga hat dich mit einer Nebengeschichte abgelenkt.', home: 'schlängelt sich durch die Säulen', rage: 'Jetzt erzählt sie doppelt so laut.' },
  diagramme: { name: 'Zacke', kind: 'Krebs', story: 'Tauziehen um die richtige Achse. Zacke zieht kräftig dagegen.', rules: [['target', 'Jeder Treffer zieht das Seil zu dir, jeder Fehler zu Zacke.'], ['loop', 'Schnelle Treffer geben einen Tausch: Damit wechselst du eine Aufgabe aus.']], win: 'Zacke liegt im Sand und lacht.', lose: 'Zacke hatte den festeren Stand.', home: 'winkt mit beiden Scheren', rage: 'Beide Scheren klappern im Takt.' },
  arith: { name: 'Turbo', kind: 'Schwertfisch', story: 'Ein Wettschwimmen. Er schwimmt gleichmäßig, du mit jeder richtigen Antwort.', rules: [['flag', 'Jeder Treffer bringt dich eine Länge voran.'], ['pearl', 'Bist du im Ziel, bevor er zwei Drittel geschafft hat, gibt es 5 Perlen.']], win: 'Um eine Nasenlänge? Nein, um ein ganzes Schwert.', lose: 'Turbo war zuerst im Ziel.', home: 'dreht schnelle Runden', rage: 'Er legt die Flossen an.' },
  muster: { name: 'Kasimir', kind: 'Sepia', story: 'Er ist perfekt getarnt. Mit jedem Treffer zeigt er Farbe.', rules: [['eye', 'Jeder Treffer deckt eine Stelle seiner Tarnung auf.'], ['clock', 'Drei Treffer in Folge bringen 20 Sekunden.']], win: 'Kasimir leuchtet in allen Farben.', lose: 'Kasimir ist wieder im Sand verschwunden.', home: 'wechselt ständig die Farbe', rage: 'Seine Tarnung flackert.' },
  schlauch: { name: 'Karl', kind: 'Verknoteter Aal', story: 'Er hat sich gründlich verheddert und ist deshalb schlecht gelaunt.', rules: [['target', 'Du wählst, welchen Knoten du löst: locker, mittel oder fest.'], ['clock', 'Ein fester Knoten bringt 15 Sekunden extra.']], win: 'Karl ist entknotet und schwimmt eine Ehrenrunde.', lose: 'Karl hat sich nur noch mehr verheddert.', home: 'macht jetzt freiwillig Schleifen', rage: 'Er zerrt an seinen letzten Knoten.' },
  figuren: { name: 'Perla', kind: 'Riesenmuschel', story: 'Sie gibt ihre Perle nur her, wenn du dich an ihre Muscheln erinnerst.', rules: [['grid', 'Vor dir liegen Muscheln. Du bestimmst, welche du zuerst öffnest.'], ['pearl', 'In dreien steckt eine goldene Perle: 2 Perlen für dich, wenn du richtig liegst.']], win: 'Perla öffnet sich ganz von allein.', lose: 'Perla hat wieder zugeklappt.', home: 'öffnet sich, wenn du vorbeischaust', rage: 'Ihre Schale klappert bedrohlich.' },
  konz: { name: 'Der Schwarm', kind: 'Tausend flinke Fische', story: 'Sie flitzen durcheinander, bis dir die Augen flimmern.', rules: [['grid', 'Zwei große Raster, jedes mit eigener Uhr.'], ['wave', 'Je genauer du bist, desto mehr Fische suchen das Weite.']], win: 'Der Schwarm hat sich aufgelöst.', lose: 'Der Schwarm war zu flink.', home: 'zieht jetzt friedlich seine Bahnen', rage: 'Alle Fische drehen sich zu dir um.' },
};

export interface Fight { n: number; need: number; lives: number; hits: number; miss: number; run: number; best: number; pearls: number; swaps: number }
export const startFight = (n: number, pass: number): Fight => { const need = Math.ceil(n * pass - 1e-9); return { n, need, lives: n - need + 1, hits: 0, miss: 0, run: 0, best: 0, pearls: 0, swaps: 0 }; };
export interface Blow { ok: boolean; secs: number; budget: number; diff: number; /** mednat */ sure?: boolean; /** natwi: dieser Arm lässt gerade los */ arm?: boolean; /** fakten: Reihe frei */ row?: boolean; /** figuren */ gold?: boolean; /** arith: Anteil der Strecke, den Turbo schon geschafft hat */ rival?: number }
export interface Effect { f: Fight; time: number; note: string }
/** Wirkung einer Antwort. Treffer und Fehler zählen überall gleich, nur die Nebenwirkung unterscheidet sich. */
export function blow(a: AreaId, f0: Fight, b: Blow): Effect {
  const f: Fight = { ...f0, hits: f0.hits + (b.ok ? 1 : 0), miss: f0.miss + (b.ok ? 0 : 1), run: b.ok ? f0.run + 1 : 0 }; f.best = Math.max(f.best, f.run);
  let time = 0, note = '';
  const pearls = (n: number) => { f.pearls = Math.min(12, f.pearls + n); };
  switch (a) {
    case 'natwi': if (b.ok && b.arm) { time = 20; note = 'Ein Arm lässt los! 20 Sekunden extra.'; } else note = b.ok ? 'Ihr Griff lockert sich.' : 'Oktavia klammert sich fest.'; break;
    case 'mednat': if (b.sure) { time = b.ok ? 30 : -45; note = b.ok ? 'Sicher und richtig: 30 Sekunden extra.' : 'Zu sicher: 45 Sekunden weg.'; } else note = b.ok ? 'Richtig. Trau dich beim nächsten Mal.' : 'Gut, dass du gezögert hast. Keine Zeit verloren.'; break;
    case 'quanti': if (b.ok && b.secs < b.budget * .66) { time = 20; note = 'Schnell und richtig: Viel Luft abgelassen.'; } else note = b.ok ? 'Etwas Luft ist raus.' : 'Er grinst, aber du hast wieder Zeit.'; break;
    case 'fakten': if (b.ok && b.row) { pearls(3); note = 'Eine ganze Reihe ist frei: 3 Perlen.'; } else note = b.ok ? 'Ein Feld ist frei.' : 'Hier bleibt es neblig.'; break;
    case 'text': if (b.ok && f.run >= 3) { pearls(1); note = `Kette mit ${f.run} Gliedern: 1 Perle.`; } else note = b.ok ? (f.run === 2 ? 'Zwei Glieder. Eins noch bis zur ersten Perle.' : 'Das erste Glied sitzt.') : f0.run ? 'Die Kette ist gerissen.' : 'Kein Glied diesmal.'; break;
    case 'diagramme': if (b.ok && b.secs < b.budget * .66 && f.swaps < 2) { f.swaps++; note = 'Schneller Zug: Du bekommst einen Tausch.'; } else note = b.ok ? 'Das Seil kommt zu dir.' : 'Zacke zieht kräftig.'; break;
    case 'arith': if (b.ok && f.hits === f.need && (b.rival ?? 1) < 2 / 3) { pearls(5); note = 'Weit vor Turbo im Ziel: 5 Perlen.'; } else note = b.ok ? 'Eine Länge weiter.' : 'Du trittst Wasser.'; break;
    case 'muster': if (b.ok && f.run % 3 === 0) { time = 20; note = 'Drei in Folge: 20 Sekunden extra.'; } else note = b.ok ? 'Da schimmert Farbe durch.' : 'Er tarnt sich weiter.'; break;
    case 'schlauch': if (b.ok && b.diff === 3) { time = 15; note = 'Ein fester Knoten: 15 Sekunden extra.'; } else note = b.ok ? 'Ein Knoten weniger.' : 'Der Knoten sitzt noch.'; break;
    case 'figuren': if (b.ok && b.gold) { pearls(2); note = 'Eine goldene Perle!'; } else note = b.gold ? 'Darin lag eine goldene Perle.' : b.ok ? 'Die Muschel öffnet sich.' : 'Die Muschel bleibt zu.'; break;
    case 'konz': note = b.ok ? 'Ein Teil des Schwarms flieht.' : 'Der Schwarm drängt sich dichter.'; break;
  }
  return { f, time, note };
}
export const verdict = (f: Fight): 'open' | 'won' | 'lost' => (f.hits >= f.need ? 'won' : f.miss >= f.lives ? 'lost' : 'open');

/* ── Mechanik-Helfer ── */
export const ARM_NAMES = ['Biologie', 'Chemie', 'Physik', 'Mathematik'];
export const armOf = (t: Task) => Math.max(0, ARM_NAMES.indexOf(SUBJECT[t.skill] ?? ''));
/** Treffer, nach denen ein Arm loslässt */
export const armNeed = (count: number) => Math.max(1, Math.ceil(count * .6));
export const ROW = 5;
/** Anfangszeit beim Kugelfisch; der Rest kommt gleichmäßig mit jeder Antwort dazu, zusammen genau die Testzeit */
export const reserve = (total: number, n: number) => { const start = Math.round(total * .4); return { start, step: (total - start) / n }; };
/** Seilmitte 0 … 1: 0 = bei Zacke, 1 = bei dir */
export const rope = (f: Fight) => Math.max(0, Math.min(1, .5 + f.hits / f.need * .5 - f.miss / f.lives * .5));
export const residents = (passed: (a: AreaId) => boolean) => (Object.keys(BOSSES) as AreaId[]).filter(passed);
