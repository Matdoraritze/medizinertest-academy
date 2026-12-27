/** Zeitgefühl: ab wann eine Aufgabe zu lange dauert und was sie am Ende gekostet hat */
export interface Mit { secs: number; budget: number; ok: boolean; choice: number | null }
/** Ab hier meldet sich das Takt-Signal: ein Viertel über der geplanten Zeit, frühestens nach 40 Sekunden */
export const taktAb = (budget: number) => Math.max(40, Math.round(budget * 1.25));
export interface Fresser<T extends Mit> { liste: T[]; /** alle, auch über die Liste hinaus */ n: number; /** Sekunden über dem Plan, zusammen */ zuviel: number; /** So viele mittlere Aufgaben hätten hineingepasst */ statt: number; /** davon trotz der Zeit falsch oder offen */ umsonst: number }
/** Aufgaben, die deutlich über ihrer geplanten Zeit lagen, die teuersten zuerst */
export function zeitfresser<T extends Mit>(rs: T[], max = 6): Fresser<T> {
  const alle = rs.filter(r => r.secs >= taktAb(r.budget)).sort((a, b) => (b.secs - b.budget) - (a.secs - a.budget)), zuviel = alle.reduce((s, r) => s + r.secs - r.budget, 0), mittel = rs.length ? rs.reduce((s, r) => s + r.budget, 0) / rs.length : 1;
  return { liste: alle.slice(0, max), n: alle.length, zuviel: Math.round(zuviel), statt: Math.floor(zuviel / Math.max(1, mittel)), umsonst: alle.filter(r => !r.ok).length };
}
