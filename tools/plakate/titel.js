// Schrift auf dem Plakat: Titel als Block auf volle Breite, darüber der Satz, unten die Fußzeile.
import { leer } from './pinsel.js'; import { PLAKAT } from '/src/core/plakate.ts';
const BR = 800, F = (g, px, gewicht = 900) => { g.font = `${gewicht} ${px}px "Gabarito Variable"`; };
export function titel(id, nurTitel) {
  const P = PLAKAT[id], c = leer(BR, 1200), g = c.getContext('2d'), boss = P.boss; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  // Zeilen einpassen: höchstens 700 breit, die letzte endet bei y = 1108
  const z = P.titel.map(t => { const T = t.toUpperCase(), ls = boss ? 0 : T.length > 9 ? 1 : 4; g.letterSpacing = `${ls}px`; F(g, 100); const w = g.measureText(T).width - ls; return { T, ls, px: Math.min(boss ? 176 : P.titel.length > 1 ? 118 : 150, 100 * 704 / w) }; });
  let y = 1108; for (let i = z.length - 1; i >= 0; i--) { z[i].y = y; y -= z[i].px * (/[ÄÖÜ]/.test(z[i].T) ? .93 : .74) + 16; }
  g.save(); if (boss) { g.translate(400, 1050); g.transform(1, -.035, -.1, 1, 0, 0); g.translate(-400, -1050); }
  for (const { T, ls, px, y } of z) { g.letterSpacing = `${ls}px`; F(g, px); const x = 400 + ls / 2; g.fillStyle = '#05060c'; g.strokeStyle = '#05060c'; for (let k = Math.round(px * .07); k > 0; k -= 2) { g.lineWidth = 8; g.strokeText(T, x + k * .5, y + k); } g.lineWidth = Math.max(8, px * .09); g.strokeText(T, x, y); g.fillStyle = P.farbe; g.fillText(T, x, y); }
  g.restore(); if (nurTitel) return c; const top = Math.min(...z.map(q => q.y - q.px * (/[ÄÖÜ]/.test(q.T) ? .93 : .74))) - (boss ? 30 : 22);
  g.letterSpacing = '.5px'; F(g, 34, 650); let s = 34; while (g.measureText(P.satz).width > 690) F(g, --s, 650); g.strokeStyle = '#05060ce0'; g.lineWidth = 9; g.strokeText(P.satz, 400, top); g.fillStyle = '#fffaf0'; g.fillText(P.satz, 400, top);
  g.letterSpacing = '3px'; F(g, 21, 600); g.fillStyle = '#fffaf0c8'; g.fillText(P.fuss.toUpperCase(), 401, 1160); return c;
}
