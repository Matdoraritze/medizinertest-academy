import { kann } from '../lib/handschrift';
import type { Solve } from './steps';

const bare = (s: string) => s.replace(/[~^]/g, '').replace(/[.,;]+$/, ''), OP = /^[·+−:/×]$/, ZAHL = /^[(√−]*[\d½¼¾][\d.,²³½¼⁴)%°/]*$/, WORT = /^[(√]*[A-Za-zÄÖÜäöüßΔλρΩπµναβη²³0-9/()]+$/, /** Davor oder danach gehört noch etwas dazu, das nicht mit im Sand steht */ VOR = /^(?:von|cos|sin|log|mal|je|pro|hoch|[Mm]inus|[Pp]lus|das|der|die|ein|eine|den)$/, NACH = /^(?:in|pro|je|mal|von|hoch|auf)$/, E = '(?:[nµmcdk]?m[²³]?|[mµ]?s|min|h|[kmµn]?g|[mµd]?l|k?m?V|m?A|Ω|k?W|k?J|kcal|k?N|[kh]?Pa|m?bar|m?mol|K|°C|[kM]?Hz|dB|dpt|C|u|T|%|€|°)', EINHEIT = new RegExp(`^${E}(?:\\/\\(?${E})*[)]*$|^[A-ZÄÖÜ][a-zäöü]{2,}$|^[A-Z][A-Za-z]?\\d[A-Za-z0-9()]*$`);
/** Anfang des Terms, der bei Wort n (ausschließlich) endet; −1, wenn dort kein Term steht */
function zurueck(w: string[], n: number): number {
  for (let k = n; ;) {
    const t = bare(w[k - 1] ?? ''); if (!t) return -1;
    if (ZAHL.test(t)) k--; else if (EINHEIT.test(t) && k > 1 && ZAHL.test(bare(w[k - 2]))) k -= 2; else if (WORT.test(t) && (t.replace(/[()√²³]/g, '').length <= 3 || k === 1 || /^[A-ZÄÖÜ]/.test(t))) k--; else return -1;
    if (k > 1 && OP.test(w[k - 1])) { k--; continue; }
    return k === 1 && OP.test(w[0]) ? -1 : k;
  }
}
/** Ende des Terms ab Wort n; −1, wenn dort kein Term steht */
function vor(w: string[], n: number): number {
  for (let k = n; ;) {
    const t = bare(w[k] ?? ''); if (!t) return -1; const satz = (i: number) => /[.,;]$/.test(w[i]);
    if (ZAHL.test(t)) { k++; if (!satz(k - 1) && w[k] && EINHEIT.test(bare(w[k]))) k++; } else if (WORT.test(t) && (t.replace(/[()√²³]/g, '').length <= 3 || /^[A-ZÄÖÜ]/.test(t))) k++; else return -1;
    if (!satz(k - 1) && w[k] && OP.test(w[k])) { k++; continue; } return k;
  }
}
/** Was Lotte aus einem Rechenschritt in den Sand schreibt: nur die Gleichung, ohne Worte drumherum. Nichts Passendes: null */
export function sandText(s: { label?: string; text: string }): string | null {
  const w = s.text.replace(/\*/g, '').replace(/\u00a0/g, ' ').trim().split(/\s+/), i = w.findIndex(x => /^[=≈]$/.test(x)); if (i < 1) return null;
  const a = zurueck(w, i); if (a < 0 || VOR.test(w[a - 1] ?? '')) return null; const glieder = [w.slice(a, i).join(' ')]; let k = i;
  while (w[k] && /^[=≈]$/.test(w[k])) { const e = vor(w, k + 1); if (e < 0 || NACH.test(w[e] ?? '') && !/[.,;]$/.test(w[e - 1])) break; glieder.push(w.slice(k, e).join(' ')); if (/[.,;]$/.test(w[e - 1])) break; k = e; }
  if (glieder.length < 2) return null; while (glieder.join(' ').length > 46 && glieder.length > 2) glieder.splice(1, 1); const t = glieder.join(' ').replace(/[.,;]+$/, '').replace(/^\(([^()]*[=≈][^()]*)\)$/, '$1'), n = (z: string) => t.split(z).length - 1;
  if (t.length > 46 || t.length < 6 || /^\([a-z]+\) =/.test(t) || n('(') !== n(')') || n('^') & 1 || n('~') & 1 || !/\d| [·:+−] /.test(t)) return null;
  return [...t.replace(/[~^]/g, '')].every(kann) ? t : null;
}
/** Zeilen im Sand für die ersten n Schritte; gleiche Zeilen nacheinander fallen weg */
export const sandZeilen = (s: Solve, n: number): string[] => s.steps.slice(0, n).flatMap(x => sandText(x) ?? []).filter((x, i, l) => x !== l[i - 1]);
