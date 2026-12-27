/*
 * Der echte Himmel. Rechnet nur aus Datum, Uhrzeit und Zeitzone des Geräts, wo Sonne und Mond stehen. Kein Standort, kein Netz.
 * Genauigkeit: Sonne besser als ein Grad, Mondphase besser als eine halbe Stunde. Das reicht für ein Bild am Himmel um Längen.
 */
const R = Math.PI / 180, sin = (g: number) => Math.sin(g * R), cos = (g: number) => Math.cos(g * R), rund = (g: number) => ((g % 360) + 360) % 360;
/** Tage seit dem 1. Januar 2000, 12 Uhr Weltzeit */
const tage = (d: Date) => d.getTime() / 864e5 - 10957.5;
export interface Ort { b: number; l: number }
const ORTE: Record<string, Ort> = { 'Europe/Berlin': { b: 51, l: 10 }, 'Europe/Vienna': { b: 48, l: 14.5 }, 'Europe/Zurich': { b: 47, l: 8.3 }, 'Europe/Luxembourg': { b: 49.6, l: 6.1 } };
/** Ungefährer Ort aus der Zeitzone. Niemand muss seinen Standort freigeben. */
export function ortVon(zone: string, d: Date): Ort { const w = -Math.max(new Date(d.getFullYear(), 0, 1).getTimezoneOffset(), new Date(d.getFullYear(), 6, 1).getTimezoneOffset()); return ORTE[zone] ?? { b: 48, l: w / 4 }; }
export const hier = (d: Date): Ort => { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* alte Browser */ } return ortVon(z, d); };

/** Höhe und Richtung eines Punktes am Himmel. az: 0 Norden, 90 Osten, 180 Süden, 270 Westen */
function stand(n: number, o: Ort, laenge: number, breite: number) { const e = 23.439 - 4e-7 * n, ra = Math.atan2(sin(laenge) * cos(e) - Math.tan(breite * R) * sin(e), cos(laenge)) / R, de = Math.asin(sin(breite) * cos(e) + cos(breite) * sin(e) * sin(laenge)) / R, t = rund(280.46062 + 360.98564737 * n + o.l - ra);
  return { hoch: Math.asin(sin(o.b) * sin(de) + cos(o.b) * cos(de) * cos(t)) / R, az: rund(Math.atan2(sin(t), cos(t) * sin(o.b) - Math.tan(de * R) * cos(o.b)) / R + 180) }; }
const sonneL = (n: number) => { const g = rund(357.529 + .98560028 * n), q = rund(280.459 + .98564736 * n); return { g, l: rund(q + 1.915 * sin(g) + .02 * sin(2 * g)) }; };
export const sonne = (d: Date, o = hier(d)) => { const n = tage(d); return stand(n, o, sonneL(n).l, 0); };

export interface Mond { /** 0 Neumond, 0,25 erstes Viertel, 0,5 Vollmond, 0,75 letztes Viertel */ phase: number; /** beleuchteter Teil, 0 bis 1 */ hell: number; name: string; hoch: number; az: number }
const NAMEN = ['Neumond', 'Zunehmende Sichel', 'Erstes Viertel', 'Zunehmender Mond', 'Vollmond', 'Abnehmender Mond', 'Letztes Viertel', 'Abnehmende Sichel'];
export function mond(d: Date, o = hier(d)): Mond {
  const n = tage(d), l0 = 218.316 + 13.176396 * n, m = 134.963 + 13.064993 * n, f = 93.272 + 13.22935 * n, s = sonneL(n), e = 297.85 + 12.190749 * n;
  const l = l0 + 6.289 * sin(m) + 1.274 * sin(2 * e - m) + .658 * sin(2 * e) + .214 * sin(2 * m) - .186 * sin(s.g) - .114 * sin(2 * f), phase = rund(l - s.l) / 360, hell = (1 - cos(phase * 360)) / 2;
  const v = phase * 8, i = Math.min(Math.abs(phase - 0), Math.abs(1 - phase)) < .022 ? 0 : Math.abs(phase - .25) < .022 ? 2 : Math.abs(phase - .5) < .022 ? 4 : Math.abs(phase - .75) < .022 ? 6 : [1, 3, 5, 7][Math.floor(v / 2)];
  return { phase, hell, name: NAMEN[i], ...stand(n, o, l, 5.128 * sin(f)) };
}
/** Beleuchtete Fläche des Mondes als Pfad um den Mittelpunkt 0, 0. Zunehmend leuchtet rechts, wie bei uns auf der Nordhalbkugel. */
export function mondPfad(phase: number, r: number): string { const zu = phase < .5, k = Math.cos(phase * 2 * Math.PI), rx = Math.abs(k) * r, z = (v: number) => Math.round(v * 100) / 100; return `M0 ${-r}A${r} ${r} 0 0 ${zu ? 1 : 0} 0 ${r}A${z(rx)} ${r} 0 0 ${(k > 0) === zu ? 0 : 1} 0 ${-r}Z`; }

