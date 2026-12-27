import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { go } from '../lib/router';
import { hold } from '../state/store';
import { PlayBar, Quit } from './player';
import { Scene, type WorldId } from './world';

interface P { w: WorldId; /** Überschrift für Vorleseprogramme */ h: string; v: number; cls?: string; tag?: ComponentChildren; /** Wohin „Beenden“ führt */ raus: string; /** Erst nachfragen, wenn schon etwas geschafft ist */ frag?: boolean; dock?: ComponentChildren; /** eigenes Bild statt der Unterwasserwelt */ bild?: ComponentChildren; children: ComponentChildren }
/** Randlose Spielseite unter Wasser: Die Welt füllt den Bildschirm, davor liegen Karten */
export function Tauchraum({ w, h, v, cls, tag, raus, frag, dock, bild, children }: P) {
  const [quit, set] = useState(false);
  const [rollt, setR] = useState(false);
  useEffect(() => { const f = () => setR(scrollY > 10); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { hold(true); return () => hold(false); }, []);
  return <div class={`play tauch ${rollt ? 'gerollt' : ''} ${cls ?? ''}`} data-w={w}><div class="tauch-bg">{bild ?? <Scene w={w} wide licht={{ boden: .3, netz: .8 }} leben={{}} />}</div>
    <PlayBar h={h} v={v} onQuit={() => (frag ? set(true) : go(raus))}>{tag}</PlayBar>{children}{dock && <div class="dock">{dock}</div>}
    {quit && <Quit onStay={() => set(false)} onQuit={() => go(raus)} text="Diese Runde zählt dann nicht." />}</div>;
}
