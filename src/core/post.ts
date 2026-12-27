import type { Wer } from './boss-form';
import { freunde } from './besuch';
import { dayNum } from './bilder';
import type { Attempt, Day, Profile } from './model';
import { buildWeek, weekCount } from './week';
import { addDays, diffDays, fromKey, weekStart } from '../lib/date';
import { kann } from '../lib/handschrift';

/*
 * Flaschenpost: jeden Sonntag ein Brief von Lotte, aus der Woche davor (Montag bis Samstag).
 * Der Sonntag selbst zählt nicht mit, sonst würde sich ein Brief beim Wiederlesen ändern.
 */
export interface Brief { so: string; anrede: string; absaetze: string[]; gruss: string; ps: string; /** Lexikon-Eintrag, den Lotte dazu malt */ bild: string }

const KOERPER = ['herzkammer', 'synapse', 'alveole', 'auge', 'erythrozyt', 'glomerulus', 'reflexbogen', 'mito', 'pupille', 'sarkomer', 'ohr', 'fresszelle', 'darmzotten', 'dna', 'knochen', 'insulin', 'bakteriophage', 'enzym'];
/** Welche Zeichnung zu welchem Thema passt */
export const MALT: Record<string, string[]> = {
  zelle: ['mito', 'membran', 'golgi', 'osmose'], genetik: ['erbgang', 'mendel'], molgen: ['transkription', 'translation', 'dna'], stoff: ['enzym', 'mito', 'insulin'], nerven: ['synapse', 'aktionspotenzial', 'neuron', 'rueckkopplung'], gentechnik: ['pcr', 'gel', 'plasmid'], evolution: ['chromosom', 'meiose'], sinne: ['auge', 'ohr', 'basilarmembran'],
  atombau: ['atom', 'ion', 'kristall'], reaktion: ['katalysator', 'km'], saeure: ['puffer', 'redox'], organik: ['aromat', 'isomerie', 'proteinfaltung'], huelle: ['atom', 'ion'], phasen: ['hbruecke', 'zentrifuge'], mechanik: ['hebel', 'auftrieb', 'schweredruck'], elektro: ['schaltung'], wellen: ['welle', 'doppler', 'linse'], bewegung: ['zentrifuge', 'hebel'],
  mathe: ['steigung', 'logachse'], geometrie: ['pythagoras', 'radius', 'normalverteilung'], exponentiell: ['exponentiell'], kurven: ['steigung', 'kumuliert'], zusammen: ['punktwolke', 'ausreisser'], experiment: ['vierfelder'], regel: ['rueckkopplung'],
};
const AUF = ['ich sitze gerade am Fenster und denke an dich.', 'das Meer ist heute ganz ruhig. Zeit für einen Brief.', 'hoffentlich ist die Flasche heil bei dir angekommen.', 'es ist Sonntag, und ich habe meine beste Tinte geholt.', 'draußen zieht ein Schwarm vorbei, und alle winken dir.', 'ich habe heute lange geschlafen und dann an dich gedacht.'];
const SCHLUSS = ['Ich drücke dir alle Flossen.', 'Bis morgen, ich warte auf dich.', 'Ich bin stolz auf dich, ganz egal, wie die Woche war.', 'Ruh dich heute aus. Das gehört dazu.', 'Du schaffst das. Ich weiß es.'];
const PS_FREUND: Record<Wer, string> = {
  natwi: 'Oktavia hat mich heute umarmt. Achtmal.', mednat: 'Morla war zum Tee da. Sie hat vorher sogar geklopft.', quanti: 'Baron Blubb hat so gelacht, dass er an die Decke geschwebt ist.', fakten: 'Nebula leuchtet mir jetzt beim Lesen.', text: 'Saga erzählt mir eine Geschichte. Seit Dienstag.', diagramme: 'Zacke hat heute gewinkt. Mit beiden Scheren.',
  arith: 'Turbo war zu Besuch. Genau vier Sekunden lang.', muster: 'Ich spiele Verstecken mit Kasimir. Ich suche noch.', schlauch: 'Karl trägt jetzt eine Schleife. Mit Absicht.', figuren: 'Perla hat mir ihre Perle gezeigt. Ich durfte sie halten.', konz: 'Der Schwarm hat ein Herz geformt. Fast.', blackout: 'Blackout hat jetzt ein Nachtlicht. Er schläft viel besser.',
};
const PS = ['Ich habe eine Muschel gefunden. Sie ist sehr rund.', 'Mein Kissen ist ein Seestern. Er findet das gut.', 'Heute habe ich elf Blasen gemacht. Alle sind nach oben.', 'Eine Krabbe hat meine Lampe geputzt.', 'Ich übe Rückwärtsschwimmen. Es geht vorwärts.', 'Die Flasche war mal ein Zimmer. Der Krebs ist umgezogen.'];

