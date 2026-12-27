/*
 * Ein Fisch zum Umdrehen, gemalt auf einer flachen Leinwand: Der Körper ist eine Reihe von Scheiben auf einer Achse,
 * die sich um die Hochachse dreht. So schwimmt er seitlich vorbei und schaut dich trotzdem von vorn an.
 */
export type RGB = [number, number, number];
export interface Kleid { /** Körper, Rücken, Bauch, Flossen */ k: RGB; r: RGB; b: RGB; f: RGB; /** Streifen */ s?: RGB }
export const rgb = (h: string): RGB => { const v = h.trim().replace('#', ''); return [0, 2, 4].map(i => parseInt((v.length === 3 ? [...v].map(c => c + c).join('') : v).slice(i, i + 2), 16) || 0) as RGB; };
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t) as RGB, css = (c: RGB) => `rgb(${c.map(Math.round).join()})`;
/** Halbe Höhe des Körpers entlang der Achse: −1 Nase, 0,8 Schwanzwurzel */
export const dicke = (a: number) => { const u = (a + 1) / 1.8; return .1 + .44 * Math.pow(Math.sin(Math.PI * Math.pow(u, .62)), .82) + .03 * u; };
export interface Pose { x: number; y: number; /** halbe Länge in Punkten */ l: number; /** 0 nach rechts, π/2 zu dir, π nach links */ dreh: number; /** Neigung im Bild */ neig: number; /** Flossenschlag */ ph: number; /** Lid 0 zu bis 1 auf */ lid: number; /** Mund 0 bis 1 */ mund: number; blick: [number, number]; /** 0 nah und klar, 1 weit weg im Dunst */ dunst: number }
export function malFisch(g: CanvasRenderingContext2D, o: Pose, kl: Kleid, wasser: RGB) {
  const c = Math.cos(o.dreh), s = Math.sin(o.dreh), L = o.l, F = (x: RGB) => css(mix(x, wasser, o.dunst * .72)), welle = (a: number) => Math.sin(o.ph - a * 1.9) * .13 * Math.max(0, a + .7), X = (a: number, q = 0) => -a * c - (q + welle(a)) * s, tief = (a: number, q = 0) => 1 + (-a * s + q * c) * .14;
  g.save(); g.translate(o.x, o.y); g.rotate(o.neig); g.scale(L, L); g.lineJoin = g.lineCap = 'round';
  const flosse = (pt: [number, number, number][], f: string) => { g.fillStyle = f; g.beginPath(); pt.forEach(([a, y, q], i) => { const x = X(a, q), k = tief(a, q); if (i) g.lineTo(x * k, y * k); else g.moveTo(x * k, y * k); }); g.closePath(); g.fill(); g.strokeStyle = f; g.lineWidth = .07; g.stroke(); };
  const schwanz = () => { const w = Math.sin(o.ph - 1.7) * .3; flosse([[.72, 0, 0], [1.22, -.44, w], [1.1, -.02, w * .8], [1.22, .4, w]], F(kl.f)); }, seite = (q: -1 | 1) => { const w = .5 + .5 * Math.sin(o.ph * .8 + q); flosse([[-.24, .1, q * .22], [.16, .2 + w * .1, q * (.3 + w * .26)], [.06, .38 + w * .06, q * (.26 + w * .2)]], F(mix(kl.f, [255, 255, 255], .12))); };
  const rueck = () => flosse([[-.34, -dicke(-.34) + .04, 0], [-.02, -dicke(0) - .26, 0], [.42, -dicke(.42) - .14, 0], [.5, -dicke(.5) + .03, 0]], F(kl.f)), vorn = s >= 0;
  if (vorn) schwanz(); seite(c >= 0 ? -1 : 1); rueck();
  const leib = new Path2D(), N = 20; for (let i = 0; i <= N; i++) { const a = -1 + 1.84 * i / N, r = dicke(a), k = tief(a); leib.ellipse(X(a) * k, 0, Math.max(.02, Math.hypot(.09 * c, r * .8 * s)) * k, r * k, 0, 0, 7); leib.closePath(); }
  const v = g.createLinearGradient(0, -.52, 0, .54); v.addColorStop(0, F(kl.r)); v.addColorStop(.42, F(kl.k)); v.addColorStop(.66, F(kl.k)); v.addColorStop(1, F(kl.b)); g.fillStyle = v; g.fill(leib); const form = Math.abs(c) > .3 ? new Path2D() : leib; if (form !== leib) { for (const q of [-1, 1]) for (let i = 0; i <= 28; i++) { const a = -1 + 1.8 * (q < 0 ? i : 28 - i) / 28, k = tief(a); form.lineTo(X(a) * k, q * dicke(a) * k); } form.closePath(); g.lineWidth = .03; g.strokeStyle = v; g.fill(form); g.stroke(form); }
  if (kl.s) { g.save(); g.clip(form); g.globalAlpha = Math.pow(Math.abs(c), .8); g.strokeStyle = F(kl.s); g.lineWidth = .15; for (const a of [-.4, .22]) { const b = X(a), w = .12 * Math.sign(c || 1); g.beginPath(); g.moveTo(b - w, -.6); g.quadraticCurveTo(b + w * .8, 0, b - w, .6); g.stroke(); } g.restore(); }
  // Glanz auf dem Rücken
  g.save(); g.clip(form); g.globalAlpha = .28 * (1 - o.dunst); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X(-.3) - .06, -.32, .2 + .28 * Math.abs(c), .07, 0, 0, 7); g.fill(); g.restore();
  if (!vorn) schwanz();
  const R = .15 + .045 * Math.max(0, s), augen = ([-1, 1] as const).map(q => ({ q, z: q * .72 * c + .7 * s })).filter(e => e.z > .06).sort((a, b) => a.z - b.z);
  for (const { q, z } of augen) { const a = -.56, r = dicke(a), k = tief(a, q * r * .7), x = X(a, q * r * .72) * k, y = -.1 * k, w = Math.min(1, z * 1.25), h = Math.max(.06, o.lid); g.fillStyle = F([255, 255, 255]); g.beginPath(); g.ellipse(x, y, R * w * k, R * h * k, 0, 0, 7); g.fill(); if (h < .3) continue; const px = x + o.blick[0] * R * .34 * w - (1 - s) * .2 * R * Math.sign(-c), py = y + o.blick[1] * R * .3; g.fillStyle = F([14, 30, 40]); g.beginPath(); g.ellipse(px, py, R * .62 * w * k, R * .66 * h * k, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - R * .2 * w, py - R * .24, R * .2 * k, 0, 7); g.fill(); }
  if (s > -.3) { const x = X(-.97), y = .15, vorne = Math.max(0, s); g.strokeStyle = F(mix(kl.k, [20, 20, 40], .62)); g.lineWidth = .045; g.beginPath(); if (o.mund > .15) { g.fillStyle = F([90, 30, 50]); g.ellipse(x, y, .05 + .05 * vorne, .03 + .08 * o.mund, 0, 0, 7); g.fill(); } else { const w = .05 + .1 * vorne; g.moveTo(x - w, y - .012); g.quadraticCurveTo(x, y + .07 * (.4 + vorne), x + w, y - .012); g.stroke(); } }
  seite(c >= 0 ? 1 : -1); g.restore();
}
