import { useEffect, useRef, useState } from 'preact/hooks';
import { himmel, mondPfad, type Himmel } from '../core/himmel';
import { beiKippen } from '../lib/kippen';
import { wasserlicht, type Lichter } from '../lib/wesen';
import { reduced } from '../state/settings';

const nachtmodus = () => document.documentElement.dataset.mode === 'dark';
/** Der Himmel von jetzt. Rechnet jede Minute neu und wenn du zur App zurückkommst. */
export function useHimmel(): Himmel {
  const [z, set] = useState(() => himmel(new Date(), nachtmodus()));
  useEffect(() => { const neu = () => { if (!document.hidden) set(himmel(new Date(), nachtmodus())); }, id = setInterval(neu, 60000), mo = new MutationObserver(neu); document.addEventListener('visibilitychange', neu); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] }); return () => { clearInterval(id); document.removeEventListener('visibilitychange', neu); mo.disconnect(); }; }, []);
  return z;
}
/** Licht auf Lotte: tagsüber klar, bei tiefer Sonne warm von der Seite, nachts kühl vom Mond */
export function lichtVon(z: Himmel): Lichter { const l = wasserlicht(.42 + .58 * z.licht), g = z.gold * .8, x = z.sonne ? (z.sonne.x - .5) * 1.7 : z.mond ? (z.mond.x - .5) * 1.4 : -.45; return { ...l, dir: [Math.max(-.8, Math.min(.8, x)), .75, .6], f: [l.f[0] * (1 + g * .16), l.f[1] * (1 - g * .02), l.f[2] * (1 - g * .26)], rand: [l.rand[0] + g * .3, l.rand[1], l.rand[2] * (1 - g * .35)] }; }

const zufall = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const STERNE = Array.from({ length: 64 }, (_, i) => ({ x: Math.round(zufall(i) * 390), y: Math.round(zufall(i + 90) ** 1.25 * 150), r: Math.round((.45 + zufall(i + 40) ** 3 * 1.1) * 10) / 10, g: i % 4 }));
/** Der Große Wagen: Rektaszension in Stunden, Deklination in Grad. Dreht sich wie der echte um den Polarstern. */
const WAGEN: [number, number][] = [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.9, 55.96], [13.398, 54.93], [13.792, 49.31]];
export function wagen(dreh: number): [number, number][] { const p = WAGEN.map(([ra, de]) => { const t = (dreh - ra * 15) * Math.PI / 180, r = 90 - de; return [-r * Math.sin(t), -r * Math.cos(t)] as [number, number]; }), m = [0, 1].map(k => (Math.min(...p.map(v => v[k])) + Math.max(...p.map(v => v[k]))) / 2); return p.map(([x, y]) => [x - m[0], y - m[1]]); }
const Krater = [[-6, -7, 4.4], [5, -3, 3.2], [-2, 6, 5], [8, 8, 2.6], [-11, 3, 2.4], [2, -13, 2.2], [11, -9, 1.7]];
export function MondBild({ phase, r = 20 }: { phase: number; r?: number }) {
  const k = r / 20; return <svg class="mond" width={r * 2 + 8} height={r * 2 + 8} viewBox={`${-r - 4} ${-r - 4} ${r * 2 + 8} ${r * 2 + 8}`} data-phase={phase.toFixed(3)}><defs><clipPath id="mond-hell"><path d={mondPfad(phase, r)} /></clipPath></defs><circle r={r} class="mo-d" /><g clip-path="url(#mond-hell)"><circle r={r} class="mo-h" />{Krater.map(([x, y, q], i) => <circle key={i} cx={x * k} cy={y * k} r={q * k} class="mo-k" />)}</g></svg>;
}
/** Sonne, Mond und Sterne hinter dem Gruß auf der Startseite */
export function HimmelBild({ z }: { z: Himmel }) {
  const { farben: f, sonne: s, mond: m } = z, W = wagen(z.dreh), wx = (m?.x ?? 0) > .55 ? 236 : 322;
  const ort = (p: { x: number; y: number }) => ({ left: `calc(57% + ${(p.x * 37).toFixed(2)}%)`, bottom: `calc(${(p.y * 100).toFixed(1)}% - ${Math.round(p.y * 98 + 18)}px)` });
  return <span class={`himmel ${z.sterne > .1 ? 'nachts' : ''}`} aria-hidden="true" style={{ background: `linear-gradient(${f.oben},${f.mitte} 58%,${f.unten})` }}>
    {z.sterne > 0 && <svg class="sterne" viewBox="0 0 390 170" preserveAspectRatio="xMidYMin slice" style={{ opacity: z.sterne }}>{[0, 1, 2, 3].map(g => <g key={g} class={`st${g}`}>{STERNE.filter(q => q.g === g && (q.x > 236 || q.y < 62 || q.y > 124) && (q.y > 58 || (q.x > 150 && q.x < 246)) && Math.hypot(q.x - wx, (q.y - 74) * 1.3) > 44).map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} />)}</g>)}<g class="wagen">{W.map(([x, y], i) => <circle key={i} cx={wx + x * 3.1} cy={74 + y * 3.1} r={i === 3 ? 1.2 : 1.9} />)}</g><path class="schnuppe" d="M60 26l54 22" /></svg>}
    {s && <i class="sonne" style={{ ...ort(s), '--gold': z.gold.toFixed(2) } as Record<string, string>} />}{m && <i class="mond-o" style={ort(m)}><MondBild phase={m.phase} r={19} /></i>}</span>;
}
/** Widerschein von Sonne oder Mond auf dem Wasser */
export const Spiegel = ({ z }: { z: Himmel }) => { const p = z.sonne ?? z.mond; return p ? <i class={`spiegel ${z.sonne ? '' : 'mondlicht'}`} style={{ left: `calc(57% + ${(p.x * 37).toFixed(2)}%)`, opacity: String(z.sonne ? .35 + z.gold * .5 : .2 + (z.mond?.hell ?? 0) * .4), '--gold': z.gold.toFixed(2) } as Record<string, string>} /> : null; };