/* ── Farben: zwei Reihen. Über dem Horizont hell mit dunkler Schrift, darunter dunkel mit heller. So bleibt die Schrift immer lesbar. ── */
type F3 = [number, number, number];
const hex = (h: string): F3 => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as F3, zuHex = (c: F3) => `#${c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const HELL: [number, string, string, string][] = [[-1, '#bcd3ea', '#f3cfc0', '#ffc08e'], [3, '#bfdcef', '#f7dcc2', '#ffcf9a'], [9, '#bfe4f3', '#e3efe9', '#fbe6c4'], [20, '#b5e2f2', '#d3eff2', '#e6f6f2'], [60, '#a6dcf0', '#c9ecf3', '#e2f5f3']];
const DUNKEL: [number, string, string, string][] = [[-18, '#070d24', '#0d1a3a', '#152a4e'], [-10, '#0b1434', '#1a2552', '#2b3466'], [-5, '#141d4a', '#3a2f63', '#6b3f69'], [-1, '#23305f', '#5b3d6b', '#8f4a63']];
const NACHTUI: [number, string, string, string][] = [[-1, '#1a3157', '#4d3b5e', '#7d4a50'], [3, '#17395a', '#41465a', '#6e4c49'], [9, '#123f57', '#2b4f5c', '#4f5551'], [20, '#0f3f52', '#164a58', '#1f5560'], [60, '#0f4256', '#154f60', '#1c5a66']];
export interface Farben { oben: string; mitte: string; unten: string; /** helle Schrift nötig */ hell: boolean }
export function himmelsfarben(hoch: number, dunkel: boolean): Farben {
  const l = hoch < -1 ? DUNKEL : dunkel ? NACHTUI : HELL, i = Math.max(0, l.findIndex(x => x[0] > hoch) - 1), k = hoch >= l[l.length - 1][0] ? l.length - 2 : i, a = l[k], b = l[k + 1], q = Math.max(0, Math.min(1, (hoch - a[0]) / (b[0] - a[0]))), m = (j: 1 | 2 | 3) => { const x = hex(a[j]), y = hex(b[j]); return zuHex(x.map((v, n) => v + (y[n] - v) * q) as F3); };
  return { oben: m(1), mitte: m(2), unten: m(3), hell: hoch < -1 || dunkel };
}
export type Tagteil = 'morgen' | 'tag' | 'abend' | 'nacht';
export interface Himmel { h: number; teil: Tagteil; farben: Farben; sonne: { x: number; y: number } | null; mond: (Mond & { x: number; y: number }) | null; sterne: number; /** Drehung des Sternbilds in Grad */ dreh: number; /** 0 Nacht, 1 heller Tag */ licht: number; /** warmes Licht bei tiefer Sonne, 0 bis 1 */ gold: number }
/** Alles, was die Startseite zeichnet. x läuft von Osten (0) nach Westen (1), y von der Wasserlinie (0) nach oben (1). */
export function himmel(d: Date, dunkel: boolean, o = hier(d)): Himmel {
  const s = sonne(d, o), h = s.hoch, m = mond(d, o), x = (az: number) => Math.max(0, Math.min(1, (az - 60) / 240)), nacht = h <= -3;
  return {
    h, farben: himmelsfarben(h, dunkel), teil: h < -8 ? 'nacht' : h > 9 ? 'tag' : s.az < 180 ? 'morgen' : 'abend',
    sonne: h > -3 ? { x: x(s.az), y: Math.sin(Math.max(0, Math.min(90, (h + 3) * 1.45)) * R) } : null,
    // Nachts steht der Mond immer im Bild, auch wenn er in Wirklichkeit schon untergegangen ist, dann tief überm Wasser
    mond: nacht ? { ...m, x: x(m.az), y: m.hoch > 2 ? .34 + .66 * Math.sin(Math.min(90, m.hoch * 1.5) * R) : .3 } : null,
    sterne: Math.max(0, Math.min(1, (-h - 4) / 8)), dreh: rund(280.46062 + 360.98564737 * tage(d) + o.l), licht: Math.max(0, Math.min(1, (h + 6) / 20)), gold: Math.max(0, 1 - Math.abs(h - 1) / 9),
  };
}
