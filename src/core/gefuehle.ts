/*
 * Lottes 30 Gefühle. Jedes ist eine Reihe von Zahlen, deshalb gleitet ein Gesicht weich ins nächste.
 * Lid 1 = offen, 0 = Mitte. Brauen und Mund stehen in denselben Einheiten wie der Kopf (Radius etwa 1).
 */
export interface Mimik {
  /** oberes und unteres Lid, Neigung (plus: böse), Bogen (minus: lachend geschlossen) */ t: number; u: number; n: number; k: number; /** Pupille */ p: number; /** Blick */ gx: number; gy: number;
  /** Mund: Breite, Krümmung, Öffnung, schief, Zunge, Katzenmund */ mb: number; mk: number; mo: number; ms: number; mz: number; mw: number;
  /** Brauen: Höhe, innen tief (plus) oder hoch (minus), Bogen, Deckkraft, links höher */ by: number; bn: number; bk: number; ba: number; bu: number;
  /** Wangen */ w: number; /** Kopf: nicken, drehen, neigen */ hx: number; hy: number; hz: number;
  /** Arme: links und rechts gehoben, nach vorn */ al: number; ar: number; av: number; /** Kiemen: gehoben, Tempo */ ki: number; kt: number; /** Wippen: Höhe und Tempo */ hu: number; ht: number; /** Zittern */ zi: number; /** kaut auf der Lippe */ kau: number;
}
export type Zusatz = 'zzz' | 'traene' | 'schweiss' | 'herzen' | 'sterne' | 'frage' | 'ausruf' | 'birne' | 'spirale' | 'noten' | 'schnee' | 'blasen' | 'glanz' | 'magen';
export interface Gefuehl { id: string; name: string; /** Wann es kommt */ wann: string; m: Mimik; z?: Zusatz }

