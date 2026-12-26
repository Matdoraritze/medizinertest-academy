import { reduced } from '../state/settings';
import { dirOf, path } from './router';

/*
 * Seitenwechsel durchs Bullauge: Was angetippt wurde, wächst zur neuen Seite, und beim Zurückgehen zieht es sich wieder zusammen.
 * Die alte Seite bleibt dafür kurz als starres Abbild liegen. Der Wechsel selbst passiert sofort, nur das Bild kommt nach.
 */
interface Tap { x: number; y: number; r: number; w: string; t: number }
interface Plan { kind: 'open' | 'close'; ghost: HTMLElement; tap?: Tap; key: string }
const DEEP = /^\/(lernen\/|lesson\/|play\/|exam\/run|aquarium)/, OUT = 'cubic-bezier(.42,.04,.22,1)', MS = 440;
let tap: Tap | null = null, from = '', plan: Plan | null = null, stop: (() => void) | null = null;
const seen = new Map<string, number>(), flug = new Map<string, DOMRect>();
const sichtbar = (r: DOMRect) => r.width > 0 && r.bottom > 0 && r.top < innerHeight;
/** Läuft gerade ein Wechsel? Dann warten andere Bewegungen, etwa das Hinabtauchen im Lernpfad */
export const irisMs = () => (plan || stop ? MS + 60 : 0);

const click = (e: MouseEvent) => {
  const el = (e.target as Element).closest?.('a[href^="#"],button'); if (!el) return;
  const hole = el.querySelector('.port'), r = (hole ?? el).getBoundingClientRect(), key = !e.clientX && !e.clientY;
  tap = { x: hole || key ? r.left + r.width / 2 : e.clientX, y: hole || key ? r.top + r.height / 2 : e.clientY, r: hole ? r.width / 2 : 0, w: el.closest<HTMLElement>('[data-w]')?.dataset.w ?? 'see', t: Date.now() };
};
const change = () => {
  const old = from, to = path(); from = to; if (old === to) return;
  seen.set(old, scrollY); stop?.(); plan = null;
  flug.clear();
  if (reduced() || document.hidden) return;
  // Merken, wo Lotte und Perlen gerade sind: Auf der neuen Seite wandern sie von hier an ihren Platz
  document.querySelectorAll<HTMLElement>('.app [data-fly]').forEach(e => { const r = e.getBoundingClientRect(); if (sichtbar(r)) flug.set(e.dataset.fly!, r); });
  const dir = dirOf(old, to), app = document.querySelector<HTMLElement>('.app'), key = /^\/lernen\/(\w+)$/.exec(old)?.[1] ?? '';
  const open = dir === 'fwd' && DEEP.test(to) && tap && Date.now() - tap.t < 900, close = dir === 'bwd' && key && to === '/lernen';
  if (!app || !(open || close)) return;
  const g = document.createElement('div'), c = app.cloneNode(true) as HTMLElement;
  c.querySelectorAll('.tabbar,.toast,script').forEach(x => x.remove()); c.style.marginTop = `${-scrollY}px`; c.querySelector('.view')?.classList.replace('view', 'view0');
  g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true; g.append(c);
  plan = { kind: open ? 'open' : 'close', ghost: g, tap: tap ?? undefined, key };
};
/** Beim Zurückgehen dort weitermachen, wo man war */
export const lastScroll = (p: string) => seen.get(p) ?? 0;

/** Nach dem Zeichnen der neuen Seite aufrufen: startet den vorbereiteten Wechsel */
export function runIris(view: HTMLElement | null) {
  const p = plan; if (!p || !view) { plan = null; if (view) wandern(view); flug.clear(); return; }
  const { ghost } = p, root = document.documentElement, W = innerWidth, H = innerHeight, anims: Animation[] = [];
  view.style.animation = 'none';
  const end = () => { stop = null; plan = null; clearTimeout(late); anims.forEach(a => a.cancel()); ghost.remove(); tint?.remove(); root.classList.remove('iris'); };
  let tint: HTMLElement | undefined; const late = setTimeout(end, MS + 260); stop = end;
  if (p.kind === 'open') {
    const { x, y, r, w } = p.tap!, far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 8, b = view.getBoundingClientRect();
    root.classList.add('iris'); document.body.prepend(ghost);
    const at = `${x - b.left}px ${y - b.top}px`;
    anims.push(view.animate([{ clipPath: `circle(${r}px at ${at})` }, { clipPath: `circle(${far}px at ${at})` }], { duration: MS, easing: OUT }));
    tint = document.createElement('div'); tint.className = 'iris-t'; tint.dataset.w = w; document.body.append(tint);
    anims.push(tint.animate([{ clipPath: `circle(${r}px at ${x}px ${y}px)`, opacity: r ? 0 : 1 }, { opacity: .9, offset: .3 }, { clipPath: `circle(${far}px at ${x}px ${y}px)`, opacity: 0 }], { duration: MS, easing: OUT, fill: 'forwards' }));
    anims.push(ghost.animate([{ transform: 'none' }, { transform: 'scale(1.06)' }], { duration: MS, easing: OUT }));
  } else {
    const goal = document.querySelector(`[data-grow="${p.key}"] .port`)?.getBoundingClientRect(), hit = goal && goal.bottom > 0 && goal.top < H, x = hit ? goal.left + goal.width / 2 : W / 2, y = hit ? goal.top + goal.height / 2 : H * .4, r = hit ? goal.width / 2 - 8 : 0, far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 8;
    ghost.classList.add('top'); document.body.append(ghost);
    anims.push(ghost.animate([{ clipPath: `circle(${far}px at ${x}px ${y}px)`, opacity: 1 }, { opacity: 1, offset: .8 }, { clipPath: `circle(${r}px at ${x}px ${y}px)`, opacity: 0 }], { duration: MS, easing: OUT, fill: 'forwards' }));
  }
  void anims[0].finished.then(end, () => { });
}
/** Was auf beiden Seiten vorkommt, gleitet an seinen neuen Platz, statt zu verschwinden */
function wandern(view: HTMLElement) {
  if (!flug.size) return; let erst = true;
  view.querySelectorAll<HTMLElement>('[data-fly]').forEach(e => {
    const a = flug.get(e.dataset.fly!); if (!a) return; if (erst) { view.style.animation = 'none'; erst = false; }
    const b = e.getBoundingClientRect(); if (!sichtbar(b)) return;
    e.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 460, easing: OUT });
  });
}
export function startIris() { from = path(); addEventListener('click', click, true); addEventListener('hashchange', change); }
