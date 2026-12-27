const r1 = (n: number) => Math.round(n * 10) / 10;
/** Stiel und Blätter einer Alge. b biegt sie: Verschiebung der Spitze, unten steht sie fest. */
export function tangPfad(x: number, y: number, h: number, k: number, n: number, b = 0): [stiel: string, blaetter: string] {
  const at = (t: number) => [x + Math.sin(t * 4.2) * 10 * k + b * Math.pow(t, 1.7), y - h * t + Math.abs(b) * .2 * t * t] as const, blatt: string[] = [];
  for (let i = 1; i <= n; i++) { const t = i / (n + .4), [a, c] = at(t), s = i % 2 ? 1 : -1, l = 30 * k * (1.15 - t * .55), nb = b * .1 * t; blatt.push(`M${r1(a)} ${r1(c)}q${r1(s * l * .45 + nb)} ${r1(-l * .55)} ${r1(s * l + nb)} ${r1(-l * .5)}q${r1(-s * l * .3 - nb * .4)} ${r1(l * .62)} ${r1(-s * l - nb)} ${r1(l * .5)}Z`); }
  return [`M${Array.from({ length: 9 }, (_, i) => at(i / 8)).map(p => p.map(r1).join(' ')).join('L')}`, blatt.join('')];
}
