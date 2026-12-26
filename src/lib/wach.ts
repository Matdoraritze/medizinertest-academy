import { useEffect } from 'preact/hooks';

/** Kann dieser Browser den Bildschirm wach halten? */
export const kannWach = () => typeof navigator !== 'undefined' && 'wakeLock' in navigator;
/** Hält den Bildschirm an, solange die Ansicht offen ist. Nach einem App-Wechsel wird die Sperre neu geholt. */
export function useWach(an = true) {
  useEffect(() => {
    if (!an || !kannWach()) return; let sperre: WakeLockSentinel | null = null, weg = false;
    const hol = () => { if (document.hidden || weg || (sperre && !sperre.released)) return; navigator.wakeLock.request('screen').then(s => { if (weg) void s.release(); else sperre = s; }).catch(() => { /* Energiesparmodus: dann eben nicht */ }); };
    hol(); document.addEventListener('visibilitychange', hol);
    return () => { weg = true; document.removeEventListener('visibilitychange', hol); void sperre?.release(); };
  }, [an]);
}
