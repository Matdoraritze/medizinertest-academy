import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { clean, createView, rgb, times, turnX, turnY, turnZ, type Look, type View } from '../lib/gl3d';
import { form, mitte, type Form } from '../core/modell-form';
import type { Modell, ModellId } from '../core/modelle';
import { easeInOut } from '../lib/ease';
import { reduced } from '../state/settings';
import { inline } from './rich';

/** Kann dieses Gerät 3D zeichnen? Einmal prüfen, dann merken */
let kann: boolean | null = null;
export const kann3d = () => { if (kann === null) { try { const g = document.createElement('canvas').getContext('webgl'); kann = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { kann = false; } } return kann; };

type M3 = Float32Array<ArrayBuffer>;
const ansicht = (f: Form) => times(turnX(f.look[0]), turnY(f.look[1]));
/** Drehung in Richtung der Schnittfläche: Ihre Normale zeigt danach fast zur betrachtenden Person */
const zurFlaeche = (f: Form) => { const n = f.plane!.n, y = -Math.atan2(n[0], n[2]) - .1, x = Math.atan2(n[1], Math.hypot(n[0], n[2])) - .06; return times(turnX(x), turnY(y)); };
const misch = (a: M3, b: M3, t: number) => clean(a.map((v, i) => v + (b[i] - v) * t) as M3);

/** Kleines Standbild für die Übersicht, einmal gezeichnet und gemerkt */
const bilder = new Map<string, string>(); let klein: { v: View; el: HTMLCanvasElement } | null = null;
export function vorschau(id: ModellId): string {
  if (!kann3d()) return ''; const old = bilder.get(id); if (old) return old;
  if (!klein) { const el = document.createElement('canvas'), v = createView(el); if (!v) return ''; v.resize(400, 300, 1); klein = { v, el }; }
  const f = form(id, { formen: 'h2o', spiegel: 'l', glucose: 'b', dna: 'd', zelle: 'z', herz: 'h', auge: 'a', ohr: 'o', niere: 'n', lunge: 'l' }[id]), pl = f.plane, auf = id === 'zelle' || id === 'niere'; klein.v.load(f.bodies, f.size * (id === 'dna' ? .8 : .98));
  klein.v.draw({ rot: auf ? zurFlaeche(f) : id === 'dna' ? times(turnZ(.9), ansicht(f)) : ansicht(f), zoom: 1, sel: null, bg: [1, 1, 1], cut: pl ? { n: pl.n, d: auf ? pl.auf : pl.zu, auf } : { n: [0, 0, 1], d: 1e4 } }); const url = klein.el.toDataURL('image/png'); bilder.set(id, url); return url;
}

interface P { m: Modell; tab: string; raum?: boolean; cut?: number; /** 0 zusammen, 1 auseinander */ aus?: number; sel?: string | null; onPick?: (part: string | null) => void; label: string; h?: number; unten?: preact.ComponentChildren }
/** Drehbare Bühne: Finger oder Maus, Pfeiltasten, zwei Finger zum Vergrößern */
export function Buehne({ m, tab, raum, cut, aus = 0, sel = null, onPick, label, unten }: P) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), lab = useRef<HTMLDivElement>(null), [neu, setNeu] = useState(0), [moved, setMoved] = useState(false), [fertig, setFertig] = useState(false);
  const s = useRef({ v: null as View | null, f: null as Form | null, rot: new Float32Array(9), home: new Float32Array(9), zoom: 1, cut: cut ?? 1, aus, raf: 0, frei: false, x: 0 }), P = useRef({ sel, onPick, cut, aus }); P.current = { sel, onPick, cut, aus };
  const look = (): Look => { const c = s.current, pl = c.f!.plane; return { rot: c.rot, zoom: c.zoom, sel: P.current.sel, bg: rgb(getComputedStyle(box.current!).getPropertyValue('--stage').trim() || '#d9eeee'), cut: pl ? { n: pl.n, d: pl.zu + (pl.auf - pl.zu) * c.cut, auf: c.cut > .5 } : { n: [0, 0, 1], d: 1e4 }, aus: c.aus, t: reduced() ? 0 : performance.now() / 1000 }; };
  const draw = () => { const c = s.current; if (!c.v || !c.f) return; const l = look(); c.v.draw(l); lab.current?.childNodes.forEach((n, i) => { const k = c.f!.marks[i]; if (!k) return; const [x, y, z] = c.v!.at(l, k.at), e = n as HTMLElement; e.style.left = `${x * 100}%`; e.style.top = `${y * 100}%`; e.style.opacity = z < -.35 ? '.35' : '1'; }); };
  const stop = () => { cancelAnimationFrame(s.current.raf); s.current.raf = 0; };
  const nah = (k: number, w = P.current.aus) => { const f = s.current.f, a = (k > .5 ? f?.plane?.nah : 0) || 1; return a + (1 / (f?.weit?.fern ?? 1) - a) * w; };
  /** Bewegt Blick und Schnitt weich zum Ziel */
  const fahre = (rot: M3, cutTo: number, ms = 520) => { stop(); const c = s.current, a = c.rot, ca = c.cut, wa = c.aus, wb = P.current.aus, za = c.zoom, zb = nah(cutTo), t0 = performance.now(); if (reduced() || document.hidden) { c.rot = rot; c.cut = cutTo; c.zoom = zb; c.aus = wb; draw(); return; } const step = (t: number) => { const k = Math.min(1, (t - t0) / ms), e = easeInOut(k); c.rot = misch(a, rot, e); c.cut = ca + (cutTo - ca) * e; c.zoom = za + (zb - za) * e; c.aus = wa + (wb - wa) * k; draw(); c.raf = k < 1 ? requestAnimationFrame(step) : 0; }; c.raf = requestAnimationFrame(step); };
  const dreh = (dx: number, dy: number) => { const c = s.current; c.rot = clean(times(times(turnX(dy), turnY(dx)), c.rot)); draw(); };
  const ziel = () => { const c = s.current, f = c.f!; if (f.weit && P.current.aus > .5) return times(turnX(f.weit.look[0]), turnY(f.weit.look[1])); return f.plane && (P.current.cut ?? 0) > .5 ? zurFlaeche(f) : ansicht(f); };

  useLayoutEffect(() => { // Zeichenfläche anlegen, bei verlorenem Kontext neu aufbauen
    const c = s.current, el = cv.current; if (!el) return; c.v = createView(el); if (!c.v) return;
    const lost = (e: Event) => { e.preventDefault(); stop(); }, back = () => setNeu(n => n + 1); el.addEventListener('webglcontextlost', lost); el.addEventListener('webglcontextrestored', back);
    const fit = () => { const r = box.current!.getBoundingClientRect(); if (r.width < 2) return; c.v?.resize(r.width, r.height, Math.min(2.5, devicePixelRatio || 1)); draw(); }, ro = new ResizeObserver(fit); ro.observe(box.current!); fit();
    const mo = new MutationObserver(draw); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => { stop(); ro.disconnect(); mo.disconnect(); el.removeEventListener('webglcontextlost', lost); el.removeEventListener('webglcontextrestored', back); c.v?.free(); c.v = null; };
  }, [neu]);
  useEffect(() => { // Form laden: erst ein Bild mit Hinweis zeigen, dann rechnen
    const c = s.current; if (!c.v) return; const erst = !c.f || c.f.size === 0; let raf = 0;
    const los = () => { const f = form(m.id, tab, raum); c.f = f; c.v?.load(f.bodies, f.size * (m.paar ? .86 : 1.06)); c.cut = P.current.cut ?? 1; if (erst || !c.frei) { c.rot = ziel(); c.zoom = nah(c.cut); } setFertig(true); if (erst && !reduced()) { const z = c.rot; c.rot = times(turnY(-.75), z); fahre(z, c.cut, 900); } else draw(); };
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(los); }); return () => cancelAnimationFrame(raf);
  }, [m.id, tab, raum, neu]);
  useLayoutEffect(() => { if (!s.current.raf) draw(); }); // Beschriftung nach jedem Aufbau an ihren Platz
  useEffect(() => { // Schnitt verändert
    const c = s.current; if (!c.f?.plane || cut === undefined) return; const kippt = (c.cut > .5) !== (cut > .5); if (Math.abs(cut - c.cut) > .3 || (kippt && !c.frei)) fahre(c.frei ? c.rot : ziel(), cut); else { c.cut = cut; draw(); }
  }, [cut]);
  useEffect(() => { // Auseinanderziehen: ein Tipp fährt weich hin, der Regler folgt dem Finger
    const c = s.current; if (!c.f?.weit) return; const kippt = (c.aus > .5) !== (aus > .5), weit = Math.abs(aus - c.aus) > .3; if (weit) { fahre(c.frei ? c.rot : ziel(), c.cut, 1900); return; } if (kippt && !c.frei) { fahre(ziel(), c.cut, 700); return; } c.aus = aus; if (!c.frei) c.zoom = nah(c.cut); draw();
  }, [aus]);
  useEffect(() => { // Solange die Teile getrennt sind, schweben sie leise
    if (aus <= .02 || reduced()) return; let id = 0; const los = () => { id = requestAnimationFrame(los); if (!s.current.raf && !document.hidden) draw(); }; id = requestAnimationFrame(los); return () => cancelAnimationFrame(id);
  }, [aus > .02]);
  useEffect(() => { // Gewähltes Teil nach vorn holen, falls es hinten liegt
    const c = s.current; if (!c.f) return; if (!sel || (c.f.plane && (cut ?? 0) > .5) || c.f.marks.length || aus > .3) { draw(); return; }
    const p = mitte(c.f, sel), r = c.rot, x = r[0] * p[0] + r[3] * p[1] + r[6] * p[2], z = r[2] * p[0] + r[5] * p[1] + r[8] * p[2], d = Math.hypot(x, z); if (d < c.f.size * .12 || z > .25 * d) { draw(); return; }
    const w = -Math.atan2(x, z); fahre(clean(times(turnY(w - Math.sign(w) * .5), r)), c.cut);
  }, [sel]);

  useEffect(() => {
    const el = box.current, c = s.current; if (!el || !c.v) return; const pts = new Map<number, [number, number]>(); let weg = 0, vx = 0, vy = 0, t = 0, abst = 0;
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('button')) return; stop(); el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) weg = 0; vx = vy = 0; t = e.timeStamp; abst = 0; };
    const move = (e: PointerEvent) => {
      const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); weg += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (abst) { c.zoom = Math.max(.8, Math.min(3, c.zoom * d / abst)); draw(); } abst = d; weg = 99; return; }
      const k = 3.4 / Math.min(el.clientWidth, el.clientHeight) / Math.sqrt(c.zoom), dt = Math.max(1, e.timeStamp - t); t = e.timeStamp; vx = dx * k / dt; vy = dy * k / dt; if (weg > 6) { c.frei = true; setMoved(true); } dreh(dx * k, dy * k);
    };
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return; abst = 0; if (pts.size || e.type === 'pointercancel') return;
      if (weg <= 6) { const r = el.getBoundingClientRect(), k = c.v && c.f ? c.v.pick(look(), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) : null; P.current.onPick?.(k || null); return; }
      if (reduced() || e.timeStamp - t > 80) return; let last = performance.now(); const roll = (n: number) => { const dt = Math.min(40, n - last); last = n; dreh(vx * dt, vy * dt); const f = Math.exp(-dt / 260); vx *= f; vy *= f; c.raf = Math.hypot(vx, vy) > .00004 ? requestAnimationFrame(roll) : 0; }; c.raf = requestAnimationFrame(roll);
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [neu]);
  const key = (e: KeyboardEvent) => { const k = ({ ArrowLeft: [-.18, 0], ArrowRight: [.18, 0], ArrowUp: [0, -.18], ArrowDown: [0, .18] } as Record<string, [number, number]>)[e.key], c = s.current; if (k) { e.preventDefault(); stop(); c.frei = true; setMoved(true); dreh(...k); } else if ('+-'.includes(e.key)) { stop(); c.zoom = Math.max(.8, Math.min(3, c.zoom * (e.key === '+' ? 1.15 : 1 / 1.15))); setMoved(true); draw(); } else if (e.key === 'Home') { e.preventDefault(); heim(); } };
  const heim = () => { s.current.frei = false; setMoved(false); fahre(ziel(), P.current.cut ?? 1); };
  const f = fertig ? form(m.id, tab, raum) : null;
  return <div class="bue" ref={box} data-ready={fertig ? '1' : undefined}><canvas ref={cv} tabIndex={0} role="application" aria-roledescription="3D-Modell" aria-label={`${label}. Mit den Pfeiltasten drehen, mit Plus und Minus vergrößern.`} onKeyDown={key} />
    <div class="bue-l" ref={lab} aria-hidden="true">{f?.marks.map(k => <span key={k.t + k.at.join()}>{k.t}</span>)}</div>{!fertig && <p class="bue-w">Das Modell wird geformt</p>}
    {moved && <button type="button" class="bue-r" onClick={heim}>Zurückdrehen</button>}{unten && <p class="bue-u">{typeof unten === 'string' ? inline(unten) : unten}</p>}</div>;
}
