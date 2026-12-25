export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function fromKey(k: string): Date { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); }
export function addDays(k: string, n: number): string { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); }
export function diffDays(a: string, b: string): number { return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 864e5); }
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const weekday = (k: string) => WD[fromKey(k).getDay()];
export const monthName = (m: number) => MO[m];
export function longDate(k: string): string { const d = fromKey(k); return `${d.getDate()}. ${MO[d.getMonth()]} ${d.getFullYear()}`; }
export function shortDate(k: string): string { const d = fromKey(k); return `${d.getDate()}.${d.getMonth() + 1}.`; }
/** Montag der Woche */
export function weekStart(k: string): string { const d = fromKey(k); return addDays(k, -((d.getDay() + 6) % 7)); }
