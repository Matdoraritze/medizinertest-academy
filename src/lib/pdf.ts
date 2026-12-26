/** Kleiner PDF-Schreiber für Druckbögen: A4, Helvetica, Linien und Kreise. Die Ausgabe ist reines ASCII. */
export const A4 = { w: 595, h: 842 };
const WIN: Record<string, string> = { 'ä': '344', 'ö': '366', 'ü': '374', 'Ä': '304', 'Ö': '326', 'Ü': '334', 'ß': '337', '·': '267', '–': '226', '„': '204', '“': '223', '×': '327', 'é': '351' };
const esc = (s: string) => [...s].map(c => (WIN[c] ? `\\${WIN[c]}` : /[()\\]/.test(c) ? `\\${c}` : c >= ' ' && c <= '~' ? c : '?')).join('');
/** Zeichenbreiten von Helvetica (1/1000 der Schriftgröße) für Ausrichtung und Umbruch */
const NARROW: Record<string, number> = { ' ': 278, i: 222, j: 222, l: 222, t: 278, f: 278, r: 333, '.': 278, ',': 278, ':': 278, '-': 333, I: 278, m: 833, w: 722, M: 833, W: 944, '(': 333, ')': 333, s: 500, c: 500, k: 500, z: 500, y: 500, x: 500, v: 500, '–': 556, '·': 278 };
export const textWidth = (s: string, size: number, bold = false) => [...s].reduce((n, c) => n + (NARROW[c] ?? (c >= 'A' && c <= 'Z' ? 690 : 556)), 0) / 1000 * size * (bold ? 1.06 : 1);
const n = (v: number) => (Math.round(v * 100) / 100).toString();

export class Page {
  ops: string[] = [];
  text(x: number, y: number, s: string, size = 10, o: { bold?: boolean; align?: 'l' | 'c' | 'r'; grey?: number } = {}) { const w = o.align ? textWidth(s, size, o.bold) : 0, X = o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x; this.ops.push(`BT ${n(o.grey ?? 0)} g /F${o.bold ? 2 : 1} ${n(size)} Tf ${n(X)} ${n(A4.h - y)} Td (${esc(s)}) Tj ET`); return this; }
  /** Text mit Zeilenumbruch; gibt die Höhe der nächsten Zeile zurück */
  para(x: number, y: number, s: string, size: number, width: number, o: { bold?: boolean; grey?: number } = {}) { let line = '', Y = y; for (const w of s.split(' ')) { const t = line ? `${line} ${w}` : w; if (textWidth(t, size, o.bold) > width && line) { this.text(x, Y, line, size, o); Y += size * 1.35; line = w; } else line = t; } if (line) { this.text(x, Y, line, size, o); Y += size * 1.35; } return Y; }
  line(x1: number, y1: number, x2: number, y2: number, w = .7, grey = 0) { this.ops.push(`${n(grey)} G ${n(w)} w ${n(x1)} ${n(A4.h - y1)} m ${n(x2)} ${n(A4.h - y2)} l S`); return this; }
  rect(x: number, y: number, w: number, h: number, o: { fill?: number; stroke?: number; lw?: number } = {}) { const r = `${n(x)} ${n(A4.h - y - h)} ${n(w)} ${n(h)} re`; if (o.fill !== undefined) this.ops.push(`${n(o.fill)} g ${r} f`); if (o.stroke !== undefined) this.ops.push(`${n(o.stroke)} G ${n(o.lw ?? .7)} w ${r} S`); return this; }
  circle(x: number, y: number, r: number, o: { fill?: number; stroke?: number; lw?: number } = {}) { const k = r * .5523, Y = A4.h - y, p = `${n(x + r)} ${n(Y)} m ${n(x + r)} ${n(Y + k)} ${n(x + k)} ${n(Y + r)} ${n(x)} ${n(Y + r)} c ${n(x - k)} ${n(Y + r)} ${n(x - r)} ${n(Y + k)} ${n(x - r)} ${n(Y)} c ${n(x - r)} ${n(Y - k)} ${n(x - k)} ${n(Y - r)} ${n(x)} ${n(Y - r)} c ${n(x + k)} ${n(Y - r)} ${n(x + r)} ${n(Y - k)} ${n(x + r)} ${n(Y)} c h`; if (o.fill !== undefined) this.ops.push(`${n(o.fill)} g ${p} f`); if (o.stroke !== undefined) this.ops.push(`${n(o.stroke)} G ${n(o.lw ?? .8)} w ${p} S`); return this; }
}
export function pdf(pages: Page[], title: string): string {
  const kids = pages.map((_, i) => `${5 + i * 2} 0 R`).join(' '), objs = [`<< /Type /Catalog /Pages 2 0 R /Lang (de-DE) >>`, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`];
  pages.forEach((p, i) => { const s = p.ops.join('\n'); objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.w} ${A4.h}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
  objs.push(`<< /Title (${esc(title)}) >>`);
  let out = '%PDF-1.4\n'; const at: number[] = [];
  objs.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map(a => `${String(a).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${objs.length} 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return out;
}
