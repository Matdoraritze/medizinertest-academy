import { useEffect, useRef, useState } from 'preact/hooks';
import { dayNum } from '../core/bilder';
import { diffDays } from '../lib/date';
import { play } from '../lib/sound';
import { feierStufe, reduced } from '../state/settings';
import { dayOf, patch, today, useStore } from '../state/store';

const REC = 'alge', PI = Math.PI;
/** Nach drei Tagen Pause ist das Glas zugewachsen. Liefert die Zahl der Tage oder 0. */
export const zugewachsen = (last: string, day: string, heute: number, rec: Record<string, number>) => { const n = last ? diffDays(last, day) : 0; return n >= 3 && !heute && rec[REC] !== dayNum(day) ? n : 0; };
/** Tage seit dem letzten Lernen, solange das Glas noch zu ist, und die Funktion zum Abhaken */
export function useAlgen(): [number, () => void] { const { p } = useStore(), day = today(); return [zugewachsen(p.streak.last, day, dayOf(day).n, p.rec), () => patch({ rec: { ...p.rec, [REC]: dayNum(day) } })]; }

const GRUEN = ['#27502f', '#316339', '#3f7741', '#54894a', '#1d4029', '#6b9a52'];
interface Flocke { x: number; y: number; vx: number; vy: number; r: number; w: number; dr: number; f: string; l: number }
/** Immer gleicher Zufall, damit der Bewuchs beim Drehen des Handys nicht springt */
const wuerfel = (s: number) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Bewuchs malen: ein Film, darauf Polster, darauf Fäden. dicht 0 bis 1 */
function bewuchs(g: CanvasRenderingContext2D, W: number, H: number, dicht: number) {
  const r = wuerfel(7), m = (a: number, b: number) => a + r() * (b - a); g.clearRect(0, 0, W, H); g.lineCap = 'round';
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#5f915000'); v.addColorStop(.07, '#5a8c4ea0'); v.addColorStop(.5, '#3f7443c8'); v.addColorStop(1, '#234a2ee8'); g.fillStyle = v; g.globalAlpha = .72 + .28 * dicht; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  const F = W * H / 1000, polster = Math.round(F * (.55 + .5 * dicht));
  for (let i = 0; i < polster; i++) { const x = m(-10, W + 10), y = H * (.05 + .97 * Math.pow(r(), .72)), rand = Math.min(1, Math.abs(x / W - .5) * 1.5 + y / H * .5), R = m(5, 15) * (.7 + rand) * (.8 + .4 * dicht), f = GRUEN[Math.floor(r() * GRUEN.length)]; g.globalAlpha = m(.28, .62); g.fillStyle = f; for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI + r(), q = R * m(.35, .75); g.beginPath(); g.arc(x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .5, q, 0, 7); g.fill(); } g.globalAlpha = .2; g.fillStyle = '#b7d98a'; g.beginPath(); g.arc(x - R * .3, y - R * .4, R * .32, 0, 7); g.fill(); }
  const faden = Math.round(F * (.5 + .7 * dicht)); for (let i = 0; i < faden; i++) { const x = m(0, W), y = m(H * .1, H * 1.02), L = m(16, 58) * (.7 + .6 * dicht), b = m(-16, 16); g.globalAlpha = m(.45, .85); g.strokeStyle = GRUEN[Math.floor(r() * 6)]; g.lineWidth = m(1, 3.2); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + b * .3, y - L * .35, x - b, y - L * .65, x + b * .8, y - L); g.stroke(); }
  g.globalAlpha = 1; for (let i = 0; i < F * .1; i++) { const x = m(0, W), y = m(H * .12, H), R = m(1.5, 4.5); g.strokeStyle = '#e4f5cf90'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); g.fillStyle = '#ffffffb0'; g.beginPath(); g.arc(x - R * .35, y - R * .35, R * .25, 0, 7); g.fill(); }
}
const SP = 14, ZE = 12, GENUG = .56;
/** Der Bewuchs auf dem Glas. Mit dem Finger wegwischen; lose Stücke trudeln davon. */
export function Algen({ tage, fertig }: { tage: number; fertig: () => void }) {
  const film = useRef<HTMLCanvasElement>(null), lose = useRef<HTMLCanvasElement>(null), ende = useRef<() => void>(() => {}), [an, setAn] = useState(false), [weg, setWeg] = useState(false), F = useRef(fertig); F.current = fertig;
  useEffect(() => {
    const c = film.current!, c2 = lose.current!, g = c.getContext('2d')!, g2 = c2.getContext('2d')!, still = reduced(), dicht = Math.min(1, (tage - 3) / 9), fl: Flocke[] = [], max = feierStufe() < 2 ? 40 : 110; const dick = () => Math.max(1, W / 400); let W = 0, H = 0, d = 1, raf = 0, vor = 0, aus = false, zeiger = -1, x0 = 0, y0 = 0, weit = 0, uhr = 0; const frei = new Set<number>(), spur: [number, number, number, number][] = [];
    const strich = (a: number, b: number, x: number, y: number) => { g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; for (const [w, s] of [[78, .22], [62, .4], [46, 1]] as const) { g.globalAlpha = s; g.lineWidth = w * dick(); g.beginPath(); g.moveTo(a * W, b * H); g.lineTo(x * W + .01, y * H); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    const mess = () => { const w = c.clientWidth, h = c.clientHeight; if (!w || w === W && h === H) return; W = w; H = h; d = Math.min(2, devicePixelRatio || 1); for (const q of [c, c2]) { q.width = Math.round(W * d); q.height = Math.round(H * d); q.getContext('2d')!.setTransform(d, 0, 0, d, 0, 0); } bewuchs(g, W, H, dicht); for (const s of spur) strich(...s); };
    const lauf = (now: number) => { raf = 0; const dt = Math.min(.04, vor ? (now - vor) / 1000 : .016); vor = now; g2.clearRect(0, 0, W, H); for (const f of fl) { f.l -= dt; f.vx *= Math.exp(-dt * 1.7); f.vy += (52 + f.r * 5 - f.vy) * dt * 1.6; f.x += (f.vx + Math.sin(f.l * 5 + f.r) * 16) * dt; f.y += f.vy * dt; f.w += f.dr * dt; g2.save(); g2.translate(f.x, f.y); g2.rotate(f.w); g2.scale(1, .55 + .4 * Math.sin(f.l * 6 + f.r)); g2.globalAlpha = Math.max(0, Math.min(1, f.l * 1.6)); g2.fillStyle = f.f; g2.beginPath(); g2.moveTo(-f.r, 0); g2.quadraticCurveTo(-f.r * .3, -f.r * .9, f.r, -f.r * .2); g2.quadraticCurveTo(f.r * .5, f.r * .8, -f.r, 0); g2.fill(); g2.restore(); } for (let i = fl.length; i--;) if (fl[i].l <= 0 || fl[i].y > H + 20) fl.splice(i, 1); if (fl.length) raf = requestAnimationFrame(lauf); else vor = 0; };
    const loes = (x: number, y: number, n: number, vx: number, vy: number) => { if (still) return; for (let i = 0; i < n && fl.length < max; i++) fl.push({ x: x + (Math.random() - .5) * 44, y: y + (Math.random() - .5) * 40, vx: vx * (.3 + Math.random() * .6) + (Math.random() - .5) * 60, vy: vy * .4 - 20 * Math.random(), r: 3 + Math.random() * 8, w: Math.random() * 6, dr: (Math.random() - .5) * 9, f: GRUEN[Math.floor(Math.random() * 6)], l: 1 + Math.random() * .9 }); if (!raf && fl.length) raf = requestAnimationFrame(lauf); };
    ende.current = () => { if (aus) return; aus = true; setWeg(true); play('weit'); for (let i = 0; i < 9; i++) loes(W * (.08 + .84 * Math.random()), H * (.15 + .75 * Math.random()), 6, 0, 0); uhr = window.setTimeout(() => F.current(), still ? 60 : 1150); };
    const ort = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const wisch = (x: number, y: number) => { const s: [number, number, number, number] = [x0, y0, x, y]; spur.push(s); strich(...s); const L = Math.hypot((x - x0) * W, (y - y0) * H), n = Math.max(1, Math.ceil(L / 12)); for (let i = 0; i <= n; i++) { const px = x0 + (x - x0) * i / n, py = y0 + (y - y0) * i / n, rx = 27 * dick() / W * SP, ry = 27 * dick() / H * ZE; for (let a = Math.floor(px * SP - rx); a <= px * SP + rx; a++) for (let b = Math.floor(py * ZE - ry); b <= py * ZE + ry; b++) if (a >= 0 && b >= 0 && a < SP && b < ZE) frei.add(b * SP + a); }
      weit += L; if (weit > 26) { loes(x * W, y * H, Math.min(5, Math.round(weit / 16)), (x - x0) * W * 9, (y - y0) * H * 9); weit = 0; } x0 = x; y0 = y; if (frei.size >= SP * ZE * GENUG) ende.current(); };
    const runter = (e: PointerEvent) => { if (aus) return; zeiger = e.pointerId; c.setPointerCapture?.(e.pointerId); [x0, y0] = ort(e); setAn(true); play('wisch'); wisch(x0, y0); }, zieh = (e: PointerEvent) => { if (e.pointerId !== zeiger || aus) return; const l = e.getCoalescedEvents?.() ?? []; for (const q of l.length ? l : [e]) wisch(...ort(q)); }, hoch = (e: PointerEvent) => { if (e.pointerId === zeiger) zeiger = -1; };
    mess(); const ro = new ResizeObserver(mess); ro.observe(c); c.addEventListener('pointerdown', runter); c.addEventListener('pointermove', zieh); c.addEventListener('pointerup', hoch); c.addEventListener('pointercancel', hoch);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); clearTimeout(uhr); c.removeEventListener('pointerdown', runter); c.removeEventListener('pointermove', zieh); c.removeEventListener('pointerup', hoch); c.removeEventListener('pointercancel', hoch); };
  }, []);
  return <div class={`alg ${an ? 'an' : ''} ${weg ? 'weg' : ''}`}><canvas class="alg-f" ref={film} aria-hidden="true" /><canvas class="alg-l" ref={lose} aria-hidden="true" /><p>{tage} Tage Ruhe, und schon ist das Glas zugewachsen. <b>Wisch es frei.</b></p><button type="button" onClick={() => ende.current()}>Überspringen</button><i /></div>;
}