const RUHE: Mimik = { t: 1.2, u: -1.3, n: 0, k: 0, p: .74, gx: 0, gy: 0, mb: .36, mk: .34, mo: 0, ms: 0, mz: 0, mw: 0, by: .52, bn: 0, bk: .03, ba: 0, bu: 0, w: .75, hx: 0, hy: 0, hz: 0, al: 0, ar: 0, av: 0, ki: 0, kt: 1, hu: .035, ht: 1, zi: 0, kau: 0 };
const g = (id: string, name: string, wann: string, m: Partial<Mimik>, z?: Zusatz): Gefuehl => ({ id, name, wann, m: { ...RUHE, ...m }, z });
const ZU_FROH = { t: 0, u: .02, k: -.95 }, ZU_MUEDE = { t: -.18, u: -.16, k: .75 };
export const GEFUEHLE: Gefuehl[] = [
  g('froh', 'Froh', 'Wenn du vorbeischaust', {}),
  g('begeistert', 'Begeistert', 'Nach einer starken Runde', { ...ZU_FROH, mb: .36, mk: .18, mo: .36, mz: .8, w: 1, al: 2.1, ar: 2.1, ki: .8, kt: 1.6, hu: .12, ht: 2.2 }),
  g('staunend', 'Staunend', 'Bei einem neuen Rekord', { p: .92, mb: .15, mk: 0, mo: .26, by: .66, bk: .1, ba: 1, w: .8, al: .9, ar: .9, ki: 1, kt: 1.2, hx: -.08 }, 'ausruf'),
  g('nachdenklich', 'Nachdenklich', 'Beim Wiederholen', { gx: .34, gy: .3, t: .9, mb: .17, mk: -.06, ms: .16, by: .58, bk: .05, ba: 1, bu: .07, hz: .12, hx: -.05, ar: 1.5, av: 1, ki: -.1, kt: .6 }),
  g('konzentriert', 'Konzentriert', 'Vor einer Simulation', { t: .74, u: -.98, n: .1, p: .7, mb: .24, mk: .16, ms: .05, by: .49, bn: .035, ba: 1, ki: .3, kt: .8, hu: .025, hx: .03, av: .3 }),
  g('traurig', 'Traurig', 'Wenn eine Runde danebenging', { t: .62, n: -.42, gy: -.22, mb: .24, mk: -.34, by: .55, bn: -.12, ba: 1, w: .5, hx: .16, ki: -.9, kt: .5, hu: .02, ht: .6 }),
  g('schlafend', 'Schlafend', 'Am späten Abend', { ...ZU_MUEDE, mb: .13, mk: .2, hx: .22, hz: .1, ki: -.5, kt: .4, hu: .05, ht: .45 }, 'zzz'),
  g('gaehnend', 'Gähnend', 'Wenn es spät wird', { ...ZU_MUEDE, k: .4, mb: .21, mk: 0, mo: .4, mz: .7, by: .64, bk: .08, ba: 1, hx: -.2, ar: 1.7, av: .9, ki: -.2, kt: .5, hu: .04, ht: .5 }),
  g('verschlafen', 'Verschlafen', 'Ganz früh am Morgen', { t: .1, u: -1, n: -.12, p: .7, mb: .2, mk: -.04, ms: .1, by: .55, bk: .06, ba: .8, hz: -.12, hx: .1, al: .8, av: .6, ki: -.6, kt: .4, ht: .5 }),
  g('stolz', 'Stolz', 'Wenn dein Tagesziel geschafft ist', { ...ZU_FROH, mb: .4, mk: .42, by: .6, bk: .05, ba: .9, hx: -.2, w: .95, al: .75, ar: .75, av: -.4, ki: .7, kt: .9, hu: .05 }, 'glanz'),
  g('neugierig', 'Neugierig', 'Wenn etwas Neues wartet', { p: .86, gx: -.24, gy: .05, mb: .2, mk: .22, mo: .05, by: .6, bk: .08, ba: .9, bu: .05, hz: -.2, hy: -.12, ki: .7, kt: 1.4 }, 'frage'),
  g('nervoes', 'Nervös', 'Vor schweren Aufgaben kaut sie auf der Lippe', { t: 1.1, p: .62, gx: .2, mb: .26, mk: -.1, ms: .05, mw: .8, by: .6, bn: -.13, ba: 1, w: .55, al: 1, ar: 1, av: 1.2, ki: -.3, kt: 2.2, zi: .4, kau: 1 }, 'schweiss'),
  g('mutig', 'Mutig', 'Vor einem Boss', { t: .62, u: -1, n: .34, mb: .34, mk: .24, ms: .08, by: .45, bn: .1, ba: 1, hx: -.08, al: .7, ar: 1.9, ki: .9, kt: 1.4, hu: .05, ht: 1.6 }),
  g('kaempferisch', 'Kämpferisch', 'Mitten im Bosskampf', { t: .42, u: -.7, n: .52, mb: .32, mk: .04, mo: .14, by: .41, bn: .15, ba: 1, w: .9, hx: .06, al: 1.3, ar: 1.3, av: 1.1, ki: 1, kt: 2, hu: .06, ht: 2.6 }),
  g('erschrocken', 'Erschrocken', 'Wenn ein Boss zuschlägt', { p: .5, mb: .24, mk: -.18, mo: .3, mw: .3, by: .72, bn: -.08, bk: .06, ba: 1, w: .4, hx: -.12, al: 1.9, ar: 1.9, ki: 1.2, kt: 2.4, zi: .8 }, 'ausruf'),
  g('erleichtert', 'Erleichtert', 'Wenn es gerade so gereicht hat', { ...ZU_MUEDE, k: -.6, mb: .24, mk: .22, mo: .08, by: .6, bn: -.1, ba: .9, hx: .08, ar: 1.8, av: .5, ki: -.1, kt: .6, ht: .7 }, 'schweiss'),
  g('verlegen', 'Verlegen', 'Wenn du sie sehr oft antippst', { t: .72, gx: .3, gy: -.3, mb: .18, mk: .2, ms: -.12, by: .6, bn: -.1, ba: .9, w: 1.35, hz: .16, hx: .12, al: 1.2, ar: 1.2, av: 1.4, ki: -.3 }),
  g('kichernd', 'Kichernd', 'Wenn du sie kitzelst', { ...ZU_FROH, mb: .3, mk: .24, mo: .22, mz: .7, mw: .3, w: 1.1, hz: .12, al: 1.4, ar: 1.4, av: 1.3, ki: .5, kt: 2.4, hu: .06, ht: 4, zi: .35 }, 'noten'),
  g('schwindelig', 'Schwindelig', 'Wenn du sie zu schnell drehst', { t: 1.2, p: .01, mb: .26, mk: -.04, mw: 1, by: .6, bn: -.06, ba: 1, hz: .16, al: .9, ar: 1.2, ki: -.4, kt: .8, hu: .04 }, 'spirale'),
  g('hungrig', 'Hungrig', 'Zur Futterzeit', { p: .92, gy: .12, mb: .27, mk: .3, mo: .1, mz: .95, by: .62, bn: -.06, bk: .05, ba: .8, ar: .5, al: .5, av: 1.5, ki: .3, hx: -.05 }, 'magen'),
  g('satt', 'Rundum zufrieden', 'Nach dem Füttern', { ...ZU_FROH, k: -.7, mb: .3, mk: .4, mz: 0, w: 1.05, al: .55, ar: .55, av: 1.5, ki: -.2, kt: .5, ht: .6, hz: -.06 }, 'blasen'),
  g('verliebt', 'Hin und weg', 'Bei hundert Prozent', { ...ZU_FROH, mb: .32, mk: .36, mo: .12, mz: .5, w: 1.4, hz: .14, al: 1, ar: 1, av: 1.5, ki: .6, kt: 1.2, hu: .06, ht: 1.4 }, 'herzen'),
  g('sehnsucht', 'Voller Sehnsucht', 'Wenn du ein paar Tage weg warst', { t: .95, n: -.3, p: .96, gy: .16, mb: .2, mk: -.12, by: .6, bn: -.13, ba: 1, hx: -.06, hz: .08, ki: -.7, kt: .5, al: .3, ar: .3, av: 1.2 }, 'traene'),
  g('troestend', 'Tröstend', 'Nach einer schweren Runde', { t: .82, n: -.16, mb: .3, mk: .3, by: .58, bn: -.09, ba: .9, w: .9, hz: -.14, al: 1.1, ar: 1.1, av: 1, ki: -.1, kt: .6, ht: .7 }),
  g('skeptisch', 'Skeptisch', 'Im Fallen-Trainer', { t: .34, u: -.62, gx: -.3, mb: .22, mk: -.05, ms: .2, by: .52, bk: .02, bn: .05, ba: 1, bu: .12, hz: .08, hy: .12, ki: .1, kt: .7 }, 'frage'),
  g('geistesblitz', 'Geistesblitz', 'Wenn ein alter Fehler endlich sitzt', { p: .9, mb: .34, mk: .22, mo: .24, mz: .5, by: .68, bk: .07, ba: 1, ar: 2.5, ki: 1.1, kt: 1.6, hx: -.1, hu: .06, ht: 1.8 }, 'birne'),
  g('frech', 'Frech', 'Wenn du sie antippst', { t: 1.1, mb: .32, mk: .3, mw: 1, mz: .9, mo: .07, ms: .07, by: .55, bn: .04, ba: .7, bu: .06, w: .95, hz: -.15, ki: .6, kt: 1.3 }),
  g('cool', 'Lässig', 'Ab sieben Tagen in Folge', { t: .2, u: -1.1, n: .06, gx: .16, mb: .3, mk: .12, ms: .24, by: .5, bn: .03, bk: .02, ba: 1, bu: -.07, hz: -.1, hx: -.07, al: .5, ar: .5, av: -.5, ki: .3, kt: .6, ht: .7 }, 'sterne'),
  g('frierend', 'Frierend', 'An Wintermorgen', { t: .5, u: -.8, n: -.2, mb: .3, mk: -.02, mw: 1, by: .52, bn: -.08, ba: 1, w: 1.2, al: 1.1, ar: 1.1, av: 1.7, ki: -.6, kt: 2, zi: 1, hx: .1 }, 'schnee'),
  g('geruehrt', 'Gerührt', 'Wenn ein ganzer Bereich geschafft ist', { ...ZU_FROH, n: -.1, k: -.8, mb: .3, mk: .34, mo: .14, mz: .5, by: .62, bn: -.13, ba: 1, w: 1.2, al: 1, ar: 1, av: 1.5, ki: .4, kt: .9, hu: .05 }, 'traene'),
];
export const GEFUEHL: Record<string, Gefuehl> = Object.fromEntries(GEFUEHLE.map(x => [x.id, x]));
/** Die sieben Grundstimmungen der gezeichneten Lotte */
export const STIMMUNG = { happy: 'froh', think: 'nachdenklich', wow: 'staunend', sad: 'traurig', sleep: 'schlafend', focus: 'konzentriert', joy: 'begeistert' } as const;
export const mische = (a: Mimik, b: Mimik, k: number): Mimik => { const o = { ...a }; for (const x in o) { const q = x as keyof Mimik; o[q] = a[q] + (b[q] - a[q]) * k; } return o; };

