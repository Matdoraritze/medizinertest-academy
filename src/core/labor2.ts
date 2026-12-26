/** Stromkreis und Erbgang: Gesetze und Aufträge. Gezeichnet wird in components/labor-2.tsx. */
import type { Auftrag } from './labor';

/* Lampen als Widerstände an einer Batterie. raus: Lampe 2 ist herausgedreht. */
export type Schaltung = 'eine' | 'reihe' | 'parallel' | 'misch';
export interface StromS { art: Schaltung; U: number; R: [number, number, number]; raus: boolean }
export const STROM: StromS = { art: 'eine', U: 12, R: [20, 20, 20], raus: false };
export const SCHALT: Record<Schaltung, { n: string; lampen: number; satz: string }> = {
  eine: { n: 'Eine', lampen: 1, satz: 'Eine Lampe an der Batterie. Es gilt U = R · I.' },
  reihe: { n: 'Reihe', lampen: 2, satz: 'Ein einziger Weg. Der Strom ist überall gleich, die Spannung teilt sich auf.' },
  parallel: { n: 'Parallel', lampen: 2, satz: 'Zwei Wege. Jede Lampe bekommt die volle Spannung, die Ströme addieren sich.' },
  misch: { n: 'Gemischt', lampen: 3, satz: 'Lampe 1 liegt im gemeinsamen Weg, danach teilt sich der Strom auf Lampe 2 und 3.' },
};
export interface Lampe { U: number; I: number; P: number }
export function strom(s: StromS): { R: number; I: number; l: Lampe[] } {
  const [a, b0, c] = s.R, b = s.raus ? Infinity : b0, par = (x: number, y: number) => (x === Infinity ? y : y === Infinity ? x : x * y / (x + y)), an = (U: number, R: number): Lampe => (R === Infinity ? { U, I: 0, P: 0 } : { U, I: U / R, P: U * U / R });
  if (s.art === 'eine') return { R: a, I: s.U / a, l: [an(s.U, a)] };
  if (s.art === 'reihe') { const R = a + b, I = R === Infinity ? 0 : s.U / R; return { R, I, l: [{ U: I * a, I, P: I * I * a }, { U: b === Infinity ? s.U : I * b, I, P: b === Infinity ? 0 : I * I * b }] }; }
  if (s.art === 'parallel') return { R: par(a, b), I: s.U / par(a, b), l: [an(s.U, a), an(s.U, b)] };
  const p = par(b, c), R = a + p, I = s.U / R; return { R, I, l: [{ U: I * a, I, P: I * I * a }, an(I * p, b), an(I * p, c)] };
}

