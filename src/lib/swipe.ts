import { useEffect, useRef } from 'preact/hooks';
import { reduced } from '../state/settings';

/** Elemente, die waagerechtes Ziehen selbst brauchen */
const OWN = 'input,.cube,.board,.strip,.plot,.tank,.zoom,[data-noswipe]';
const scrolls = (el: Element | null, stop: Element): boolean => { for (let e = el; e && e !== stop; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
export interface Swipe { left?: () => void; right?: () => void }

/** Wischen mit dem Daumen: Das Element folgt dem Finger und blättert ab einer deutlichen Bewegung. */
export function useSwipe(on: Swipe) {
  const ref = useRef<HTMLElement | null>(null), cb = useRef(on); cb.current = on;
  const drop = useRef<(() => void) | null>(null);
  useEffect(() => () => drop.current?.(), []);
  // Gleichbleibende Funktion: Neuzeichnen mitten in einer Geste darf sie nicht abbrechen
  const fn = useRef<(el: HTMLElement | null) => void>(null!);
  fn.current ??= (el: HTMLElement | null) => {
    if (!el || el === ref.current) return;
    drop.current?.(); ref.current = el;
    let x0 = 0, y0 = 0, t0 = 0, mode: '' | 'x' | 'no' = 'no', dx = 0;
    const start = (e: TouchEvent) => {
      const t = e.touches[0], g = e.target as Element;
      // Am linken Rand liegt die Zurück-Geste von iOS
      mode = e.touches.length > 1 || t.clientX < 26 || !!g.closest(OWN) || scrolls(g, el) ? 'no' : '';
      x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); dx = 0; el.style.transition = 'none';
    };
    const move = (e: TouchEvent) => {
      if (mode === 'no') return;
      const t = e.touches[0], ax = t.clientX - x0, ay = t.clientY - y0;
      if (!mode) { if (Math.abs(ax) < 10 && Math.abs(ay) < 10) return; mode = Math.abs(ax) > Math.abs(ay) * 1.5 ? 'x' : 'no'; if (mode === 'no') return; }
      if (e.cancelable) e.preventDefault();
      dx = ax; const can = dx < 0 ? cb.current.left : cb.current.right;
      el.style.transform = `translateX(${can ? dx * .85 : dx * .18}px)`; el.style.opacity = can ? String(1 - Math.min(.5, Math.abs(dx) / innerWidth * .8)) : '';
    };
    const end = () => {
      if (mode !== 'x') { mode = 'no'; el.style.transition = ''; return; }
      mode = 'no';
      const f = dx < 0 ? cb.current.left : cb.current.right, fast = Math.abs(dx) / Math.max(1, Date.now() - t0) > .45, hit = !!f && (Math.abs(dx) > innerWidth * .26 || (fast && Math.abs(dx) > 42));
      const clear = () => { el.style.transition = el.style.transform = el.style.opacity = ''; };
      if (!hit) { el.style.transition = 'transform .28s cubic-bezier(.2,.8,.25,1),opacity .2s'; el.style.transform = ''; el.style.opacity = ''; setTimeout(() => { if (mode === 'no') el.style.transition = ''; }, 300); return; }
      if (reduced()) { clear(); f!(); return; }
      el.style.transition = 'transform .14s ease-in,opacity .14s'; el.style.transform = `translateX(${dx < 0 ? '-' : ''}60vw)`; el.style.opacity = '0';
      setTimeout(() => { clear(); f!(); }, 130);
    };
    el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', move, { passive: false }); el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    drop.current = () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
  };
  return fn.current;
}
