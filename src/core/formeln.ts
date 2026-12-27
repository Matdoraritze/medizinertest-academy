/*
 * Formeln umstellen: Jede Formel ist links und rechts ein Bruch aus Bausteinen. Umformen heißt, einen Baustein
 * auf die andere Seite zu bringen: was oben steht, landet unten, was unten steht, landet oben.
 */
import type { WorldId } from '../components/world';

export interface Seite { o: string[]; u: string[]; w?: 1 }
export interface Formel { id: string; t: string; w: WorldId; l: Seite; r: Seite; /** Zeichen, ausgeschrieben, Einheit */ b: Record<string, [string, string, string?]>; /** Zahlenbeispiel: Werte je Baustein */ z: Record<string, number>; satz: string }
export const FORMELN: Formel[] = [
  { id: 'ohm', t: 'Ohmsches Gesetz', w: 'natwi', l: { o: ['U'], u: [] }, r: { o: ['R', 'I'], u: [] }, b: { U: ['U', 'Spannung', 'V'], R: ['R', 'Widerstand', 'Ω'], I: ['I', 'Stromstärke', 'A'] }, z: { U: 12, R: 4, I: 3 }, satz: 'Mehr Spannung treibt mehr Strom, mehr Widerstand bremst ihn.' },
  { id: 'tempo', t: 'Geschwindigkeit', w: 'quanti', l: { o: ['v'], u: [] }, r: { o: ['s'], u: ['t'] }, b: { v: ['v', 'Geschwindigkeit', 'm/s'], s: ['s', 'Weg', 'm'], t: ['t', 'Zeit', 's'] }, z: { v: 5, s: 100, t: 20 }, satz: 'Weg durch Zeit. Gilt so nur bei gleichbleibendem Tempo.' },
  { id: 'dichte', t: 'Dichte', w: 'natwi', l: { o: ['rho'], u: [] }, r: { o: ['m'], u: ['V'] }, b: { rho: ['ρ', 'Dichte', 'g/cm³'], m: ['m', 'Masse', 'g'], V: ['V', 'Volumen', 'cm³'] }, z: { rho: 2, m: 60, V: 30 }, satz: 'Wasser hat 1 g/cm³. Was mehr hat, geht unter.' },
  { id: 'kraft', t: 'Kraft', w: 'natwi', l: { o: ['F'], u: [] }, r: { o: ['m', 'a'], u: [] }, b: { F: ['F', 'Kraft', 'N'], m: ['m', 'Masse', 'kg'], a: ['a', 'Beschleunigung', 'm/s²'] }, z: { F: 20, m: 4, a: 5 }, satz: 'Die Gewichtskraft ist derselbe Satz mit a = g ≈ 10 m/s².' },
  { id: 'druck', t: 'Druck', w: 'mednat', l: { o: ['p'], u: [] }, r: { o: ['F'], u: ['A'] }, b: { p: ['p', 'Druck', 'Pa'], F: ['F', 'Kraft', 'N'], A: ['A', 'Fläche', 'm²'] }, z: { p: 50, F: 100, A: 2 }, satz: 'Gleiche Kraft auf kleiner Fläche: Deshalb sticht eine Nadel.' },
  { id: 'leistung', t: 'Elektrische Leistung', w: 'natwi', l: { o: ['P'], u: [] }, r: { o: ['U', 'I'], u: [] }, b: { P: ['P', 'Leistung', 'W'], U: ['U', 'Spannung', 'V'], I: ['I', 'Stromstärke', 'A'] }, z: { P: 60, U: 12, I: 5 }, satz: 'Ein Watt ist ein Joule pro Sekunde.' },
  { id: 'konz', t: 'Konzentration', w: 'natwi', l: { o: ['c'], u: [] }, r: { o: ['n'], u: ['V'] }, b: { c: ['c', 'Konzentration', 'mol/l'], n: ['n', 'Stoffmenge', 'mol'], V: ['V', 'Volumen', 'l'] }, z: { c: 2, n: 1, V: .5 }, satz: 'Beim Verdünnen bleibt n gleich, nur V wächst.' },
  { id: 'mol', t: 'Stoffmenge', w: 'natwi', l: { o: ['n'], u: [] }, r: { o: ['m'], u: ['M'] }, b: { n: ['n', 'Stoffmenge', 'mol'], m: ['m', 'Masse', 'g'], M: ['M', 'molare Masse', 'g/mol'] }, z: { n: 2, m: 36, M: 18 }, satz: '18 g Wasser sind ein Mol.' },
  { id: 'welle', t: 'Wellen', w: 'muster', l: { o: ['c'], u: [] }, r: { o: ['lam', 'f'], u: [] }, b: { c: ['c', 'Ausbreitungsgeschwindigkeit', 'm/s'], lam: ['λ', 'Wellenlänge', 'm'], f: ['f', 'Frequenz', 'Hz'] }, z: { c: 340, lam: 2, f: 170 }, satz: 'Kurze Welle heißt hohe Frequenz, denn c bleibt gleich.' },
  { id: 'waerme', t: 'Wärmemenge', w: 'natwi', l: { o: ['Q'], u: [] }, r: { o: ['c', 'm', 'dT'], u: [] }, b: { Q: ['Q', 'Wärme', 'kJ'], c: ['c', 'Wärmekapazität', 'kJ/(kg·K)'], m: ['m', 'Masse', 'kg'], dT: ['ΔT', 'Temperaturänderung', 'K'] }, z: { Q: 42, c: 4.2, m: 2, dT: 5 }, satz: 'Wasser braucht 4,2 kJ pro Kilogramm und Grad.' },
  { id: 'lage', t: 'Lageenergie', w: 'natwi', l: { o: ['E'], u: [] }, r: { o: ['m', 'g', 'h'], u: [] }, b: { E: ['E', 'Energie', 'J'], m: ['m', 'Masse', 'kg'], g: ['g', 'Ortsfaktor', 'm/s²'], h: ['h', 'Höhe', 'm'] }, z: { E: 600, m: 20, g: 10, h: 3 }, satz: 'Doppelte Höhe, doppelte Energie.' },
  { id: 'bewegung', t: 'Bewegungsenergie', w: 'natwi', l: { o: ['E'], u: [] }, r: { o: ['m', 'v2'], u: ['zwei'] }, b: { E: ['E', 'Energie', 'J'], m: ['m', 'Masse', 'kg'], v2: ['v²', 'Geschwindigkeit', 'm/s'], zwei: ['2', 'die Zwei'] }, z: { E: 100, m: 8, v2: 5, zwei: 2 }, satz: 'Doppeltes Tempo heißt vierfache Energie.' },
  { id: 'gas', t: 'Ideales Gas', w: 'natwi', l: { o: ['p', 'V'], u: [] }, r: { o: ['n', 'R', 'T'], u: [] }, b: { p: ['p', 'Druck', 'kPa'], V: ['V', 'Volumen', 'l'], n: ['n', 'Stoffmenge', 'mol'], R: ['R', 'Gaskonstante', 'J/(mol·K)'], T: ['T', 'Temperatur', 'K'] }, z: { p: 124.5, V: 20, n: 1, R: 8.3, T: 300 }, satz: 'Die Temperatur gehört immer in Kelvin hinein.' },
  { id: 'hzv', t: 'Herzzeitvolumen', w: 'mednat', l: { o: ['H'], u: [] }, r: { o: ['S', 'f'], u: [] }, b: { H: ['HZV', 'Herzzeitvolumen', 'l/min'], S: ['SV', 'Schlagvolumen', 'l'], f: ['HF', 'Herzfrequenz', '/min'] }, z: { H: 4.9, S: .07, f: 70 }, satz: 'In Ruhe rund 5 Liter pro Minute, also einmal das ganze Blut.' },
];
export const FORMEL = new Map(FORMELN.map(f => [f.id, f]));
/** Größen, nach denen man umstellen kann */
export const ziele = (f: Formel) => [...f.l.o, ...f.l.u, ...f.r.o, ...f.r.u].filter(k => k !== 'zwei');

