/** Sammelalbum: Meeresbewohner als Karten. Freigeschaltet wird nur durch Lernen, nichts ist käuflich oder zufällig. */
import type { Profile } from './model';

export type Selten = 1 | 2 | 3;
export const SELTEN: Record<Selten, string> = { 1: 'Selten', 2: 'Sehr selten', 3: 'Legendär' };
export interface Karte { id: string; name: string; latein: string; s: Selten; /** eine Tatsache aus dem Lehrbuch */ fakt: string; /** wie man sie bekommt */ wie: string; prog: (p: Profile) => [number, number]; /** schwimmt ins Aquarium */ schwimmt?: boolean }

const bestanden = (p: Profile) => Object.values(p.lessons).filter(l => l.passed).length;
const bosse = (p: Profile) => Object.entries(p.lessons).filter(([k, l]) => k.endsWith('/boss') && l.passed).length;
const K = (id: string, s: Selten, name: string, latein: string, wie: string, prog: Karte['prog'], fakt: string, schwimmt?: boolean): Karte => ({ id, s, name, latein, wie, prog, fakt, schwimmt });

export const KARTEN: Karte[] = [
  K('clownfisch', 1, 'Clownfisch', 'Amphiprion ocellaris', 'Bestehe deine erste Lektion.', p => [bestanden(p), 1], 'Er lebt zwischen den Nesselfäden von Seeanemonen. Eine Schleimschicht schützt ihn davor, selbst genesselt zu werden.', true),
  K('seestern', 1, 'Seestern', 'Asterias rubens', 'Löse 25 Aufgaben richtig.', p => [p.count.correct, 25], 'Er läuft auf vielen kleinen Saugfüßchen, die ein Wassergefäßsystem in seinem Körper bewegt.'),
  K('ohrenqualle', 1, 'Ohrenqualle', 'Aurelia aurita', 'Lerne 3 Tage in Folge.', p => [p.streak.best, 3], 'Sie hat kein Gehirn, sondern ein Nervennetz. Die vier Ringe in ihrem Schirm sind die Geschlechtsorgane.', true),
  K('krabbe', 1, 'Strandkrabbe', 'Carcinus maenas', 'Erledige 5 Wiederholungsrunden.', p => [p.count.reviews, 5], 'Ihr Außenskelett wächst nicht mit. Um größer zu werden, muss sie sich häuten.'),
  K('einsiedler', 1, 'Einsiedlerkrebs', 'Pagurus bernhardus', 'Bestehe 5 Lektionen.', p => [bestanden(p), 5], 'Sein Hinterleib ist weich. Deshalb zieht er in leere Schneckenhäuser und wechselt sie, wenn er wächst.'),
  K('seepferdchen', 1, 'Seepferdchen', 'Hippocampus guttulatus', 'Löse 100 Aufgaben richtig.', p => [p.count.correct, 100], 'Hier ist das Männchen schwanger: Es trägt die Eier in einer Bruttasche, bis die Jungen schlüpfen.', true),
  K('kugelfisch', 1, 'Kugelfisch', 'Takifugu rubripes', 'Löse 10 schwere Aufgaben richtig.', p => [p.count.hard, 10], 'Sein Gift Tetrodotoxin blockiert spannungsabhängige Natriumkanäle. Nerven können dann keine Aktionspotentiale mehr bilden.', true),
  K('rochen', 1, 'Stechrochen', 'Dasyatis pastinaca', 'Beende eine Simulation.', p => [p.count.exams, 1], 'Sein Skelett besteht wie das der Haie aus Knorpel, nicht aus Knochen.', true),
  K('delfin', 1, 'Delfin', 'Tursiops truncatus', 'Schaffe 10 Punkte in einer Blitzrunde.', p => [p.best.blitz, 10], 'Beim Schlafen ruht immer nur eine Hirnhälfte. Die andere bleibt wach und steuert das Auftauchen zum Atmen.', true),
  K('schildkroete', 1, 'Meeresschildkröte', 'Chelonia mydas', 'Bestehe 15 Lektionen.', p => [bestanden(p), 15], 'Ob aus einem Ei ein Weibchen oder ein Männchen wird, entscheidet die Temperatur im Nest.', true),
  K('krake', 2, 'Krake', 'Octopus vulgaris', 'Besiege deinen ersten Boss.', p => [bosse(p), 1], 'Er hat drei Herzen. Sein Blut ist bläulich, weil es Sauerstoff mit kupferhaltigem Hämocyanin transportiert.'),
  K('kalmar', 2, 'Kalmar', 'Loligo forbesii', 'Löse 300 Aufgaben richtig.', p => [p.count.correct, 300], 'An seinen Riesenaxonen klärten Hodgkin und Huxley, wie ein Aktionspotential entsteht.', true),
  K('seehase', 2, 'Seehase', 'Aplysia californica', 'Erledige 30 Wiederholungsrunden.', p => [p.count.reviews, 30], 'An dieser Meeresschnecke zeigte Eric Kandel, dass Lernen die Stärke von Synapsen verändert.'),
  K('leuchtqualle', 2, 'Leuchtqualle', 'Aequorea victoria', 'Lerne 7 Tage in Folge.', p => [p.streak.best, 7], 'Aus ihr stammt das grün fluoreszierende Protein GFP, mit dem man heute Vorgänge in Zellen sichtbar macht.', true),
  K('pfeilschwanz', 2, 'Pfeilschwanzkrebs', 'Limulus polyphemus', 'Schließe 5 Tests ohne Fehler ab.', p => [p.count.perfect, 5], 'Ein Extrakt aus seinen blauen Blutzellen weist bakterielle Endotoxine nach: der LAL-Test.'),
  K('blauwal', 3, 'Blauwal', 'Balaenoptera musculus', 'Lerne 30 Tage in Folge.', p => [p.streak.best, 30], 'Das größte bekannte Tier. Beim Tauchen kann sein Herz auf wenige Schläge pro Minute verlangsamen.', true),
  K('quastenflosser', 3, 'Quastenflosser', 'Latimeria chalumnae', 'Besiege 5 Bosse.', p => [bosse(p), 5], 'Er galt als seit Millionen Jahren ausgestorben, bis 1938 vor Südafrika ein Tier gefangen wurde.', true),
  K('unsterblich', 3, 'Unsterbliche Qualle', 'Turritopsis dohrnii', 'Lerne 100 Tage in Folge.', p => [p.streak.best, 100], 'Als erwachsene Qualle kann sie sich zurück in einen Polypen verwandeln und ihr Leben neu beginnen.', true),
];
export const KARTE = Object.fromEntries(KARTEN.map(k => [k.id, k])) as Record<string, Karte>;
export const hatKarte = (p: Profile, id: string) => p.rec[`karte:${id}`] !== undefined;
/** Verdient, aber noch nicht im Album */
export const neueKarten = (p: Profile) => KARTEN.filter(k => { if (hatKarte(p, k.id)) return false; const [a, b] = k.prog(p); return a >= b; });
/** Die neuesten sechs Tiere schwimmen im Aquarium */
export const gaeste = (p: Profile) => KARTEN.filter(k => k.schwimmt && hatKarte(p, k.id)).sort((a, b) => p.rec[`karte:${b.id}`] - p.rec[`karte:${a.id}`]).slice(0, 6);
