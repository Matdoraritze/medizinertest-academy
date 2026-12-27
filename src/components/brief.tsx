import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ENTRY } from '../content/lexikon';
import type { Brief } from '../core/post';
import { schreibe, type Zug } from '../lib/handschrift';
import { longDate } from '../lib/date';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { inline } from './rich';
import { Skizze } from './skizze';

const TINTE = '#1f3f66', zufall = (n: number) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };
/** Umriss eines Blatts mit leicht gerissenen Kanten */
export function blattPfad(w: number, h: number): string { const p: string[] = [], kante = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number, s: number) => { const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13)); for (let i = 0; i < n; i++) { const u = i / n, r = zufall(i * 3.7 + s) * 3.2; p.push(`${(x0 + (x1 - x0) * u + nx * r).toFixed(1)} ${(y0 + (y1 - y0) * u + ny * r).toFixed(1)}`); } }; kante(0, 0, w, 0, 0, 1, 1); kante(w, 0, w, h, -1, 0, 50); kante(w, h, 0, h, 0, -1, 90); kante(0, h, 0, 0, 1, 0, 140); return `M${p.join('L')}Z`; }
interface Satz { zuege: { p: Zug; l: number; neu: boolean }[]; h: number }
/** Setzt den Brief: Anrede, Absätze, Gruß rechts, PS */
export function setze(b: Brief, W: number): Satz {
  const gr = W < 290 ? 7.700 : 8.700, zuege: Satz['zuege'] = []; let y = 2;
  const block = (t: string, x: number, breite: number, nach: number, g = gr) => { const s = schreibe(t, { gr: g, breite, x, y, zeile: 2.75, wackel: .8 }); s.z.forEach((z, i) => zuege.push({ ...z, neu: i === 0 })); y += s.h + nach; return s; };
  block(b.anrede, 0, W, 7, gr * 1.1); b.absaetze.forEach(a => block(a, 0, W, 4)); y += 6; const gb = schreibe(b.gruss, { gr: gr * 1.1 }).b; block(b.gruss, Math.max(0, W - gb - 8), W, 8, gr * 1.1); block(b.ps, 0, W, 4); return { zuege, h: Math.ceil(y + 4) };
}
/** Der Brief. Lotte schreibt ihn Strich für Strich, ein Tipp zeigt sofort alles. */
export function BriefBlatt({ b, schreibt, onFertig }: { b: Brief; schreibt: boolean; onFertig?: () => void }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), blatt = useRef<HTMLDivElement>(null), [W, setW] = useState(0), [fertig, setFertig] = useState(!schreibt || reduced()), [druck, setDruck] = useState(false), [gr, setGr] = useState<[number, number]>([0, 0]), S = useMemo(() => (W ? setze(b, W) : null), [b, W]), stand = useRef({ i: 0, raf: 0, ganz: !schreibt || reduced() });
  useLayoutEffect(() => { const el = box.current!, f = () => setW(el.clientWidth); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, []);
  useLayoutEffect(() => { const el = blatt.current!, f = () => setGr([el.offsetWidth, el.offsetHeight]); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, []);
  const ende = () => { const s = stand.current; if (s.ganz) return; s.ganz = true; cancelAnimationFrame(s.raf); malAlles(); setFertig(true); onFertig?.(); };
  const pinsel = () => { const g = cv.current!.getContext('2d')!, d = Math.min(3, devicePixelRatio || 1); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = TINTE; g.lineWidth = 1.75; return g; };
  const strich = (g: CanvasRenderingContext2D, p: Zug, von: number, bis: number) => { let l = 0, an = false; g.beginPath(); for (let i = 1; i < p.length; i++) { const w = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || .01, a = Math.max(0, (von - l) / w), e = Math.min(1, (bis - l) / w); if (e > 0 && a < 1) { const q = (k: number): [number, number] => [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; if (!an) { g.moveTo(...q(a)); an = true; } g.lineTo(...q(e)); } l += w; } g.stroke(); };
  const malAlles = () => { if (!S || !cv.current) return; const g = pinsel(); g.clearRect(0, 0, W + 20, S.h); S.zuege.forEach(z => strich(g, z.p, 0, 1e9)); };
  useLayoutEffect(() => { const c = cv.current; if (!S || !c || druck) return; const d = Math.min(3, devicePixelRatio || 1); c.width = Math.round((W + 10) * d); c.height = Math.round(S.h * d); const s = stand.current; if (s.ganz) { malAlles(); return; }
    // Bei neuer Breite: Geschriebenes sofort wieder hinsetzen, dann weiterschreiben
    let g = pinsel(); for (let i = 0; i < s.i; i++) strich(g, S.zuege[i].p, 0, 1e9); const L = S.zuege.reduce((a, z) => a + z.l, 0), v = L / Math.max(5200, Math.min(8200, L * 1.5)); let vor = 0, w = 0, ton = 0;
    const f = (t: number) => { const dt = vor ? Math.min(60, t - vor) : 16; vor = t; g = pinsel(); let rest = dt * v; while (rest > 1e-4 && s.i < S.zuege.length) { const z = S.zuege[s.i], n = Math.min(z.l, w + rest); strich(g, z.p, w, n + .3); rest -= n - w; w = n; if (w >= z.l - .01) { s.i++; w = 0; if (S.zuege[s.i]?.neu && t - ton > 500) { ton = t; play('sand'); } } } if (s.i >= S.zuege.length) { ende(); return; } s.raf = requestAnimationFrame(f); }; s.raf = requestAnimationFrame(f); return () => cancelAnimationFrame(s.raf); }, [S, druck]);
  useEffect(() => { if (stand.current.ganz) onFertig?.(); }, []);
  const E = ENTRY.get(b.bild), text = [b.anrede, ...b.absaetze, b.gruss, b.ps];
  return <div class="brief" ref={blatt} onClick={ende}><svg class="brief-bg" width={gr[0]} height={gr[1]} aria-hidden="true"><path d={gr[0] ? blattPfad(gr[0], gr[1]) : ''} />{gr[1] > 300 && [1, 2].map(k => <path key={k} class="falz" d={`M2 ${gr[1] * k / 3}H${gr[0] - 2}`} />)}</svg>
    <p class="brief-d">{longDate(b.so)}</p><div ref={box} class="brief-t">{druck ? text.map((t, i) => <p key={i} class={i === text.length - 2 ? 'gr' : ''}>{t}</p>) : <><canvas ref={cv} style={{ width: `${W + 10}px`, height: `${S?.h ?? 0}px` }} aria-hidden="true" /><div class="sr">{text.map((t, i) => <p key={i}>{t}</p>)}</div></>}</div>
    {fertig && E && <figure class="brief-s"><Skizze id={b.bild} /><figcaption><b>{E.title}</b><span>{inline(E.body.split('\n')[0])}</span></figcaption></figure>}
    {fertig && <button type="button" class="link" onClick={() => { stand.current.ganz = true; setDruck(!druck); }}>{druck ? 'Lottes Handschrift zeigen' : 'In Druckschrift lesen'}</button>}</div>;
}
