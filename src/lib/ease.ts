/** Kleine Helfer für alles, was an einem Regler oder an der Zeit hängt */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
export const seg = (u: number, a: number, b: number) => ease((u - a) / (b - a));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Stückweise gerade Kennlinie durch [x, y]. So bekommt ein kurzer Vorgang im Film mehr Zeit. */
export function ramp(x: number, pts: readonly (readonly [number, number])[]) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
}
/** Sanft anfahren und bremsen */
export const easeInOut = (x: number) => { const k = clamp(x); return k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