/* Erbgang: Zahl der auffälligen Allele bei Mutter und Vater. dom: ein Allel reicht. x: Der Vater hat nur ein X. */
export type Gang = 'rez' | 'dom' | 'x';
export interface ErbS { gang: Gang; m: number; v: number; /** statt der Eltern ein Stammbaum aus drei Generationen */ baum?: BaumId; /** Genotypen im Stammbaum aufdecken */ auf?: boolean; /** Kinder noch verdeckt, bis die Vorhersage steht */ zu?: boolean }
export const ERB: ErbS = { gang: 'rez', m: 1, v: 1 };
export const GANG: Record<Gang, { n: string; satz: string }> = {
  rez: { n: 'Rezessiv', satz: 'Krank ist nur, wer das Allel a **zweimal** hat. Aa trägt es verdeckt.' },
  dom: { n: 'Dominant', satz: 'Ein einziges Allel A genügt. Wer es trägt, ist betroffen.' },
  x: { n: 'X-rezessiv', satz: 'Das Allel liegt auf dem X. Männer haben nur eines, bei ihnen zeigt es sich immer.' },
};
/** Schreibweise eines Genotyps, männlich nur bei x von Belang */
export function geno(g: Gang, n: number, mann: boolean): string {
  if (g === 'x') return mann ? (n ? 'X^a^Y' : 'X^A^Y') : ['X^A^X^A^', 'X^A^X^a^', 'X^a^X^a^'][n];
  return g === 'rez' ? ['AA', 'Aa', 'aa'][n] : ['aa', 'Aa', 'AA'][n];
}
export const krank = (g: Gang, n: number, mann: boolean) => (g === 'dom' ? n >= 1 : g === 'rez' ? n === 2 : mann ? n === 1 : n === 2);
export const traegt = (g: Gang, n: number, mann: boolean) => g !== 'dom' && !mann ? n === 1 : g === 'rez' && n === 1;
export interface Kind { /** auffällige Allele */ n: number; mann: boolean | null; krank: boolean; traegt: boolean; g: string }
/** Die vier gleich wahrscheinlichen Felder des Kreuzungsquadrats. Bei x entscheidet der Vater zugleich über das Geschlecht. */
export function kreuzung(s: ErbS): { mutter: string[]; vater: string[]; felder: Kind[] } {
  const g = s.gang, gam = (n: number) => (n === 0 ? [0, 0] : n === 1 ? [0, 1] : [1, 1]), z = (n: number) => (g === 'dom' ? (n ? 'A' : 'a') : n ? 'a' : 'A'), M = gam(s.m).sort((a, b) => (g === 'dom' ? b - a : a - b));
  if (g !== 'x') { const V = gam(s.v).sort((a, b) => (g === 'dom' ? b - a : a - b)); return { mutter: M.map(z), vater: V.map(z), felder: V.flatMap(v => M.map(m => { const n = m + v; return { n, mann: null, krank: krank(g, n, false), traegt: traegt(g, n, false), g: geno(g, n, false) }; })) }; }
  const X = (n: number) => (n ? 'X^a^' : 'X^A^'); return { mutter: M.map(X), vater: [X(s.v), 'Y'], felder: [false, true].flatMap(mann => M.map(m => { const n = mann ? m : m + s.v; return { n, mann, krank: krank(g, n, mann), traegt: traegt(g, n, mann), g: geno(g, n, mann) }; })) };
}
/** Anteile unter den Kindern; Söhne und Töchter getrennt, wo es einen Unterschied macht */
export function anteile(s: ErbS) { const f = kreuzung(s).felder, a = (l: Kind[], w: (k: Kind) => boolean) => l.filter(w).length / Math.max(1, l.length), t = f.filter(k => k.mann === false), j = f.filter(k => k.mann === true); return { krank: a(f, k => k.krank), traegt: a(f, k => k.traegt), tochter: a(t, k => k.krank), sohn: a(j, k => k.krank) }; }

