import { plain } from '../components/rich';
import { lessonsOf } from '../content';
import { BILDER } from '../content/bilder';
import { KIND, LEX } from '../content/lexikon';
import { AREA, AREAS } from './areas';
import { FAELLE } from './faelle';
import { FILMS } from './films';
import { KURVEN } from './kurven';
import { LABORE } from './labor';
import { MODELLE } from './modelle';
import { REISEN } from './reisen';
import { LAGEN, ORTE } from './roentgen';
import { STUFEN } from './klein';
import { THEATER } from './theater';
import { WANDEL } from './wandel';
import type { AreaId } from './types';

export type Art = 'lektion' | 'lex' | 'film' | 'bild' | 'modell' | 'probier' | 'app';
export const ART: Record<Art, string> = { lex: 'Nachschlagewerk', lektion: 'Lektionen', film: 'Erklärfilme', bild: 'Merkbilder', modell: '3D-Modelle', probier: 'Ausprobieren', app: 'In der App' };
export interface Fund { art: Art; id: string; t: string; s: string; to: string; /** Welt für das kleine Bild */ w?: string; /** Lektion: Bereich und Platz im Pfad */ area?: AreaId; i?: number; /** Stelle im Text, wenn nur dort etwas passt */ stelle?: string }
interface Doc extends Fund { T: string; W: string[]; B: string; roh: string }

