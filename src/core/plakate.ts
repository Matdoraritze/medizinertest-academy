import type { AreaId } from './types';

/** Ein Filmplakat: Bild liegt unter plakate/<id>.webp, gemalt von tools/plakate/malen.mjs */
export interface Plakat { id: string; area: AreaId | 'finale'; boss: boolean; titel: string[]; satz: string; /** Zeile ganz unten */ fuss: string; farbe: string }
const p = (id: string, titel: string[], satz: string, fuss: string, farbe: string): Plakat => ({ id, area: id.replace('boss-', '') as Plakat['area'], boss: id.startsWith('boss-'), titel, satz, fuss, farbe });
export const PLAKATE: Plakat[] = [
  p('natwi', ['Natur', 'wissenschaften'], 'Vier Fächer. Ein Tauchgang.', 'Eine Reise durch den Algenwald', '#fff4c8'),
  p('mednat', ['Grund', 'verständnis'], 'Jeder Satz zählt.', 'Eine Reise durch den Korallengarten', '#ffe2b8'),
  p('quanti', ['Quanti'], 'Wer die Einheiten kennt, kommt nach oben.', 'Eine Reise über die Basaltsäulen', '#ffe08a'),
  p('fakten', ['Fakten', 'lernen'], 'Fünfzehn Gesichter. Sechs Minuten.', 'Eine Nacht im Schiffswrack', '#ffd27a'),
  p('text', ['Text', 'verständnis'], 'Die Antwort steht schon da.', 'Eine Reise in die versunkene Bibliothek', '#fff0c4'),
  p('diagramme', ['Diagramme'], 'Reite die Kurve.', 'Ein Sommer in der Sonnenbucht', '#fff3d0'),
  p('arith', ['Arithmetik'], 'Sechzehn Aufgaben. Kein Taschenrechner.', 'Eine Reise in die Kristallgrotte', '#ffd8f4'),
  p('muster', ['Muster'], 'Nur ein Ausschnitt passt.', 'Unter dem Dach vom Seerosenteich', '#f2ffc4'),
  p('schlauch', ['Schlauch', 'figuren'], 'Von wo schaust du?', 'Eine Reise durch das Röhrenfeld', '#ffe2a8'),
  p('figuren', ['Figuren'], 'Eine Scherbe ist schwarz. Welche?', 'Eine Reise zum Scherbenhügel', '#ffd9ff'),
  p('konz', ['Konzentration'], 'Um dich tobt es. In dir ist Ruhe.', 'Eine Stunde im Schwarmriff', '#eafcff'),
  p('boss-natwi', ['Oktavia'], 'Acht Arme. Vier Fächer.', 'Die Riesenkrake aus dem Algenwald', '#d9b0ff'),
  p('boss-mednat', ['Morla'], 'Sie riecht jede Unsicherheit.', 'Die Muräne aus dem Korallengarten', '#ffc45a'),
  p('boss-quanti', ['Baron Blubb'], 'Gleich platzt er.', 'Der Kugelfisch von den Basaltsäulen', '#ffb04a'),
  p('boss-fakten', ['Nebula'], 'Was hast du dir gemerkt?', 'Die Nebelqualle aus dem Schiffswrack', '#ffa8dc'),
  p('boss-text', ['Saga'], 'Verlier nicht den Faden.', 'Die Seeschlange aus der versunkenen Bibliothek', '#8af0d8'),
  p('boss-diagramme', ['Zacke'], 'Zwölf Uhr mittags am Meeresgrund.', 'Der Krebs aus der Sonnenbucht', '#ff7a4a'),
  p('boss-arith', ['Turbo'], 'Rechne schneller, als er schwimmt.', 'Der Schwertfisch aus der Kristallgrotte', '#8ab8ff'),
  p('boss-muster', ['Kasimir'], 'Du hast ihn längst gesehen.', 'Die Sepia aus dem Seerosenteich', '#e8f08a'),
  p('boss-schlauch', ['Karl'], 'Dieser Knoten geht aufs Ganze.', 'Der verknotete Aal aus dem Röhrenfeld', '#8ae88a'),
  p('boss-figuren', ['Perla'], 'Ihre Perle gibt es nicht geschenkt.', 'Die Riesenmuschel vom Scherbenhügel', '#ffd06a'),
  p('boss-konz', ['Der Schwarm'], 'Tausend Fische. Ein Blick.', 'Die Räuber vom Schwarmriff', '#a8e4ff'),
  p('boss-finale', ['Blackout'], 'Er löscht das Licht. Du hast noch eins.', 'Der Letzte, der zwischen dir und dem Test steht', '#c4a0ff'),
];
export const PLAKAT = Object.fromEntries(PLAKATE.map(x => [x.id, x])) as Record<string, Plakat>;
/** Was ein Vorleseprogramm sagt */
export const plakatText = (x: Plakat) => `${x.boss ? 'Bossplakat' : 'Plakat'} ${x.titel.join('').replace(/([a-zäöü])(Aufgaben|Lernen)$/, '$1 $2')}: ${x.satz}`;
