import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { BREIT, HALB, wasIst, type Lage, type Ort } from '../core/roentgen';
import { reduced } from '../state/settings';

const URLS = import.meta.glob('../roentgen/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const DATEI: Record<Lage | 'haut', string> = { haut: 'haut', knochen: 'knochen', organe: 'organe', tief: 'dahinter', gefaesse: 'gefaesse' };
const bilder = new Map<string, HTMLImageElement>(); let dunkel: HTMLCanvasElement | null = null;
const hol = (k: Lage | 'haut', fertig: () => void) => { let b = bilder.get(k); if (!b) { b = new Image(); b.decoding = 'async'; b.src = URLS[`../roentgen/${DATEI[k]}.webp`]; bilder.set(k, b); } if (!b.complete) b.addEventListener('load', fertig, { once: true }); return b; };
/** Umriss des Körpers in einer dunklen Farbe, der Schatten im Röntgenbild */
function schatten(h: HTMLImageElement) { if (dunkel) return dunkel; const c = document.createElement('canvas'); c.width = h.naturalWidth >> 1; c.height = h.naturalHeight >> 1; const g = c.getContext('2d')!; g.drawImage(h, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#1d5468d8'; g.fillRect(0, 0, c.width, c.height); return (dunkel = c); }

const ZOOM = 1.7, RUHE: [number, number] = [.1, 1.62], klemm = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), sanft = (t: number) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Rundgang vor der ersten Berührung */
const WEG: [number, number][] = [[0, 3.45], [.05, 2.5], [.12, 1.75], [-.3, 1.2], [.1, .45], ...[RUHE]];
interface P {
  lage: Lage; /** 0 nur die Lupe, 1 alles durchleuchtet */ ganz?: number; /** Lupe fliegt hierhin; n zählt hoch, damit auch derselbe Ort noch einmal zählt */ ziel?: { x: number; y: number; n: number } | null;
  /** Bei jeder Änderung: worüber die Lupe steht. hand: jemand hat sie selbst bewegt */ onOrt: (o: Ort | null, x: number, y: number, hand: boolean) => void; /** Namensschild an der Lupe */ schild?: string | null; ton?: 'gut' | 'falsch' | null; vorfuehren?: boolean;
}
/** Der Körper mit der Lupe. Zeichnet nur, wenn sich etwas ändert. */
export function Leuchte({ lage, ganz = 0, ziel, onOrt, schild, ton, vorfuehren }: P) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), S = useRef({ x: RUHE[0], y: vorfuehren && !reduced() ? 3.45 : RUHE[1], W: 0, H: 0, s: 1, R: 70, ganz, lage, blende: 1, alt: lage, frei: false, raf: 0, flug: null as null | { a: [number, number]; b: [number, number]; t0: number; ms: number }, weg: vorfuehren && !reduced() ? 0 : -1, t: 0 }), cb = useRef(onOrt); cb.current = onOrt;
  const [pos, setPos] = useState<[number, number, number]>([0, 0, 0]), [geladen, setG] = useState(false);
  const mal = () => {
    const c = cv.current, g = c?.getContext('2d'), q = S.current; if (!c || !g || !q.W) return; const d = c.width / q.W, haut = bilder.get('haut'), { W, H, s, R } = q, X = W / 2 + q.x * s, Y = H / 2 - q.y * s;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; if (!haut?.complete || !haut.naturalWidth) return; const w = BREIT * 2 * s, h = HALB * 2 * s, x0 = W / 2 - w / 2, y0 = H / 2 - h / 2;
    const schicht = (k: Lage, a: number) => { const b = bilder.get(k); if (b?.complete && b.naturalWidth && a > .01) { g.globalAlpha = a; g.drawImage(b, x0, y0, w, h); g.globalAlpha = 1; } }, innen = (a = 1) => { if (q.lage !== 'knochen') schicht('knochen', .16 * a); schicht(q.lage, a * q.blende); if (q.blende < 1 && q.alt !== q.lage) schicht(q.alt, a * (1 - q.blende)); };
    g.drawImage(haut, x0, y0, w, h);
    if (q.ganz > .001) { const y = H * q.ganz; g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.fillStyle = '#04141c'; g.globalAlpha = .82; g.fillRect(0, 0, W, y); g.globalAlpha = 1; g.drawImage(schatten(haut), x0, y0, w, h); innen(); g.restore(); if (q.ganz < .999) { const l = g.createLinearGradient(0, y - 26, 0, y); l.addColorStop(0, '#8fe9ff00'); l.addColorStop(1, '#c9f6ffcc'); g.fillStyle = l; g.fillRect(0, y - 26, W, 26); } }
    // Schein um die Lupe, wie eine Lampe unter Wasser
    const l = g.createRadialGradient(X, Y, R * .9, X, Y, R * 1.55); l.addColorStop(0, '#bff4ff66'); l.addColorStop(1, '#bff4ff00'); g.fillStyle = l; g.beginPath(); g.arc(X, Y, R * 1.55, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(X, Y, R, 0, 7); g.clip(); g.fillStyle = '#04141c'; g.fillRect(X - R, Y - R, R * 2, R * 2); g.translate(X, Y); g.scale(ZOOM, ZOOM); g.translate(-X, -Y); g.drawImage(schatten(haut), x0, y0, w, h); innen(); g.restore();
    const v = g.createRadialGradient(X, Y, R * .72, X, Y, R); v.addColorStop(0, '#02101700'); v.addColorStop(1, '#021017aa'); g.fillStyle = v; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill();
    g.lineWidth = 3; g.strokeStyle = '#f2fdff'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#04141c'; g.globalAlpha = .5; g.beginPath(); g.arc(X, Y, 6, 0, 7); g.stroke(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.beginPath(); g.arc(X, Y, 4.5, 0, 7); g.stroke();
  };
  const melde = (hand: boolean) => { const q = S.current; setPos([q.W / 2 + q.x * q.s, q.H / 2 - q.y * q.s, q.R]); cb.current(wasIst(q.lage, q.x, q.y), q.x, q.y, hand); };
  const lauf = () => { const q = S.current; if (q.raf) return; const f = (t: number) => { q.raf = 0; let an = false; if (q.flug) { const k = klemm((t - q.flug.t0) / q.flug.ms, 0, 1), e = sanft(k); q.x = q.flug.a[0] + (q.flug.b[0] - q.flug.a[0]) * e; q.y = q.flug.a[1] + (q.flug.b[1] - q.flug.a[1]) * e; if (k < 1) an = true; else { q.flug = null; if (q.weg >= 0) { q.weg++; if (q.weg < WEG.length) { flieg(WEG[q.weg], 1500); an = true; } else q.weg = -1; } } melde(false); }
      if (q.blende < 1) { q.blende = Math.min(1, q.blende + .07); an = true; } mal(); if (an) q.raf = requestAnimationFrame(f); }; q.raf = requestAnimationFrame(f); };
  const flieg = (b: [number, number], ms = 650) => { const q = S.current; if (reduced()) { q.x = b[0]; q.y = b[1]; q.flug = null; melde(false); } else q.flug = { a: [q.x, q.y], b, t0: performance.now(), ms }; lauf(); };
  useLayoutEffect(() => { const el = box.current!, mess = () => { const r = el.getBoundingClientRect(), q = S.current, d = Math.min(2.5, devicePixelRatio || 1), c = cv.current!; if (!r.width) return; q.W = r.width; q.H = r.height; q.s = Math.min(r.width / (BREIT * 2), r.height / (HALB * 2 + .1)); q.R = klemm(Math.min(q.W, q.H) * .21, 58, 104); c.width = Math.round(q.W * d); c.height = Math.round(q.H * d); mal(); setPos([q.W / 2 + q.x * q.s, q.H / 2 - q.y * q.s, q.R]); }; mess(); const o = new ResizeObserver(mess); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { let n = 0; const da = () => { if (++n >= 2) setG(true); mal(); }; for (const k of ['haut', lage] as const) { const b = hol(k, da); if (b.complete) da(); } const h = setTimeout(() => (['knochen', 'organe', 'tief', 'gefaesse'] as const).forEach(k => hol(k, mal)), 300); melde(false); if (S.current.weg >= 0) flieg(WEG[0], 60); return () => { clearTimeout(h); cancelAnimationFrame(S.current.raf); S.current.raf = 0; }; }, []);
  useEffect(() => { const q = S.current; if (q.lage === lage) return; q.alt = q.lage; q.lage = lage; q.blende = reduced() ? 1 : 0; hol(lage, mal); melde(false); lauf(); }, [lage]);
  useEffect(() => { S.current.ganz = ganz; mal(); }, [ganz]);
  useEffect(() => { if (ziel) { S.current.weg = -1; flieg([ziel.x, ziel.y]); } }, [ziel?.n]);
  useEffect(() => {
    const el = box.current!; let id = -1;
    const wo = (e: PointerEvent) => { const r = el.getBoundingClientRect(), q = S.current, auf = e.pointerType === 'mouse' ? 0 : q.R * .82; q.x = klemm((e.clientX - r.left - q.W / 2) / q.s, -BREIT, BREIT); q.y = klemm((q.H / 2 - (e.clientY - r.top - auf)) / q.s, -HALB + .15, HALB - .1); melde(true); lauf(); };
    const los = (e: PointerEvent) => { if (id >= 0 || e.button) return; e.preventDefault(); el.focus({ preventScroll: true }); id = e.pointerId; el.setPointerCapture(id); S.current.weg = -1; S.current.flug = null; wo(e); };
    const geht = (e: PointerEvent) => { if (e.pointerId === id || (id < 0 && e.pointerType === 'mouse' && S.current.frei)) wo(e); }, ende = (e: PointerEvent) => { if (e.pointerId === id) id = -1; };
    const taste = (e: KeyboardEvent) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key]; if (!d) return; e.preventDefault(); const q = S.current, k = e.shiftKey ? .3 : .1; q.weg = -1; q.flug = null; q.x = klemm(q.x + d[0] * k, -BREIT, BREIT); q.y = klemm(q.y + d[1] * k, -HALB + .15, HALB - .1); melde(true); lauf(); };
    el.addEventListener('pointerdown', los); el.addEventListener('pointermove', geht); el.addEventListener('pointerup', ende); el.addEventListener('pointercancel', ende); el.addEventListener('keydown', taste);
    return () => { el.removeEventListener('pointerdown', los); el.removeEventListener('pointermove', geht); el.removeEventListener('pointerup', ende); el.removeEventListener('pointercancel', ende); el.removeEventListener('keydown', taste); };
  }, []);
  const [x, y, R] = pos, W = S.current.W || 300, drunter = y - R - 44 < 4;
  return <div ref={box} class={`rg-b ${geladen ? 'da' : ''}`} tabIndex={0} role="application" aria-label="Körper mit Lupe. Mit den Pfeiltasten bewegst du sie, mit Umschalt schneller."><canvas ref={cv} aria-hidden="true" />{schild && <span class={`rg-s ${ton ?? ''}`} style={{ left: `${klemm(x, 78, W - 78)}px`, top: `${drunter ? y + R + 10 : y - R - 42}px` }} aria-hidden="true">{schild}</span>}</div>;
}