/** Klein, ohne Punkte und ß; die Länge bleibt gleich, damit sich Fundstellen im Original wiederfinden */
const klein = (s: string) => s.toLowerCase().replace(/[äàâ]/g, 'a').replace(/[öô]/g, 'o').replace(/[üû]/g, 'u').replace(/ß/g, 's').replace(/[éèê]/g, 'e').replace(/­/g, ' ');
/** Eingabe: auch „ae“ statt „ä“ und „ss“ statt „ß“ */
const formen = (s: string) => { const a = klein(s), b = a.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/ss/g, 's'); return a === b ? [a] : [a, b]; };
const LEER = new Set('der die das und oder von in im was ist wie ein eine zu zum zur mit für auf den dem des bei'.split(' '));
const woerter = (s: string) => klein(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Alles, was die App kann. Titel | Beschreibung | Adresse | weitere Suchwörter */
const APP = `Heute|Dein Tagesplan|/|start startseite plan heute
Fehler auffrischen|Falsch gelöste Aufgaben kommen wieder|/play/review|wiederholung wiederholen falsch vergessen
Fallen-Trainer|Falsche Antworten entlarven|/play/fallen|denkfehler distraktor
Fehlerkur|Fünf Tage gegen deinen häufigsten Fehler|/kur|denkfehler schwäche
Ausprobieren|Röntgenblick, Labore, Fälle und Reisen|/ausprobieren|labor experiment spielen
Fall-Detektiv|Hinweis für Hinweis zur Diagnose|/faelle|patient krankheit diagnose rätsel
Lottes Theater|Sie verkleidet sich und spielt es dir vor|/theater|bühne schauspiel kostüm vorspielen
Formeln umstellen|Jedes Zeichen wandert an seinen Platz|/formeln|umformen gleichung auflösen bruch physik
Kurve zeichnen|Verlauf malen, dann den echten sehen|/kurven|diagramm graph malen
Abendfrage|Was weißt du von heute noch?|/abendfrage|abends erinnern wiederholen
Merkliste|Aufgaben mit Stern und die letzten 20|/merkliste|gemerkt stern gespeichert favoriten lesezeichen zuletzt verlauf
Wahr oder falsch|Aussagen nach links oder rechts wischen|/play/wahr|aussagen wischen karten
Blitzrunde|90 Sekunden, so viele wie möglich|/play/blitz|schnell zeit rekord
Tempotraining|Zeitfresser erkennen und überspringen|/tempo|zeit schnell takt
Stresstraining|Voller Saal, knappe Zeit, ruhiger Kopf|/play/stress|nerven lärm druck
Kopfrechnen|Überschlagen, Brüche, Zehnerpotenzen|/kopfrechnen|rechnen mathe einmaleins
Merktechniken|Gedächtnispalast, Merk-Sprint, Eselsbrücken|/merken|gedächtnis palast loci route
Eselsbrücken|Merksätze lesen und eigene schreiben|/merken/bruecken|merksatz merkhilfe
Eigene Runde|Bereich, Schwierigkeit und Länge selbst wählen|/training/frei|frei üben auswahl
Testsimulation|Unter echten Zeiten, ohne Hilfe|/exam|prüfung simulation probetest generalprobe
Prüfungstag|Ablauf, Packliste und Pausenplan|/pruefungstag|testtag checkliste antwortbogen
Tauchkarte|Dein Plan bis zum Testtag|/plan|termin datum testtermin lernplan plan wochen countdown
Analyse|Stärken, Schwächen und Verlauf|/analyse|statistik fortschritt auswertung
Themenkarte|Alle Themen der Naturwissenschaften|/themen|übersicht stoff katalog
Gedächtnisriff|Welche Themen gerade verblassen|/riff|vergessen auffrischen korallen
Einstufungstest|Bekanntes überspringen|/play/einstufung|einstufen niveau
Riff im Zeitraffer|Vier Wochen Lernen in zehn Sekunden|/riff/zeitraffer|wachsen korallen film rückblick
Montagsfilm|Zehn Sekunden Vorschau auf deine Woche|/montag|vorschau woche plan trailer
Wochenrückblick|Deine Woche in Bildern|/woche|bericht zusammenfassung
Lottes Aquarium|Füttern und einrichten|/aquarium|axolotl fische deko
Sammlung|Pokale, Karten und besiegte Bosse|/trophaeen|trophäen album abzeichen
Shop|Perlen gegen Farben und Deko tauschen|/shop|kaufen perlen design
Einstellungen|Ton, Darstellung, Sicherung|/einstellungen|dunkel hell schriftgröße ton musik takt bewegung daten löschen sicherung backup
Durchatmen|Eine Minute Ruhe|/atmen|atmen entspannen blackout nervös
Der Endgegner|Das große Finale|/play/finale|boss finale
Klassik-Module|Teile des früheren TMS|/klassik|schlauchfiguren muster figuren konzentration`;

const LABW: Record<string, string> = { erbgang: 'vererbung stammbaum mendel kreuzung gen allel', strom: 'widerstand spannung reihe parallel ohm lampe elektrizität' };
let docs: Doc[] | null = null;
const doc = (f: Fund, words: string, body = ''): Doc => { const roh = plain(body).replace(/\s+/g, ' '); return { ...f, t: plain(f.t), s: plain(f.s), T: klein(plain(f.t)), W: [...new Set(woerter(plain(`${f.t} ${words}`)))], B: klein(roh), roh }; };
function alle(): Doc[] {
  if (docs) return docs;
  docs = [
    ...AREAS.flatMap(a => lessonsOf(a.id).filter(l => l.id !== 'boss').map((l, i) => doc({ art: 'lektion', id: `${a.id}/${l.id}`, t: l.title, s: `${AREA[a.id].name}, Lektion ${i + 1}`, to: `/lesson/${a.id}/${l.id}`, w: a.id, area: a.id, i }, l.sub, l.learn.map(c => (c.k === 'check' ? `${c.q} ${c.ex}` : c.k === 'example' ? `${c.title}. ${c.q} ${c.steps.join(' ')} ${c.result}` : c.k === 'steps' ? `${c.title}. ${c.body ?? ''} ${c.steps.map(x => x.join(': ')).join(' ')}` : `${c.title}. ${c.body}`)).join(' ')))),
    ...LEX.map(e => doc({ art: 'lex', id: e.id, t: e.title, s: `${KIND[e.kind]}, ${e.field}`, to: `/lexikon/${e.id}` }, e.words.join(' '), `${e.formula ? `${e.formula}. ` : ''}${e.body}`)),
    ...FILMS.map(f => doc({ art: 'film', id: f.id, t: f.title, s: f.sub, to: `/film/${f.id}`, w: f.w }, `${f.sub} film video`, `${f.check.q} ${f.check.ex}`)),
    ...BILDER.map(b => doc({ art: 'bild', id: b.id, t: b.title, s: b.sub, to: `/bilder/${b.id}`, w: b.w }, `${b.sub} ${b.spots.map(s => s.f).join(' ')}`, `${b.tale} ${b.spots.map(s => `${s.f}: ${s.t}`).join(' ')}`)),
    ...MODELLE.map(m => doc({ art: 'modell', id: m.id, t: m.title, s: m.sub, to: `/modelle/${m.id}`, w: m.w }, `${m.sub} ${m.tabs.map(t => `${t.label} ${t.teile.map(x => x.n).join(' ')}`).join(' ')} modell 3d`, m.tabs.flatMap(t => t.teile.map(x => `${x.n}: ${x.t}`)).join(' '))),
    ...LABORE.map(l => doc({ art: 'probier', id: l.id, t: l.title, s: l.sub, to: `/labor/${l.id}`, w: 'natwi' }, `${l.n} labor versuch experiment ${LABW[l.id] ?? ''}`)),
    ...KURVEN.map(k => doc({ art: 'probier', id: `kurve/${k.id}`, t: k.title, s: `Kurve zeichnen, ${k.sub}`, to: `/kurven/${k.id}`, w: k.w }, `${k.sub} kurve verlauf diagramm zeichnen`, `${k.q} ${k.ex}`)),
    // Ohne Diagnose und Auflösung, sonst verrät die Suche den Fall
    ...FAELLE.map(f => doc({ art: 'probier', id: `fall/${f.id}`, t: f.title, s: `Fall-Detektiv, ${f.wer}`, to: `/faelle/${f.id}`, w: f.w }, 'fall detektiv diagnose rätsel', f.intro)),
    ...REISEN.map(r => doc({ art: 'probier', id: `reise/${r.id}`, t: r.title, s: `Körperreise, ${r.sub}`, to: `/reise/${r.id}`, w: r.w }, `${r.sub} ${r.s.map(x => x.n).join(' ')} blut blutkörperchen kreislauf reise`, r.s.map(x => `${x.n}: ${x.t}`).join(' '))),
    doc({ art: 'probier', id: 'roentgen', t: 'Röntgenblick', s: 'Knochen, Organe und Gefäße unter dem Finger', to: '/roentgen', w: 'see' }, `anatomie skelett körper lupe suchspiel ${LAGEN.flatMap(l => ORTE[l.id].map(o => o.n)).join(' ')}`, LAGEN.flatMap(l => ORTE[l.id].map(o => `${o.n}: ${o.t}`)).join(' ')),
    doc({ art: 'probier', id: 'klein', t: 'Reise ins Kleine', s: 'Vom Menschen bis zum Atomkern', to: '/klein', w: 'natwi' }, `größen zoom mikrometer nanometer einheiten schätzen ${STUFEN.map(s => s.n).join(' ')}`, STUFEN.map(s => `${s.n}: ${s.t}`).join(' ')),
    ...THEATER.map(s => doc({ art: 'probier', id: `theater/${s.id}`, t: s.title, s: `Lottes Theater: ${s.rolle}`, to: `/theater/${s.id}`, w: s.w }, `theater bühne schauspiel lotte ${s.rolle}`, s.szenen.map(x => x.t).join(' '))),
    ...WANDEL.map(w => doc({ art: 'probier', id: `wandel/${w.id}`, t: `${w.t}: ${w.k}`, s: 'Gesund und krank vergleichen', to: `/wandel/${w.id}`, w: w.w }, 'gesund krank krankheit vergleich', `${w.g} ${w.x} ${w.f}`)),
    ...APP.split('\n').map(l => { const [t, s, to, w] = l.split('|'); return doc({ art: 'app', id: to, t, s, to }, `${w} ${s}`); }),
  ];
  return docs;
}
/** Abstand zweier Wörter: Vertauschen, Fehlen, Zuviel und Verwechseln zählen je eins */
export function abstand(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1; let v: number[] = [], z = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; let kl = i; for (let j = 1; j <= b.length; j++) { let x = Math.min(z[j] + 1, n[j - 1] + 1, z[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) x = Math.min(x, v[j - 2] + 1); n[j] = x; kl = Math.min(kl, x); } if (kl > max) return max + 1; v = z; z = n; }
  return z[b.length];
}
function punkte(d: Doc, x: string): number {
  const tw = d.T.split(/[^a-z0-9]+/);
  if (tw.includes(x)) return 100; if (tw.some(w => w.startsWith(x))) return 82; 
  if (d.W.includes(x)) return 58; if (d.W.some(w => w.startsWith(x))) return 50; if (x.length < 3) return 0;
  // Mitten im Wort („niere“ in „Klonieren“) zählt weniger als eine echte Erwähnung im Text
  const i = d.B.search(new RegExp(`(?:^|[^a-z0-9])${x.replace(/[^a-z0-9]/g, '.')}`)); if (i >= 0) return 28; if (x.length > 3 && d.W.some(w => w.includes(x))) return 24; return x.length > 3 && d.B.includes(x) ? 9 : 0;
}
const BONUS: Record<Art, number> = { lex: 6, lektion: 4, film: 3, bild: 2, modell: 2, probier: 2, app: 5 };
/** Ausschnitt um die erste Fundstelle */
function stelle(d: Doc, x: string): string | undefined { const i = d.B.indexOf(x); if (i < 0) return undefined; let a = Math.max(0, i - 34); if (a) a = d.roh.indexOf(' ', a) + 1 || a; let b = Math.min(d.roh.length, i + 62); if (b < d.roh.length) b = Math.max(i + x.length, d.roh.lastIndexOf(' ', b)); return `${a ? '… ' : ''}${d.roh.slice(a, b).trim()}${b < d.roh.length ? ' …' : ''}`; }
export interface Suche { gruppen: { art: Art; l: Fund[] }[]; n: number; /** So wurde die Eingabe verstanden, wenn sie einen Tippfehler hatte */ statt?: string; /** gesuchte Wörter zum Hervorheben */ x: string[] }
export function suche(q: string): Suche {
  let teile = q.trim().split(/[\s,;]+/).filter(Boolean); const ohne = teile.filter(t => !LEER.has(t.toLowerCase())); if (ohne.length) teile = ohne;
  if (!teile.length || teile.join('').length < 2) return { gruppen: [], n: 0, x: [] };
  const such = (t: string[]) => alle().flatMap(d => { let s = 0; const treffer: string[] = []; for (const w of t) { let best = 0, was = ''; for (const f of formen(w)) { const p = punkte(d, f); if (p > best) { best = p; was = f; } } if (!best) return []; s += best; if (best === 28 || best === 9) treffer.push(was); } return [{ d, s: s / t.length + BONUS[d.art], im: treffer[0] }]; });
  let l = such(teile), statt: string | undefined;
  if (!l.length) {
    // Tippfehler: das ähnlichste bekannte Wort einsetzen, häufige und kurze Wörter zuerst
    const zahl = new Map<string, number>(); alle().forEach(d => d.W.forEach(w => { if (w.length > 3) zahl.set(w, (zahl.get(w) ?? 0) + (d.art === 'lex' ? 3 : 1)); }));
    const neu = teile.map(w => { if (such([w]).length) return w; const k = formen(w)[0], max = k.length > 7 ? 2 : k.length > 3 ? 1 : 0; let best = '', bd = max + 1, bz = 0; if (max) for (const [v, z] of zahl) { const e = Math.min(abstand(k, v, max), k.length > 4 && v.length > k.length ? abstand(k, v.slice(0, k.length), max) + .5 : 9); if (e < bd || (e === bd && z > bz)) { best = v; bd = e; bz = z; } } return bd <= max ? best : w; });
    if (neu.some((w, i) => w !== teile[i])) { const l2 = such(neu); if (l2.length) { l = l2; statt = neu.map(w => echt(w)).join(' '); teile = neu; } }
  }
  l.sort((a, b) => b.s - a.s || a.d.T.length - b.d.T.length);
  const g = new Map<Art, Fund[]>(); for (const { d, im } of l) { const { T, W, B, roh, ...f } = d; void T; void W; void B; void roh; (g.get(d.art) ?? g.set(d.art, []).get(d.art)!).push(im ? { ...f, stelle: stelle(d, im) } : f); }
  return { gruppen: [...g].map(([art, x]) => ({ art, l: x })), n: l.length, statt, x: teile.flatMap(formen) };
}
/** Findet zur vereinfachten Schreibweise das richtig geschriebene Wort */
function echt(w: string): string { for (const d of alle()) for (const x of `${d.t} ${d.roh} ${d.s}`.match(/[A-Za-zÄÖÜäöüß0-9]+/g) ?? []) if (klein(x) === w) return x; return w; }
/** Zerlegt einen Titel in Stücke, true = passt zur Suche */
export function hervor(t: string, x: string[]): [string, boolean][] {
  const k = klein(t), da = Array<boolean>(t.length).fill(false); x.filter(w => w.length > 1).forEach(w => { for (let i = k.indexOf(w); i >= 0; i = k.indexOf(w, i + 1)) if (i === 0 || w.length > 3 || /[^a-z0-9]/.test(k[i - 1])) for (let j = 0; j < w.length; j++) da[i + j] = true; });
  const out: [string, boolean][] = []; for (let i = 0; i < t.length; i++) { const l = out[out.length - 1]; if (l && l[1] === da[i]) l[0] += t[i]; else out.push([t[i], da[i]]); } return out;
}
