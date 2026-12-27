import { useLayoutEffect, useRef } from 'preact/hooks';
import type { RefObject } from 'preact';
import { reduced } from '../state/settings';

/** Hier darf nichts die Zeit stehlen: Prüfung, Tempolauf, Bosskampf */
const ERNST = '.strip-w,.clock,.fight,.bossrun,.finrun';
const FORMEN = 'path,line,rect,circle,ellipse,polyline,polygon,text,image,use';
interface Strich { e: SVGGeometryElement; a: Animation; len: number }
/** Zeichnet alles in einem SVG Strich für Strich nach: erst der Umriss, dann die Farbe, dann die Schrift.
 *  Was in „schon“ steht, bleibt liegen. Gibt eine Funktion zurück, die sofort alles fertig zeigt. */
export function zeichne(svg: SVGSVGElement, { ms = 1500, schon = new WeakSet<Element>(), stift = true, fertig }: { ms?: number; schon?: WeakSet<Element>; stift?: boolean; fertig?: () => void } = {}): () => void {
  const alle = [...svg.querySelectorAll<SVGElement>(FORMEN)].filter(e => !schon.has(e) && !e.closest('defs,clipPath,mask,symbol,marker,pattern') && !e.getAnimations?.().length); alle.forEach(e => schon.add(e));
  const teile = alle.map((e, i) => {
    const cs = getComputedStyle(e), tag = e.tagName.toLowerCase(), leer = cs.display === 'none' || cs.visibility === 'hidden'; let len = 0; if (!leer && !['text', 'image', 'use'].includes(tag)) try { len = (e as SVGGeometryElement).getTotalLength(); } catch { /* ohne Maß: einblenden */ }
    const linie = cs.stroke !== 'none' && cs.strokeDasharray === 'none' && parseFloat(cs.strokeWidth) > 0, flaeche = cs.fill !== 'none', k = e.classList; if (cs.vectorEffect === 'non-scaling-stroke') len *= Math.hypot(...(((m: DOMMatrix | null) => [m?.a ?? 1, m?.b ?? 0])((e as SVGGraphicsElement).getScreenCTM())) as [number, number]);
    const gitter = k.contains('gridl') || k.contains('tk') || tag === 'text' && k.contains('xl'), art = leer ? 'nichts' : gitter || !(len > 3) || (!linie && (cs.strokeDasharray !== 'none' || !flaeche)) ? 'blende' : linie ? 'strich' : 'umriss';
    return { e, i, cs, len, flaeche, art, gitter, rang: k.contains('axis') || k.contains('ax') ? 0 : gitter ? 1 : 2, w: art === 'nichts' ? 0 : gitter ? 0 : art === 'blende' ? .35 : 2 + Math.sqrt(Math.min(len, 900)) * (art === 'strich' ? 1 : .55) };
  }).filter(t => t.art !== 'nichts').sort((a, b) => a.rang - b.rang || a.i - b.i);
  if (!teile.length) { fertig?.(); return () => { }; }
  const summe = teile.reduce((s, t) => s + t.w, 0) || 1, an: Animation[] = [], striche: Strich[] = []; let vor = 0, weg = false, raf = 0;
  for (const t of teile) {
    const d = Math.max(160, Math.min(900, t.w / summe * ms * 1.7)), delay = t.gitter ? 60 : vor / summe * Math.max(200, ms - d * .55), da = +t.cs.opacity, fo = t.cs.fillOpacity, o = (l: Keyframe[], dauer: number, ease = 'linear') => { const a = t.e.animate(l, { duration: dauer, delay, easing: ease, fill: 'backwards' }); an.push(a); return a; }; vor += t.w;
    if (t.art === 'blende') { o([{ opacity: 0 }, { opacity: da }], t.gitter ? 320 : 260, 'ease-out'); continue; }
    const L = t.len, auf: Keyframe[] = [{ opacity: 0, offset: 0 }, { opacity: da, offset: .03 }, { opacity: da, offset: 1 }];
    if (t.art === 'strich') { const a = o([{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], d, 'cubic-bezier(.4,.1,.3,1)'); o(auf, d); if (t.flaeche) o([{ fillOpacity: 0, offset: 0 }, { fillOpacity: 0, offset: .5 }, { fillOpacity: fo, offset: 1 }], d + 220); striche.push({ e: t.e as SVGGeometryElement, a, len: L }); }
    else { const a = o([{ stroke: t.cs.fill, strokeWidth: '1.6px', strokeDasharray: `${L} ${L}`, strokeDashoffset: L, offset: 0 }, { stroke: t.cs.fill, strokeWidth: '1.6px', strokeDasharray: `${L} ${L}`, strokeDashoffset: 0, offset: .7 }, { stroke: t.cs.fill, strokeWidth: '0px', strokeDasharray: `${L} ${L}`, strokeDashoffset: 0, offset: 1 }], d, 'cubic-bezier(.4,.1,.3,1)'); o(auf, d); o([{ fillOpacity: 0, offset: 0 }, { fillOpacity: 0, offset: .4 }, { fillOpacity: fo, offset: 1 }], d + 160); striche.push({ e: t.e as SVGGeometryElement, a, len: L }); }
  }
  // Der Stift fährt die Linien mit ab
  const ort = svg.parentElement; let st: HTMLSpanElement | null = null, X = 0, Y = 0, da = false;
  const ende = () => { if (weg) return; weg = true; cancelAnimationFrame(raf); an.forEach(a => a.cancel()); if (st) { const s = st; s.classList.add('ab'); setTimeout(() => s.remove(), 260); } fertig?.(); };
  if (stift && ort && striche.some(s => s.len > 40)) {
    st = document.createElement('span'); st.className = 'stift'; st.setAttribute('aria-hidden', 'true'); st.innerHTML = '<svg viewBox="0 0 28 28" width="28" height="28"><path d="M2 26l2.200-7.600L19.600 3a3 3 0 0 1 4.200 0l1.200 1.200a3 3 0 0 1 0 4.200L9.600 23.800z" fill="var(--brand)"/><path d="M2 26l2.200-7.600 5.400 5.400z" fill="#ffe3c2"/><path d="M2 26l.9-3 2.100 2.100z" fill="#2b1b33"/><path d="M17.400 5.200l5.400 5.400" stroke="#fff" stroke-width="1.6" opacity=".75"/></svg>'; ort.classList.add('zeichnet'); ort.appendChild(st);
    const folge = () => { if (weg) return; raf = requestAnimationFrame(folge); let s: Strich | null = null, p = 0; for (const x of striche) { const v = x.a.effect?.getComputedTiming().progress; if (v !== null && v !== undefined && v > 0 && v < 1 && +(x.a.currentTime ?? 0) > +(x.a.effect!.getComputedTiming().delay ?? 0) && x.len > 24) { s = x; p = v; } } if (!s) return; const m = s.e.getScreenCTM(); if (!m) return; const q = s.e.getPointAtLength(s.len * p), r = ort.getBoundingClientRect(), x = q.x * m.a + q.y * m.c + m.e - r.left + ort.scrollLeft, y = q.x * m.b + q.y * m.d + m.f - r.top + ort.scrollTop; if (!da) { X = x; Y = y; da = true; st!.classList.add('da'); } X += (x - X) * .55; Y += (y - Y) * .55; st!.style.transform = `translate(${X.toFixed(1)}px,${(Y - 28).toFixed(1)}px)`; }; raf = requestAnimationFrame(folge);
  }
  Promise.all(an.map(a => a.finished)).then(ende, () => { });
  return ende;
}
/** Zeichnet das SVG im Element beim ersten Anblick. key wechselt: Nur was neu dazukommt, wird nachgezeichnet. */
export function useZeichnen<T extends HTMLElement>(key: unknown, an = true, ms?: number): RefObject<T> {
  const ref = useRef<T>(null) as RefObject<T>, schon = useRef(new WeakSet<Element>());
  useLayoutEffect(() => {
    const el = ref.current; if (!an || !el || reduced() || typeof IntersectionObserver === 'undefined' || !Element.prototype.animate || document.querySelector(ERNST)) return;
    const s = [...el.querySelectorAll('svg')].filter(x => !x.closest('button,.zoomb,.ylab,.tip,.stift'))[0]; if (!s) return; const erst = !s.dataset.zz; let weg = () => { }, raf = 0;
    const zeig = () => { s.style.opacity = ''; }, los = () => { io.disconnect(); clearTimeout(not); raf = requestAnimationFrame(() => { zeig(); s.dataset.zz = '1'; weg = zeichne(s, { ms: ms ?? (erst ? 1500 : 800), schon: schon.current }); }); };
    if (erst) s.style.opacity = '0'; const io = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) los(); }, { threshold: .2 }), not = setTimeout(zeig, 2500); io.observe(s);
    return () => { io.disconnect(); clearTimeout(not); cancelAnimationFrame(raf); weg(); zeig(); };
  }, [key, an]);
  return ref;
}
