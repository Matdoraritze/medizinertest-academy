import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { createView, times, turnX, turnY, type Body, type View } from '../lib/gl3d';
import { join, lathe, tube, type V3 } from '../lib/mesh';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { kann3d } from './buehne';

/* Pokale aus dem Drehkörper: Bronze, Silber, Gold. Ungewonnene bleiben Stein. */
const FARBE = ['#8b999f', '#d08a55', '#c4d0e2', '#f0b530'];
let form: Body['geo'] | null = null;
function geo() {
  if (form) return form;
  const kelch = lathe([[0, -1.04], [.62, -1.04], [.62, -.9], [.52, -.84], [.44, -.83], [.2, -.72], [.11, -.56], [.11, -.34], [.2, -.3], [.2, -.24], [.46, -.12], [.64, .12], [.71, .42], [.73, .74], [.8, .88], [.8, .98], [.68, .98], [.63, .7], [.55, .3], [.35, .02], [0, -.08]]);
  const henkel = (s: number) => tube(Array.from({ length: 18 }, (_, i): V3 => { const t = i / 17, u = 1 - t, b = (a: number, c: number, d: number, e: number) => u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * d + t * t * t * e; return [s * b(.7, 1.3, 1.16, .52), b(.7, .88, .06, -.02), 0]; }), .075, 10);
  return (form = join([kelch, henkel(1), henkel(-1)]));
}
const koerper = (stufe: number): Body[] => [{ part: 'pokal', geo: geo(), color: FARBE[stufe], cap: FARBE[stufe] }];
const blick = (dreh: number, neigung: number) => ({ rot: times(turnX(neigung), turnY(dreh)), zoom: 1, sel: null, bg: [1, 1, 1] as V3, cut: { n: [0, 0, 1] as V3, d: 1e4 } });

const bilder = new Map<number, string>(); let klein: View | null = null, fl: HTMLCanvasElement | null = null;
/** Standbild für das Regal: stufe 0 ist grau */
export function pokalBild(stufe: number): string {
  if (!kann3d()) return ''; const old = bilder.get(stufe); if (old) return old;
  if (!klein) { fl = document.createElement('canvas'); klein = createView(fl); if (!klein) return ''; klein.resize(160, 160, 1); }
  klein.load(koerper(stufe), 1.3); klein.draw(blick(.42, .3)); const url = fl!.toDataURL('image/png'); bilder.set(stufe, url); return url;
}

/** Großer Pokal: mit dem Finger oder den Pfeiltasten drehen, antippen lässt ihn kreiseln */
export function Pokal3D({ stufe, label }: { stufe: number; label: string }) {
  const cv = useRef<HTMLCanvasElement>(null), s = useRef({ v: null as View | null, a: .42, n: .3, raf: 0 }), [ok, setOk] = useState(true);
  const draw = () => s.current.v?.draw(blick(s.current.a, s.current.n));
  const stop = () => { cancelAnimationFrame(s.current.raf); s.current.raf = 0; };
  const kreisel = (um: number, ms: number) => { stop(); const c = s.current, von = c.a, t0 = performance.now(); if (reduced()) { c.a = von + um; draw(); return; } const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); c.a = von + um * (1 - (1 - k) ** 3); draw(); c.raf = k < 1 ? requestAnimationFrame(step) : 0; }; c.raf = requestAnimationFrame(step); };
  useLayoutEffect(() => {
    const el = cv.current!, c = s.current; c.v = createView(el); if (!c.v) { setOk(false); return; }
    c.v.resize(220, 220, Math.min(2.5, devicePixelRatio || 1)); c.v.load(koerper(stufe), 1.3); draw(); if (!reduced()) { c.a = .42 - 5.2; kreisel(5.2, 1100); }
    return () => { stop(); c.v?.free(); c.v = null; };
  }, []);
  useEffect(() => {
    const el = cv.current!, c = s.current; let p: [number, number] | null = null, weg = 0;
    const down = (e: PointerEvent) => { stop(); el.setPointerCapture(e.pointerId); p = [e.clientX, e.clientY]; weg = 0; };
    const move = (e: PointerEvent) => { if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = [e.clientX, e.clientY]; weg += Math.abs(dx) + Math.abs(dy); c.a += dx * .02; c.n = Math.max(-.5, Math.min(.9, c.n + dy * .008)); draw(); };
    const up = () => { if (p && weg <= 6) { play('figure'); kreisel(Math.PI * 2, 900); } p = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);
  const key = (e: KeyboardEvent) => { const d = e.key === 'ArrowLeft' ? -.3 : e.key === 'ArrowRight' ? .3 : 0; if (d) { e.preventDefault(); stop(); s.current.a += d; draw(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kreisel(Math.PI * 2, 900); } };
  if (!ok) return null;
  return <canvas class="pokal3d" ref={cv} width={220} height={220} tabIndex={0} role="application" aria-roledescription="3D-Pokal" aria-label={`${label}. Mit den Pfeiltasten drehen, mit der Eingabetaste kreiseln lassen.`} onKeyDown={key} />;
}