const bis = <T>(x: T[], n: number): T => x[((n % x.length) + x.length) % x.length];
const nurBis = (days: Map<string, Day>, sa: string) => new Map([...days].filter(([k]) => k <= sa));
const lesbar = (name: string) => { const n = name.trim(); return n && n.length <= 18 && [...n].every(kann) ? n : ''; };
export function brief(p: Profile, days: Map<string, Day>, attempts: Attempt[], so: string): Brief {
  const mo = weekStart(so), sa = addDays(mo, 5), nr = Math.round(dayNum(so) / 7), W = buildWeek(nurBis(days, sa), attempts.filter(a => a.day <= sa), mo, sa), n = lesbar(p.name), satz: string[] = [], zu = SCHLUSS, freund = freunde(p);
  satz.push(W.n >= 10 ? `Diese Woche hast du ${W.n} Aufgaben gelöst, ${W.ok} davon richtig.${W.prev >= 10 && W.n > W.prev ? ' Das ist mehr als in der Woche davor!' : ''}` : W.n ? 'Deine Woche war kurz, aber du warst da. Das zählt.' : 'Diese Woche war es still im Riff. Das ist in Ordnung, Pausen gehören dazu.');
  if (W.better[0]) satz.push(`Am meisten freut mich „${W.better[0].name}“. Da bist du richtig gewachsen.`);
  if (W.stuck) satz.push(`„${W.stuck.name}“ ist noch zäh. Fang morgen damit an, zehn Minuten reichen.`); else if (W.n >= 10) satz.push('Nächste Woche traust du dich an etwas Schweres, ja?'); else if (!W.n) satz.push('Fünf Aufgaben morgen, und wir sind wieder drin.');
  const left = p.exam ? diffDays(so, p.exam) : 0; if (left > 0 && left <= 60) satz.push(`Noch ${left} ${left === 1 ? 'Tag' : 'Tage'} bis zu deinem Test. Wir sind gut unterwegs.`); satz.push(bis(zu, nr));
  // Gemalt wird, was gerade zäh ist, sonst, was gewachsen ist, sonst etwas aus dem Körper
  const th = [W.stuck?.skill, ...W.better.map(b => b.skill)].find(s => s && MALT[s]), bild = th ? bis(MALT[th], nr) : bis(KOERPER, nr);
  return { so, anrede: n ? `Hallo ${n},` : 'Hallo du,', absaetze: [bis(AUF, nr), ...satz], gruss: 'Deine Lotte', ps: `PS: ${freund.length && nr % 2 === 0 ? PS_FREUND[bis(freund, nr >> 1)] : bis(PS, nr)}`, bild };
}
const marke = (so: string) => `post:${dayNum(so)}`;
export const gelesen = (p: Profile, so: string) => !!p.rec[marke(so)];
export const alsGelesen = (p: Profile, so: string): Record<string, number> => ({ ...p.rec, [marke(so)]: 1 });
const samstags = (days: Map<string, Day>, so: string) => weekCount(nurBis(days, addDays(so, -1)), weekStart(so));
/** Alle Sonntage mit Post, der neueste zuerst. In langen Pausen kommt nur ein einziger Brief. */
export function sonntage(days: Map<string, Day>, day: string): string[] {
  const erst = [...days.values()].filter(d => d.n > 0 && d.day <= day).map(d => d.day).sort()[0]; if (!erst) return []; const l: string[] = [];
  for (let so = addDays(weekStart(erst), 6); so <= day; so = addDays(so, 7)) if (samstags(days, so) || samstags(days, addDays(so, -7))) l.push(so);
  return l.reverse();
}
/** Treibt gerade eine ungelesene Flasche an? */
export function anLand(p: Profile, days: Map<string, Day>, day: string): string | null { const so = sonntage(days, day)[0]; return so && !gelesen(p, so) ? so : null; }
export const istSonntag = (k: string) => /^\d{4}-\d\d-\d\d$/.test(k) && fromKey(k).getDay() === 0;
