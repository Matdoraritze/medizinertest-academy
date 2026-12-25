/** Deterministischer Zufall: gleiche Saat = gleiche Aufgabe. So reicht eine kurze ID, um jede Aufgabe exakt wiederherzustellen. */
export class Rng {
  private s: number;
  /** Ausgangssaat – Vorlagen mit fester Zuordnung (z. B. Personenlisten) lesen sie direkt. */
  readonly seed: number;
  constructor(seed: number) { this.seed = seed; this.s = (seed >>> 0) || 1; }
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** ganze Zahl in [a, b] */
  int(a: number, b: number): number { return a + Math.floor(this.next() * (b - a + 1)); }
  float(a: number, b: number): number { return a + this.next() * (b - a); }
  /** Wert aus [a, b] im Raster step */
  step(a: number, b: number, step: number): number {
    const n = Math.round((b - a) / step);
    return +(a + this.int(0, n) * step).toFixed(6);
  }
  chance(p: number): boolean { return this.next() < p; }
  pick<T>(xs: readonly T[]): T { return xs[Math.floor(this.next() * xs.length)]; }
  shuffle<T>(xs: readonly T[]): T[] {
    const a = xs.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = this.int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  sample<T>(xs: readonly T[], n: number): T[] { return this.shuffle(xs).slice(0, n); }
}

export const newSeed = () => Math.floor(Math.random() * 1e9) + 1;
