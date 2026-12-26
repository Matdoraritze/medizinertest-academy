import { feierStufe, reduced } from '../state/settings';
import { play } from './sound';

/* Wasser-Berührung: Ein Tipp ins Wasser zieht Ringe, und Fische weichen aus. */
const WASSER = '.sea,.water,.tank:not(.edit),.stage,.me-sc,.feat .sc,.er-w';
const FERN = 150;

function ringe(x: number, y: number) {
  for (let i = 0; i < (feierStufe() > 1 ? 3 : 1); i++) {
    const o = document.createElement('i'); o.className = 'wring'; o.setAttribute('aria-hidden', 'true'); o.style.left = `${x}px`; o.style.top = `${y}px`; document.body.append(o);
    void o.animate([{ transform: 'scale(.15)', opacity: .9 }, { transform: `scale(${1 - i * .18})`, opacity: 0 }], { duration: 900, delay: i * 140, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }).finished.then(() => o.remove(), () => o.remove());
  }
}
/** Fische in der Nähe huschen weg und kommen zurück */
function fliehen(feld: Element, x: number, y: number) {
  feld.querySelectorAll<HTMLElement | SVGGElement>('.fl,.gast>span').forEach(f => {
    const r = f.getBoundingClientRect(), dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, d = Math.hypot(dx, dy); if (d > FERN || !r.width) return;
    const svg = f instanceof SVGGElement, k = svg ? Math.abs(f.getScreenCTM()?.a ?? 1) || 1 : 1, weit = (FERN - d) * .6 + 18, X = dx / (d || 1) * weit / k, Y = dy / (d || 1) * weit / k;
    const weg = svg ? { transform: `translate(${X}px, ${Y}px)` } : { translate: `${X}px ${Y}px` }, da = svg ? { transform: 'translate(0, 0)' } : { translate: '0 0' };
    f.animate([da, { ...weg, offset: .25 }, { ...weg, offset: .55 }, da], { duration: 1500, easing: 'ease-out' });
  });
}
export function startWater() {
  let ab: { x: number; y: number; t: number } | null = null, zuletzt = 0;
  addEventListener('pointerdown', (e: PointerEvent) => { ab = { x: e.clientX, y: e.clientY, t: e.timeStamp }; }, { passive: true, capture: true });
  addEventListener('pointerup', (e: PointerEvent) => {
    const s = ab; ab = null; if (!s || reduced() || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10 || e.timeStamp - s.t > 600) return;
    const t = e.target as Element, feld = t.closest?.(WASSER); if (!feld || t.closest('a,button,input,label,select,textarea,.sheet')) return;
    ringe(e.clientX, e.clientY); fliehen(feld, e.clientX, e.clientY);
    if (e.timeStamp - zuletzt > 250) play('drip'); zuletzt = e.timeStamp;
  }, { passive: true, capture: true });
}
