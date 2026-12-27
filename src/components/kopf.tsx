import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { reduced } from '../state/settings';
import { useKipp } from './himmel';
import { Icon } from './icons';
import { Sand, Scene, type WorldId } from './world';

/** Beim Scrollen verschieben sich Ferne, Bühne und Vordergrund verschieden schnell */
export function useRollen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el || reduced()) return; let w = 0;
    const setze = () => { w = 0; el.style.setProperty('--roll', String(Math.max(0, Math.min(420, scrollY)))); }, bald = () => { w ||= requestAnimationFrame(setze); };
    addEventListener('scroll', bald, { passive: true }); return () => { cancelAnimationFrame(w); removeEventListener('scroll', bald); };
  }, []);
  return ref;
}
interface P { w: WorldId; title: string; sub?: string; cls?: string; licht?: { boden?: number; netz?: number; strahl?: number }; /** Knopf oben rechts */ oben?: ComponentChildren; children?: ComponentChildren }
/** Randloser Kopf einer Hauptseite: oben der Titel im Wasser, unten auf dem Meeresboden das Wichtigste */
export function Kopf({ w, title, sub, cls, licht, oben, children }: P) {
  const ref = useRollen<HTMLElement>(); useKipp(ref);
  return <header class={`kopf ${cls ?? ''}`} data-w={w} ref={ref}><Scene w={w} wide licht={{ boden: .42, ...licht }} leben={{ fische: 3, oben: .34, unten: .74 }} /><div class="kopf-o"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{oben}</div>{children}<Sand /></header>;
}
/** Runder Pfeil am Ende einer Kopfzeile */
export const Weiter = () => <span class="kopf-p" aria-hidden="true"><Icon n="chev" s={24} w={2.6} /></span>;
