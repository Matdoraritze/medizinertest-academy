/** Deutsche Zahlenschreibweise ohne Locale-Abhängigkeit (für stabile Aufgaben auf allen Geräten). */
export function fmt(n: number, digits = 6): string {
  const neg = n < 0;
  let s = Math.abs(n).toFixed(digits);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  const [i, d] = s.split('.');
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg && +s !== 0 ? '−' : '') + int + (d ? ',' + d : '');
}
/** feste Nachkommastellen */
export function fix(n: number, digits: number): string {
  const [i, d] = Math.abs(n).toFixed(digits).split('.');
  return (n < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
export function clock(secs: number): string {
  const s = Math.max(0, Math.ceil(secs));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
export function duration(secs: number): string {
  if (secs < 60) return `${Math.round(secs)}\u00a0s`;
  const m = Math.round(secs / 60);
  if (m < 60) return `${m}\u00a0min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h}\u00a0h ${m % 60}\u00a0min` : `${h}\u00a0h`;
}
export const pct = (x: number) => `${Math.round(x * 100)}\u00a0%`;
export const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n === 1 ? one : many}`;

/** Setzt weiche Trennstellen in lange Zusammensetzungen, damit schmale Karten nicht mitten in der Silbe umbrechen */
export const soft = (s: string) => s.replace(/(Personen|Experten|Prüfungs|Nach|Tages|Selbst|Kalkstein|Erlenmeyer|Posthorn|Seepferd|Sonnen|Leucht|Kristall|Präzisions)(?=[a-zäöü]{4})/g, '$1\u00ad');