/* Stammbäume: jede Person mit Genotyp, dazu die Ehen mit ihren Kindern. x in Zehnteln der Breite. */
export type BaumId = 'versteckt' | 'jede' | 'soehne';
export interface Person { x: number; r: 0 | 1 | 2; mann: boolean; n: number }
export const BAUM: Record<BaumId, { gang: Gang; p: Person[]; ehe: [number, number, number[]][] }> = {
  versteckt: { gang: 'rez', p: [{ x: 1.6, r: 0, mann: true, n: 1 }, { x: 3.4, r: 0, mann: false, n: 0 }, { x: 6.6, r: 0, mann: true, n: 0 }, { x: 8.4, r: 0, mann: false, n: 1 }, { x: 1.2, r: 1, mann: false, n: 0 }, { x: 3.9, r: 1, mann: true, n: 1 }, { x: 6.1, r: 1, mann: false, n: 1 }, { x: 8.8, r: 1, mann: true, n: 0 }, { x: 3, r: 2, mann: true, n: 1 }, { x: 5, r: 2, mann: false, n: 2 }, { x: 7, r: 2, mann: true, n: 0 }], ehe: [[0, 1, [4, 5]], [2, 3, [6, 7]], [5, 6, [8, 9, 10]]] },
  jede: { gang: 'dom', p: [{ x: 4, r: 0, mann: true, n: 1 }, { x: 6, r: 0, mann: false, n: 0 }, { x: 1.5, r: 1, mann: false, n: 0 }, { x: 3.3, r: 1, mann: true, n: 1 }, { x: 5.2, r: 1, mann: false, n: 1 }, { x: 8.4, r: 1, mann: false, n: 1 }, { x: 2.6, r: 2, mann: true, n: 1 }, { x: 4.2, r: 2, mann: false, n: 0 }, { x: 5.8, r: 2, mann: false, n: 1 }], ehe: [[0, 1, [2, 3, 5]], [3, 4, [6, 7, 8]]] },
  soehne: { gang: 'x', p: [{ x: 4, r: 0, mann: true, n: 1 }, { x: 6, r: 0, mann: false, n: 0 }, { x: 2.8, r: 1, mann: false, n: 1 }, { x: 1.2, r: 1, mann: true, n: 0 }, { x: 5, r: 1, mann: true, n: 0 }, { x: 7.2, r: 1, mann: false, n: 1 }, { x: 8.8, r: 1, mann: true, n: 0 }, { x: 1.2, r: 2, mann: true, n: 1 }, { x: 2.8, r: 2, mann: false, n: 0 }, { x: 7.2, r: 2, mann: true, n: 0 }, { x: 8.8, r: 2, mann: true, n: 1 }], ehe: [[0, 1, [2, 4, 5]], [3, 2, [7, 8]], [5, 6, [9, 10]]] },
};
/** Kann dieser Stammbaum mit diesem Erbgang entstanden sein? Sucht Genotypen, die zu allen Symbolen passen. */
export function passt(b: BaumId, g: Gang): boolean {
  const { p, ehe, gang } = BAUM[b], sym = p.map(x => krank(gang, x.n, x.mann)), n: number[] = [], max = (i: number) => (g === 'x' && p[i].mann ? 1 : 2);
  const kind = (v: number, m: number, k: number) => { const gam = (x: number) => (x === 0 ? [0] : x === 1 ? [0, 1] : [1]); if (g === 'x') return p[k].mann ? gam(n[m]).includes(n[k]) : gam(n[m]).some(a => a + n[v] === n[k]); return gam(n[m]).some(a => gam(n[v]).some(c => a + c === n[k])); };
  const geht = (i: number): boolean => { if (i === p.length) return ehe.every(([a, c, ks]) => { const [v, m] = p[a].mann ? [a, c] : [c, a]; return ks.every(k => kind(v, m, k)); }); for (let x = 0; x <= max(i); x++) if (krank(g, x, p[i].mann) === sym[i]) { n[i] = x; if (geht(i + 1)) return true; } return false; };
  return geht(0);
}
const st = (o: Partial<StromS>): StromS => ({ ...STROM, ...o }), er = (gang: Gang, m: number, v: number): ErbS => ({ gang, m, v }), bm = (baum: BaumId, auf = false): ErbS => ({ gang: BAUM[baum].gang, m: 0, v: 0, baum, auf });
export const AUF_STROM: Auftrag<StromS>[] = [
  { von: st({}), zu: st({ art: 'reihe' }), q: 'Du baust eine zweite, gleiche Lampe **in Reihe** ein. Was macht Lampe 1?', opts: ['Sie leuchtet mit einem Viertel der Leistung.', 'Sie leuchtet mit der halben Leistung.', 'Sie leuchtet gleich hell.', 'Sie leuchtet heller.'], ex: 'Der Widerstand verdoppelt sich, der Strom halbiert sich. Lampe 1 bekommt halbe Spannung **und** halben Strom: ½ · ½ = ¼.' },
  { von: st({}), zu: st({ art: 'parallel' }), q: 'Du baust die zweite, gleiche Lampe **parallel** ein. Was macht Lampe 1?', opts: ['Sie leuchtet gleich hell.', 'Sie leuchtet mit der halben Leistung.', 'Sie leuchtet mit einem Viertel der Leistung.', 'Sie geht aus.'], ex: 'Jede Lampe hängt für sich an der vollen Spannung. Lampe 1 merkt von Lampe 2 nichts. So ist auch deine Wohnung verkabelt.' },
  { von: st({}), zu: st({ art: 'parallel' }), q: 'Wieder kommt eine gleiche Lampe parallel dazu. Was macht der Strom aus der Batterie?', opts: ['Er verdoppelt sich.', 'Er halbiert sich.', 'Er bleibt gleich.', 'Er vervierfacht sich.'], ex: 'Zwei Wege statt einem: Der Gesamtwiderstand halbiert sich. Mehr Lampen parallel leeren die Batterie also schneller.' },
  { von: st({ art: 'reihe' }), zu: st({ art: 'reihe', R: [10, 30, 20] }), q: 'Zwei Lampen in Reihe, jetzt mit 10 Ω und 30 Ω. Welche leuchtet heller?', opts: ['Lampe 2 mit 30 Ω', 'Lampe 1 mit 10 Ω', 'Beide gleich hell', 'Keine leuchtet'], ex: 'In Reihe ist der Strom gleich. Mit P = I² · R gewinnt der **größere** Widerstand, hier dreimal so viel.' },
  { von: st({ art: 'parallel' }), zu: st({ art: 'parallel', R: [10, 30, 20] }), q: 'Dieselben Lampen parallel, 10 Ω und 30 Ω. Welche leuchtet heller?', opts: ['Lampe 1 mit 10 Ω', 'Lampe 2 mit 30 Ω', 'Beide gleich hell', 'Keine leuchtet'], ex: 'Parallel ist die Spannung gleich. Mit P = U² : R gewinnt der **kleinere** Widerstand. Genau umgekehrt wie in der Reihe.' },
  { von: st({ art: 'reihe' }), zu: st({ art: 'reihe', raus: true }), q: 'Zwei Lampen in Reihe. Du drehst Lampe 2 heraus. Was passiert?', opts: ['Beide gehen aus.', 'Lampe 1 leuchtet heller.', 'Lampe 1 leuchtet gleich weiter.', 'Lampe 1 leuchtet schwächer.'], ex: 'Es gibt nur einen Weg, und der ist jetzt unterbrochen. Deshalb gehen alte Lichterketten komplett aus, wenn eine Birne fehlt.' },
  { von: st({ art: 'reihe' }), zu: st({ art: 'misch' }), q: 'Lampe 1 mit 20 Ω, dahinter zwei Lampen mit je 20 Ω parallel. Wie groß ist der Gesamtwiderstand?', opts: ['30 Ω', '60 Ω', '20 Ω', '40 Ω'], ex: 'Zuerst die parallelen: 20 Ω und 20 Ω ergeben 10 Ω. Dann die Reihe: 20 + 10 = 30 Ω.' },
  { von: st({ U: 6 }), zu: st({ U: 12 }), q: 'Eine Lampe, und du verdoppelst die Spannung von 6 auf 12 Volt. Was macht die Leistung?', opts: ['Sie vervierfacht sich.', 'Sie verdoppelt sich.', 'Sie bleibt gleich.', 'Sie verachtfacht sich.'], ex: 'Doppelte Spannung treibt doppelten Strom. P = U · I wächst um beide Faktoren: 2 · 2 = 4.' },
];
export const AUF_ERB: Auftrag<ErbS>[] = [
  { von: er('rez', 1, 1), zu: er('rez', 1, 1), q: 'Beide Eltern sind gesund, tragen aber das rezessive Allel (Aa). Wie wahrscheinlich ist ein krankes Kind?', opts: ['25 %', '50 %', '0 %', '75 %'], ex: 'Von vier Feldern ist nur eines aa. Zwei Kinder von vieren sind im Schnitt selbst wieder Überträger.' },
  { von: er('rez', 1, 2), zu: er('rez', 1, 2), q: 'Rezessive Krankheit: Die Mutter ist Überträgerin (Aa), der Vater krank (aa). Wie viele Kinder sind im Schnitt krank?', opts: ['Die Hälfte', 'Ein Viertel', 'Alle', 'Keines'], ex: 'Vom Vater kommt immer a. Es entscheidet nur noch die Mutter: A oder a, 50 zu 50.' },
  { von: er('rez', 0, 2), zu: er('rez', 0, 2), q: 'Die Mutter ist reinerbig gesund (AA), der Vater krank (aa). Was gilt für die Kinder?', opts: ['Alle gesund, aber alle Überträger', 'Alle krank', 'Die Hälfte krank', 'Alle gesund, keines ist Überträger'], ex: 'Jedes Kind bekommt A von der Mutter und a vom Vater. Alle sind Aa: Die Krankheit verschwindet für eine Generation aus dem Blick.' },
  { von: er('dom', 1, 0), zu: er('dom', 1, 0), q: 'Dominante Krankheit: Die Mutter ist betroffen (Aa), der Vater gesund (aa). Wie hoch ist das Risiko je Kind?', opts: ['50 %', '25 %', '75 %', '100 %'], ex: 'Die Mutter gibt A oder a weiter. Ein A reicht schon. Das Risiko ist für jedes Kind neu 50 %.' },
  { von: er('x', 1, 0), zu: er('x', 1, 0), q: 'X-rezessiv: Die Mutter ist Überträgerin, der Vater gesund. Wer kann krank werden?', opts: ['Nur Söhne, im Schnitt die Hälfte', 'Nur Töchter, im Schnitt die Hälfte', 'Söhne und Töchter gleich oft', 'Alle Söhne'], ex: 'Töchter bekommen vom gesunden Vater immer ein gesundes X dazu. Söhne bekommen von ihm das Y und haben keinen Ersatz.' },
  { von: er('x', 0, 1), zu: er('x', 0, 1), q: 'X-rezessiv: Der Vater ist krank, die Mutter hat zwei gesunde X. Was gilt für die Kinder?', opts: ['Töchter sind Überträgerinnen, Söhne gesund', 'Alle Söhne sind krank', 'Die Hälfte der Söhne ist krank', 'Alle Kinder sind krank'], ex: 'Der Vater gibt sein X nur an Töchter weiter. Söhne bekommen sein Y. Deshalb gibt es **keine Vererbung vom Vater auf den Sohn**.' },
  { von: bm('versteckt'), zu: bm('versteckt', true), q: 'Lies den Stammbaum: Zwei gesunde Eltern haben eine kranke Tochter. Welcher Erbgang passt?', opts: ['Autosomal-rezessiv', 'Autosomal-dominant', 'X-chromosomal-rezessiv', 'Y-chromosomal'], ex: 'Gesunde Eltern, krankes Kind: also rezessiv. X-chromosomal geht nicht, denn dann müsste der Vater einer kranken Tochter selbst krank sein.' },
  { von: bm('jede'), zu: bm('jede', true), q: 'Lies den Stammbaum: Zwei kranke Eltern haben eine gesunde Tochter. Welcher Erbgang passt?', opts: ['Autosomal-dominant', 'X-chromosomal-rezessiv', 'Y-chromosomal', 'Autosomal-rezessiv'], ex: 'Wäre das Allel rezessiv, hätten zwei kranke Eltern nur kranke Kinder. Also ist es **dominant**: Beide sind Aa, die Tochter bekam zweimal a. Dazu passt, dass in jeder Generation jemand krank ist.' },
  { von: bm('soehne'), zu: bm('soehne', true), q: 'Lies den Stammbaum: Nur Männer sind krank, ihre Mütter sind gesund. Was ist am wahrscheinlichsten?', opts: ['X-chromosomal-rezessiv', 'Autosomal-dominant', 'Y-chromosomal', 'X-chromosomal-dominant'], ex: 'Das Allel läuft verdeckt über die Töchter zu den Enkeln. Y-chromosomal wäre es, wenn **jeder** Sohn eines kranken Vaters krank wäre.' },
];
