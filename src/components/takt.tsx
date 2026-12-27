import { useEffect, useRef, useState } from 'preact/hooks';
import { taktAb } from '../core/zeit';
import { play } from '../lib/sound';
import { settings } from '../state/settings';
import { Icon } from './icons';

/** Meldet einmal je Aufgabe, dass sie länger dauert als geplant. bisher: schon verbrauchte Sekunden, darf weiterlaufen */
export function useTakt(id: string, budget: number, an: boolean, bisher = 0): boolean {
  const [spaet, set] = useState(false), v = useRef(bisher), jetzt = useRef(bisher); jetzt.current = bisher;
  useEffect(() => {
    set(false); if (!an || !settings().takt) return; v.current = bisher; const ab = taktAb(budget); if (v.current >= ab) { set(true); return; }
    const t = setInterval(() => { if (document.hidden) return; v.current = Math.max(v.current + 1, jetzt.current); if (v.current >= ab) { clearInterval(t); set(true); play('takt'); } }, 1000);
    return () => clearInterval(t);
  }, [id, an]);
  return spaet;
}
export const Takt = ({ da, text }: { da: boolean; text: string }) => <p class={`takt ${da ? 'da' : ''}`} role="status">{da && <><Icon n="clock" s={18} />{text}</>}</p>;
