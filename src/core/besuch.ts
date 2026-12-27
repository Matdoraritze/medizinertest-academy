import type { Wer } from './boss-form';
import { BOSSES, residents } from './boss';
import { isPassed } from './engine';
import type { Profile } from './model';

/*
 * Besiegte Bosse sind jetzt Freunde: Sie kommen klein und friedlich in Lottes Höhle vorbei.
 * Jeder hat einen Gruß und zwei Tricks für seinen eigenen Bereich.
 */
export const SPRUCH: Record<Wer, [gruss: string, ...tricks: string[]]> = {
  natwi: ['Acht Arme, und ich umarme jetzt lieber.', 'Streich zuerst, was sicher falsch ist. Dann lies den Rest noch einmal.', 'Achte auf „immer“ und „nie“. Solche Sätze kippen oft.'],
  mednat: ['Bei euch ist es gemütlicher als in meiner Höhle.', 'Entscheide nur mit dem Text. Dein Vorwissen darf nichts dazudichten.', 'Schreib dir auf, was steigt und was fällt. Dann folge der Kette.'],
  quanti: ['Ich blase mich nur noch zum Spaß auf.', 'Schreib zuerst die Einheiten hin. Oft zeigen sie dir den Rechenweg.', 'Überschlag zuerst. Die Zehnerpotenz trennt die meisten Antworten.'],
  fakten: ['Ich vernebele nichts mehr. Versprochen.', 'Bau dir zu jedem Patienten ein Bild. Je verrückter, desto besser.', 'Frag dich nach zehn Minuten selbst ab, statt noch einmal zu lesen.'],
  text: ['Soll ich euch eine Geschichte erzählen? Eine kurze!', 'Notier neben jedem Absatz drei Wörter. Dann findest du alles wieder.', 'Vorsicht bei „nicht“ und „nur“. Dort steckt oft die Falle.'],
  diagramme: ['Scheren sind auch zum Winken da.', 'Lies zuerst die Achsen: Größe, Einheit, wo sie anfängt.', 'Frag bei jeder Aussage: Steht das wirklich im Bild?'],
  arith: ['Heute mal ganz langsam. Na ja. Fast.', 'Runde, bevor du rechnest. Genau wird es erst, wenn zwei Antworten nah beieinanderliegen.', 'Zerleg 17 mal 6 in 10 mal 6 und 7 mal 6.'],
  muster: ['Findest du mich? Ich bin genau hier.', 'Vergleich Ecke für Ecke, immer in derselben Reihenfolge.', 'Schau zuerst dorthin, wo viele kleine Teile liegen. Da versteckt sich der Unterschied gern.'],
  schlauch: ['Endlich ohne Knoten. Das fühlt sich gut an.', 'Fang bei einem Ende an und folge ihm bis zur ersten Kreuzung.', 'Von rechts gesehen liegt links, was vorher vorn war.'],
  figuren: ['Meine Perle? Die zeige ich dir gern.', 'Gib jeder Figur einen Namen. Namen bleiben hängen.', 'Merk dir vor allem, welcher Teil schwarz ist. Nur danach wird gefragt.'],
  konz: ['Wir schwimmen jetzt in Reihen. Meistens.', 'Ein gleichmäßiger Takt schlägt jeden Sprint.', 'Verrutscht? Nicht zurückgehen. Weiter in der nächsten Zeile.'],
  blackout: ['Ich habe ein Licht mitgebracht. Ja, ich.', 'Kopf leer? Stift weg, dreimal lang ausatmen, dann die nächste Aufgabe.', 'Ein Aussetzer dauert Sekunden. Lang wird er nur durch die Angst davor.'],
};
export const nameVon = (w: Wer) => (w === 'blackout' ? 'Blackout' : BOSSES[w].name);
/** Alle, die schon Freunde sind */
export const freunde = (p: Profile): Wer[] => [...residents(a => isPassed(p, a, 'boss')), ...(p.rec['finale:won'] ? ['blackout' as const] : [])];
/** Wer heute vorbeikommt: jeden Tag jemand anderes, reihum, höchstens zwei */
export function besuch(p: Profile, tag: number, max = 2): Wer[] { const l = freunde(p), n = l.length; if (!n) return []; const a = ((tag * 2) % n + n) % n; return n < 3 ? l.slice(0, max) : [l[a], l[(a + 1) % n]].slice(0, max); }
/** Platz in der Höhle: Schwebt oder sitzt im Sand */
export const SITZT: Partial<Record<Wer, true>> = { diagramme: true, figuren: true };