/* ── Wann fühlt sie was? ── */
export interface Lage { stunde: number; /** 0 = Januar */ monat: number; /** Abendmodus */ abend: boolean; /** Tage seit der letzten Aufgabe, −1: noch nie */ pause: number; /** Tage bis zum Test, −1 ohne Termin */ bis: number; ziel: boolean; fertig: boolean; puls: number; /** Art des nächsten Schritts */ schritt?: string; /** Boss wartet */ boss?: boolean; /** zählt mit, damit sie nicht jeden Tag gleich schaut */ tag: number }
/** Lottes Gesicht auf der Startseite. Das Wichtigste zuerst: Schlaf, Wiedersehen, Testtag, Tagesziel. */
export function gefuehlHeute(l: Lage): string {
  if (l.abend) return l.stunde >= 22 || l.stunde < 4 ? 'schlafend' : 'gaehnend';
  if (l.pause >= 3) return 'sehnsucht'; if (l.bis >= 0 && l.bis <= 2) return 'nervoes'; if (l.ziel || l.fertig) return 'stolz';
  if (l.stunde < 7) return 'verschlafen'; if (l.stunde < 9 && (l.monat === 11 || l.monat < 2)) return 'frierend';
  if (l.boss) return 'mutig'; if (l.schritt === 'review' || l.schritt === 'fallen' || l.schritt === 'kur') return 'nachdenklich'; if (l.schritt === 'exam' || l.schritt === 'resume') return 'konzentriert';
  if (l.puls >= 7 && l.tag % 2 === 0) return 'cool'; return l.tag % 3 === 1 ? 'neugierig' : 'froh';
}
/** Gesicht am Ende einer Runde */
export function gefuehlErgebnis(o: { share: number; n: number; passed?: boolean; need?: number; record?: boolean; /** ein alter Fehler sitzt jetzt */ back?: boolean; /** ganzer Bereich geschafft */ bereich?: boolean }): string {
  if (o.passed === false) return o.share < .4 ? 'traurig' : 'troestend'; if (o.bereich) return 'geruehrt'; if (o.share >= .999 && o.n >= 5) return 'verliebt'; if (o.record) return 'staunend'; if (o.back && o.share >= .6) return 'geistesblitz';
  if (o.passed && o.need !== undefined && o.share < o.need + .08) return 'erleichtert'; return o.share >= .8 ? 'begeistert' : o.share >= .6 ? 'froh' : o.share >= .35 ? 'troestend' : 'traurig';
}
export const GEF = 'gef:';
/** Welche Gefühle du an ihr schon gesehen hast */
export const gesehen = (rec: Record<string, number>): string[] => GEFUEHLE.filter(g => rec[GEF + g.id]).map(g => g.id);