const N = 30;
/** Eine Wasseroberfläche, die wirklich schwappt: Säulen, die sich gegenseitig mitziehen. Neigung, Finger und Wind stoßen sie an. */
export function Wasserlinie({ cls, hoch = 64, mitte = 36, wucht = 1 }: { cls?: string; hoch?: number; mitte?: number; wucht?: number }) {
  const ref = useRef<SVGSVGElement>(null), a = useRef<SVGPathElement>(null), b = useRef<SVGPathElement>(null);
  useEffect(() => {
    const svg = ref.current!; let breit = svg.clientWidth || 390, raf = 0, vor = 0, da = false, zeit = 0, nx = 0; const h = new Float32Array(N), v = new Float32Array(N);
    const pfad = (t: number, vorn: boolean) => { const p: [number, number][] = []; for (let i = 0; i < N; i++) { const x = i / (N - 1), px = x * breit; p.push([px, mitte + h[i] * (vorn ? 1 : .72) + (vorn ? Math.sin(px * .021 + t * 1.15) * 3.4 + Math.sin(px * .052 - t * 1.7) * 1.2 : Math.sin(px * .017 - t * .9 + 2) * 4.6 + Math.sin(px * .04 + t * 1.3) * 1.3 - 5)]); } let d = `M-2 ${hoch}V${p[0][1].toFixed(1)}`; for (let i = 0; i < N - 1; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`; return `${d}L${(breit + 2).toFixed(0)} ${p[N - 1][1].toFixed(1)}V${hoch}Z`; };
    const mal = () => { a.current?.setAttribute('d', pfad(zeit, false)); b.current?.setAttribute('d', pfad(zeit, true)); };
    const lauf = (now: number) => { raf = 0; if (!da || document.hidden) return; raf = requestAnimationFrame(lauf); if (now - vor < 30 || document.body.classList.contains('locked')) return; const dt = Math.min(.05, vor ? (now - vor) / 1000 : .016); vor = now; zeit += dt; const n = Math.ceil(dt / .008), e = dt / n, zug = 1150;
      for (let s = 0; s < n; s++) { for (let i = 0; i < N; i++) { const ziel = nx * (i / (N - 1) - .5) * -34 * wucht; v[i] += ((h[Math.max(0, i - 1)] + h[Math.min(N - 1, i + 1)] - 2 * h[i]) * zug + (ziel - h[i]) * 26 - v[i] * 1.5) * e; } for (let i = 0; i < N; i++) h[i] = Math.max(-mitte + 6, Math.min(hoch - mitte - 8, h[i] + v[i] * e)); } mal(); };
    const los = () => { if (!raf && da && !document.hidden) { vor = 0; raf = requestAnimationFrame(lauf); } };
    const ro = new ResizeObserver(() => { breit = svg.clientWidth || breit; svg.setAttribute('viewBox', `0 0 ${breit} ${hoch}`); mal(); }); ro.observe(svg); mal(); if (reduced()) return () => ro.disconnect();
    const io = new IntersectionObserver(([e]) => { da = e.isIntersecting; los(); }); io.observe(svg); document.addEventListener('visibilitychange', los); const kipp = beiKippen(x => { nx = x; });
    // Der Finger zieht eine Furche ins Wasser
    let ly = 0; const stoss = (e: PointerEvent) => { const r = svg.getBoundingClientRect(), y = e.clientY - r.top; if (y < -14 || y > hoch + 6 || e.clientX < r.left || e.clientX > r.right) { ly = e.clientY; return; } const i0 = (e.clientX - r.left) / r.width * (N - 1), w = e.type === 'pointerdown' ? 190 : Math.max(-120, Math.min(120, (e.clientY - ly) * 9)) || 26; ly = e.clientY; for (let i = 0; i < N; i++) v[i] += w * Math.exp(-((i - i0) ** 2) / 3.2); };
    addEventListener('pointerdown', stoss, { passive: true }); addEventListener('pointermove', stoss, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); kipp(); document.removeEventListener('visibilitychange', los); removeEventListener('pointerdown', stoss); removeEventListener('pointermove', stoss); };
  }, []);
  return <svg ref={ref} class={`wasser-l ${cls ?? ''}`} style={{ height: `${hoch}px` }} preserveAspectRatio="none" aria-hidden="true"><path ref={a} class="wl-b" /><path ref={b} class="wl-f" /></svg>;
}
/** Verschiebt die Ebenen einer Szene mit der Neigung des Handys. Ferne wenig, Nähe viel. */
export function useKipp(ref: { current: HTMLElement | null }) { useEffect(() => { const el = ref.current; if (!el) return; let lx = 9, ly = 9; const weg = beiKippen((x, y) => { if (Math.abs(x - lx) + Math.abs(y - ly) < .002) return; lx = x; ly = y; el.classList.add('kippt'); el.style.setProperty('--kx', x.toFixed(3)); el.style.setProperty('--ky', y.toFixed(3)); }); return () => { weg(); el.classList.remove('kippt'); }; }, []); }
