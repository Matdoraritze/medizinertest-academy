import type { Himmel } from './himmel';
/*
 * Alle Schatten der App fallen so, wie die echte Sonne gerade steht: morgens nach Westen (rechts im Bild), abends nach Osten (links),
 * bei tiefer Sonne lang, mittags kurz. Nachts wirft der Mond einen schwächeren Schatten.
 */
export interface Wurf { /** −1 nach links bis 1 nach rechts */ x: number; /** Länge, 1 ist normal */ l: number; /** Stärke */ a: number }
export const wurf: Wurf = { x: 0, l: 1, a: 1 };
const klemm = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), rund = (v: number) => Math.round(v * 100) / 100;
export function wurfVon(z: Pick<Himmel, 'h' | 'sonne' | 'mond' | 'licht'>): Wurf {
  if (z.sonne) return { x: rund(klemm((.5 - z.sonne.x) * 2.3, -1, 1)), l: rund(klemm(2.1 - z.h / 28, .7, 2.1)), a: rund(.62 + .38 * z.licht) };
  if (z.mond) return { x: rund(klemm((.5 - z.mond.x) * 2, -.8, .8)), l: 1.1, a: rund(.5 + .25 * z.mond.hell) };
  return { x: 0, l: 1.2, a: .6 };
}
