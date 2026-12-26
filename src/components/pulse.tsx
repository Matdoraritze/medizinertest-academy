import { addDays, weekday } from '../lib/date';
import type { Day, Profile } from '../core/model';
import { useWidth } from './ui';

/** Die Lernserie als EKG: gelernter Tag = Herzschlag, Pause = flache Linie, Defi = kleiner Stromstoß. */
export function Pulse({ p, days, day, n = 14, h = 74, min = 5 }: { p: Profile; days: Map<string, Day>; day: string; n?: number; h?: number; min?: number }) {
  const [ref, W] = useWidth(320), w = W / n, base = h * .62, ks = Array.from({ length: n }, (_, i) => addDays(day, i - n + 1));
  const on = (k: string) => (days.get(k)?.n ?? 0) >= min, seg = (x: number, a: number) => { const m = x + w / 2, u = Math.min(w, 30); return `L${m - u * .42} ${base}q${u * .08} ${-a * .22} ${u * .16} 0L${m - u * .1} ${base + a * .16}L${m} ${base - a}L${m + u * .11} ${base + a * .34}L${m + u * .19} ${base}q${u * .1} ${-a * .3} ${u * .2} 0`; };
  const amp = (k: string) => h * (.32 + .24 * Math.min(1, (days.get(k)?.xp ?? 0) / Math.max(1, p.goal) / 1.500));
  const d = `M0 ${base}` + ks.map((k, i) => (on(k) ? seg(i * w, amp(k)) : `L${(i + 1) * w} ${base}`)).join('') + `L${W} ${base}`, tdy = on(day);
  return <div class="pulse" ref={ref}><svg width={W} height={h + 16} role="img" aria-label={`Lernserie der letzten ${n} Tage: ${ks.filter(on).length} Tage gelernt`}>
    {ks.map((k, i) => <text key={k} x={(i + .5) * w} y={h + 12} text-anchor="middle" class={k === day ? 'now' : ''}>{weekday(k)[0]}</text>)}
    <path d={d} class="ecg-bg" /><path d={d} class="ecg" pathLength={1} />
    {ks.map((k, i) => p.streak.saved.includes(k) && <path key={k} class="zap" d={`M${(i + .5) * w + 3} ${base - 20}l-7 11h7l-4 10`} />)}
    {!tdy && <circle class="ecg-now" cx={(n - .5) * w} cy={base} r="5" />}
  </svg></div>;
}
