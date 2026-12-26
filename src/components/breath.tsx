import { useEffect, useRef, useState } from 'preact/hooks';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { state } from '../state/store';
import { Lotte } from './lotte';
import { Btn } from './ui';

const IN = 4, OUT = 6;
/** Atemübung: 4 Sekunden ein, 6 Sekunden aus. Lotte füllt eine Blase und lässt sie wieder los. */
export function Breath({ rounds, onDone, hint }: { rounds: number; onDone: () => void; hint?: string }) {
  const [t, set] = useState(0), end = useRef(onDone), less = reduced(), all = rounds * (IN + OUT); end.current = onDone;
  useEffect(() => { let on = -1; const t0 = performance.now(), f = () => { const x = (performance.now() - t0) / 1000; if (x >= all) { clearInterval(id); end.current(); return; } const ph = Math.floor(x / (IN + OUT)) * 2 + (x % (IN + OUT) < IN ? 0 : 1); if (ph !== on) { on = ph; play(ph % 2 ? 'out' : 'inn'); } set(x); }, id = setInterval(f, 100); f(); return () => clearInterval(id); }, [rounds]);
  const c = t % (IN + OUT), inn = c < IN, left = Math.ceil(inn ? IN - c : IN + OUT - c), n = Math.min(rounds, Math.floor(t / (IN + OUT)) + 1), a = state().p.avatar;
  return <div class="breath"><div class={`br-b ${less ? '' : inn ? 'inn' : 'out'}`} style={{ '--s': `${inn ? IN : OUT}s` } as Record<string, string>}><i class="br-w" /><i class="br-w b" /><Lotte mood="happy" size={170} morph={a.morph} item={a.item} /></div>
    <p class="br-t" role="status">{inn ? 'Einatmen' : 'Ausatmen'}</p><p class="br-n" aria-hidden="true">{left}</p><p class="mut">{hint ?? (rounds > 1 ? `Atemzug ${n} von ${rounds}` : '')}</p></div>;
}
/** Rettungsanker mitten im Stresstraining */
export function Rescue({ onDone }: { onDone: () => void }) {
  const [over, set] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus(); const y = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = y; }; }, []);
  return <div class="rescue" role="dialog" aria-modal="true" aria-label="Kurz durchatmen" tabIndex={-1} ref={ref} onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') onDone(); }}>
    {over ? <div class="res-c"><h2>Weiter geht’s</h2><p>Such dir jetzt eine Aufgabe, die du sicher kannst. Der erste Treffer bringt den Kopf zurück.</p><Btn full onClick={onDone}>Zurück zum Test</Btn></div>
      : <><h2>Die Uhr steht</h2><Breath rounds={3} onDone={() => set(true)} /><Btn kind="ghost" onClick={onDone}>Es geht schon wieder</Btn></>}</div>;
}
