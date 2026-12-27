/*
 * Macht aus einem gerechneten Bild ein gedrucktes: Farben in Stufen, dunkle Konturen, Rasterpunkte im Schatten,
 * Fluchtlinien zum Einschlag und ein Wort in einer Zacke. So sieht das Standbild beim letzten Treffer aus.
 */
const TINTE = '#1a0f1f';
/** Farbstufen, Konturen und Raster. Arbeitet direkt auf den Bildpunkten, weil Safari 16 keine Filter für Zeichenflächen kennt. */
export function druck(d: Uint8ClampedArray, w: number, h: number, punkt: number): void {
  const hell = new Uint8Array(w * h); for (let i = 0, k = 0; k < hell.length; i += 4, k++) hell[k] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
  const c = Math.SQRT1_2 / punkt;
  for (let y = 0, k = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, k++, i += 4) {
    const L = hell[k], stufe = (L < 38 ? 26 : L < 84 ? 66 : L < 138 ? 118 : L < 196 ? 178 : 232), f = stufe / Math.max(14, L);
    let r = d[i] * f, g = d[i + 1] * f, b = d[i + 2] * f; const m = (r + g + b) / 3; r = m + (r - m) * 1.32; g = m + (g - m) * 1.32; b = m + (b - m) * 1.32;
    if (L < 138) { const u = (x + y) * c, v = (x - y) * c, fu = u - Math.floor(u) - .5, fv = v - Math.floor(v) - .5, q = fu * fu + fv * fv, gross = (138 - L) / 138 * .2; if (q < gross) { r *= .5; g *= .46; b *= .56; } }
    if (x > 1 && y > 1 && x < w - 2 && y < h - 2) { const gx = hell[k + 2] - hell[k - 2], gy = hell[k + w * 2] - hell[k - w * 2], e = Math.abs(gx) + Math.abs(gy); if (e > 62) { const z = Math.min(1, (e - 62) / 46); r += (26 - r) * z; g += (15 - g) * z; b += (31 - b) * z; } }
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
  }
}
const zf = (i: number, k = 0) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
/** Zacken um eine Ellipse */
function zacke(g: CanvasRenderingContext2D, rx: number, ry: number, n: number, tief: number, saat: number) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, k = i % 2 ? 1 - tief : 1 + zf(i, saat) * .22; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rx * k, Math.sin(a) * ry * k); } g.closePath(); }
/** Setzt Fluchtlinien, Wort und Rahmen auf das gedruckte Bild. mitte in Anteilen von Breite und Höhe. */
export function comicBild(bild: HTMLCanvasElement, w: number, h: number, mitte: [number, number], wort: string): HTMLCanvasElement | null {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); if (!g) return null;
  const k = Math.min(1, 1100 / Math.max(w, h)), bw = Math.round(w * k), bh = Math.round(h * k), klein = document.createElement('canvas'); klein.width = bw; klein.height = bh; const q = klein.getContext('2d', { willReadFrequently: true }); if (!q) return null;
  q.drawImage(bild, 0, 0, bw, bh); const px = q.getImageData(0, 0, bw, bh); druck(px.data, bw, bh, Math.max(4, Math.min(bw, bh) / 74)); q.putImageData(px, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(klein, 0, 0, w, h);
  const [mx, my] = [mitte[0] * w, mitte[1] * h], kurz = Math.min(w, h), weit = Math.hypot(w, h), E = kurz / 390;
  // Fluchtlinien: weiß und dunkel im Wechsel, frei bleibt die Mitte
  for (let i = 0; i < 74; i++) { const a = (i + zf(i) * .7) / 74 * Math.PI * 2, b = .008 + zf(i, 2) * .02, r = kurz * (.5 + zf(i, 3) * .24); g.beginPath(); g.moveTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * 1.12); g.lineTo(mx + Math.cos(a - b) * weit, my + Math.sin(a - b) * weit); g.lineTo(mx + Math.cos(a + b) * weit, my + Math.sin(a + b) * weit); g.closePath(); g.fillStyle = i % 3 ? '#fffaf0' : TINTE; g.globalAlpha = i % 3 ? .92 : .8; g.fill(); } g.globalAlpha = 1;
  // Das Wort, schräg in seiner Zacke
  const hoch = h > w, bx = hoch ? w / 2 : w * .73, by = hoch ? h * .69 : h * .67; let pt = kurz * (hoch ? .2 : .17); g.font = `800 ${pt}px "Gabarito Variable",system-ui,sans-serif`; const max = (hoch ? .8 : .42) * w, br = g.measureText(wort).width; if (br > max) { pt *= max / br; g.font = `800 ${pt}px "Gabarito Variable",system-ui,sans-serif`; } const tb = Math.min(br, max);
  g.save(); g.translate(bx, by); g.rotate(-.12); g.lineJoin = 'round'; g.save(); g.translate(7 * E, 9 * E); zacke(g, tb * .62, pt * 1.18, 15, .24, 3); g.fillStyle = TINTE; g.fill(); g.restore(); zacke(g, tb * .62, pt * 1.18, 15, .24, 3); g.fillStyle = '#ffd257'; g.fill(); g.lineWidth = 5 * E; g.strokeStyle = TINTE; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = pt * .2; g.strokeStyle = TINTE; g.strokeText(wort, 3 * E, pt * .04 + 3 * E); g.strokeText(wort, 0, pt * .04); g.fillStyle = '#fffaf0'; g.fillText(wort, 0, pt * .04); g.restore();
  // Rahmen wie ein Feld im Heft
  const rd = 11 * E; g.strokeStyle = '#fffaf0'; g.lineWidth = rd * 2; g.strokeRect(0, 0, w, h); g.strokeStyle = TINTE; g.lineWidth = 4 * E; g.strokeRect(rd, rd, w - rd * 2, h - rd * 2);
  return cv;
}