export interface Schritt { l: Seite; r: Seite; /** Was mit beiden Seiten passiert */ op: string; art: 'mal' | 'geteilt' | 'tausch' | 'wurzel'; was: string[] }
const ohne = (l: string[], w: string[]) => l.filter(x => !w.includes(x));
/** Einzelschritte bis x allein links steht. Der erste Eintrag ist die Ausgangslage. */
export function stelleUm(f: Formel, x: string): Schritt[] {
  const name = (l: string[]) => l.map(k => f.b[k][0]).join(' · '), out: Schritt[] = [{ l: f.l, r: f.r, op: '', art: 'tausch', was: [] }]; let { l, r } = { l: { ...f.l }, r: { ...f.r } };
  const push = (op: string, art: Schritt['art'], was: string[]) => out.push({ l: { ...l }, r: { ...r }, op, art, was });
  // Von der Seite, auf der x steht, muss alles andere weg
  const rechts = r.o.includes(x) || r.u.includes(x); let hier = rechts ? r : l, da = rechts ? l : r; const setz = () => { if (rechts) { r = hier; l = da; } else { l = hier; r = da; } };
  if (hier.u.includes(x)) { hier = { o: hier.o, u: ohne(hier.u, [x]) }; da = { o: [...da.o, x], u: da.u }; setz(); push(`Beide Seiten mal ${name([x])}`, 'mal', [x]); const t = hier; hier = da; da = t; if (rechts) { l = hier; r = da; } else { r = hier; l = da; } const rest = ohne(hier.o, [x]); if (rest.length) { hier = { o: [x], u: hier.u }; da = { o: da.o, u: [...da.u, ...rest] }; if (rechts) { l = hier; r = da; } else { r = hier; l = da; } push(`Beide Seiten durch ${name(rest)}`, 'geteilt', rest); } if (!rechts) { const q = l; l = r; r = q; push('Seiten tauschen', 'tausch', []); } }
  else {
    if (hier.u.length) { const w = hier.u; hier = { o: hier.o, u: [] }; da = { o: [...w, ...da.o], u: da.u }; setz(); push(`Beide Seiten mal ${name(w)}`, 'mal', w); }
    const rest = ohne(hier.o, [x]); if (rest.length) { hier = { o: [x], u: [] }; da = { o: da.o, u: [...da.u, ...rest] }; setz(); push(`Beide Seiten durch ${name(rest)}`, 'geteilt', rest); }
    if (rechts) { const q = l; l = r; r = q; push('Seiten tauschen', 'tausch', []); }
  }
  if (f.b[x][0].endsWith('²')) { r = { ...r, w: 1 }; push('Auf beiden Seiten die Wurzel', 'wurzel', [x]); }
  return out;
}
/** Rechnet eine Seite mit den Beispielwerten aus. v² steht als v in den Werten. */
export const rechne = (f: Formel, s: Seite) => { const w = (k: string) => (f.b[k][0].endsWith('²') ? f.z[k] ** 2 : f.z[k]), v = s.o.reduce((a, k) => a * w(k), 1) / s.u.reduce((a, k) => a * w(k), 1); return s.w ? Math.sqrt(v) : v; };
export const alsText = (f: Formel, s: Seite) => { const o = s.o.map(k => f.b[k][0]).join(' · ') || '1', u = s.u.map(k => f.b[k][0]).join(' · '), t = u ? `${o} : ${s.u.length > 1 ? `(${u})` : u}` : o; return s.w ? `√(${t})` : t; };
const zahl = (n: number) => String(+n.toPrecision(6)).replace('.', ',').replace(/(\d)(?=(\d{3})+$)/g, '$1.');
/** Setzt die Beispielwerte in die umgestellte Formel ein */
export function probe(f: Formel, x: string, s: Schritt): string {
  const r = s.r, w = (k: string) => { const q = f.b[k][0].endsWith('²'), e = f.b[k][2]; return `${zahl(f.z[k])}${q ? '²' : ''}${e && !q ? `\u00a0${e}` : ''}`; }, o = r.o.map(w).join(' · ') || '1', u = r.u.map(w).join(' · '), t = u ? `${o} : ${r.u.length > 1 ? `(${u})` : u}` : o;
  return `${f.b[x][0].replace('²', '')} = ${r.w ? `√(${t})` : t} = ${zahl(rechne(f, r))}${f.b[x][2] ? `\u00a0${f.b[x][2]}` : ''}`;
}
export interface Frage { f: Formel; x: string; o: { t: string; ok: boolean }[] }
/** Eine Umstellfrage mit drei typischen Verwechslungen */
export function frage(f: Formel, r: { shuffle<T>(l: T[]): T[]; pick<T>(l: T[]): T }): Frage {
  const x = r.pick(ziele(f).filter(k => !f.l.o.includes(k) || f.l.o.length > 1)), end = stelleUm(f, x), s = end[end.length - 1].r, alle = [...s.o, ...s.u], n = f.b[x][0].replace('²', ''), text = (q: Seite) => `${n} = ${alsText(f, q)}`, da = text(s), falsch = new Set<string>();
  const nimm = (q: Seite) => { const t = text(q); if (t !== da) falsch.add(t); };
  nimm({ o: s.u, u: s.o, w: s.w }); for (const k of alle) { nimm(s.o.includes(k) ? { o: s.o.filter(q => q !== k), u: [...s.u, k], w: s.w } : { o: [...s.o, k], u: s.u.filter(q => q !== k), w: s.w }); } nimm({ o: alle, u: [], w: s.w }); if (s.w) nimm({ o: s.o, u: s.u }); nimm({ o: [], u: alle, w: s.w });
  const typisch = [...falsch], wahl = [typisch[0], ...r.shuffle(typisch.slice(1)).slice(0, 2)]; return { f, x, o: r.shuffle([{ t: da, ok: true }, ...wahl.map(t => ({ t, ok: false }))]) };
}
