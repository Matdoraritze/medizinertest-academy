import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { inline } from '../components/rich';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Head } from '../components/ui';
import { KURVEN, N, werte, xAt, type Kurve } from '../core/kurven';
import { fmt } from '../lib/format';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, useStore } from '../state/store';
import { Gone } from './lesson';

/* Zeichenfläche in SVG-Einheiten */
const B = 350, H = 300, L = 44, R = 12, O = 30, U = 42;
const px = (k: Kurve, x: number) => { const a = k.x.min ?? 0; return L + (x - a) / (k.x.max - a) * (B - L - R); }, py = (k: Kurve, y: number) => O + (k.y.max - y) / (k.y.max - k.y.min) * (H - O - U);
const pfad = (k: Kurve, v: (number | null)[]) => { let d = '', an = false; v.forEach((y, i) => { if (y === null) { an = false; return; } d += `${an ? 'L' : 'M'}${px(k, xAt(k, i)).toFixed(1)} ${py(k, y).toFixed(1)}`; an = true; }); return d; };
const echt = (k: Kurve) => Array.from({ length: N + 1 }, (_, i) => k.f(xAt(k, i)));
const sterne = (n: number) => (n >= 90 ? 3 : n >= 65 ? 2 : 1);

/** Kleines Bild in der Liste: erst ein Fragezeichen, nach dem Zeichnen der echte Verlauf */
const Mini = ({ k, da }: { k: Kurve; da: boolean }) => <svg class="kv-m" viewBox={`${L} ${O} ${B - L - R} ${H - O - U}`} preserveAspectRatio="none" aria-hidden="true">{da ? <path d={pfad(k, echt(k))} vector-effect="non-scaling-stroke" /> : <text x={(B + L - R) / 2} y={(H - U + O) / 2} dy=".35em" text-anchor="middle">?</text>}</svg>;
export function Kurven() {
  const { p } = useStore(), n = KURVEN.filter(k => p.rec[`kurve:${k.id}`] !== undefined).length;
  return <div class="page"><Head title="Kurve zeichnen" back="/ausprobieren" sub={n ? `${n} von ${KURVEN.length} gezeichnet` : 'Male den Verlauf mit dem Finger und sieh dann den echten'} />
    <ul class="kv-l">{KURVEN.map(k => { const best = p.rec[`kurve:${k.id}`], da = best !== undefined; return <li key={k.id}><a href={`#/kurven/${k.id}`} onClick={() => play('tap')}><Mini k={k} da={da} /><span><b>{k.title}</b><small>{k.sub}</small></span>{da ? <span class="stars sm" role="img" aria-label={`${sterne(best)} von 3 Sternen`}>{[1, 2, 3].map(s => <Icon key={s} n="star" s={18} fill={s <= sterne(best)} />)}</span> : <Icon n="chev" s={18} />}</a></li>; })}</ul></div>;
}
/** Neun Regler unter der Fläche: dieselbe Zeichnung für Tastatur und Vorleseprogramm */
function Griffe({ k, v, set, off }: { k: Kurve; v: (number | null)[]; set: (v: (number | null)[]) => void; off: boolean }) {
  const [an, setAn] = useState<number | null>(null), G = 8, mitte = (k.y.min + k.y.max) / 2, at = (j: number) => Math.round(j * N / G);
  const schieb = (j: number, y: number) => { const z = v.some(x => x === null) ? v.map(x => x ?? mitte) : [...v] as number[]; z[at(j)] = y; for (const [a, b] of [[j - 1, j], [j, j + 1]]) if (a >= 0 && b <= G) for (let i = at(a); i <= at(b); i++) z[i] = z[at(a)] + (z[at(b)] - z[at(a)]) * (i - at(a)) / (at(b) - at(a)); set(z); };
  return <div class="kv-g" onFocusCapture={() => 0}>{Array.from({ length: G + 1 }, (_, j) => { const y = v[at(j)] ?? mitte, x = xAt(k, at(j)); return <input key={j} type="range" disabled={off} min={k.y.min} max={k.y.max} step={(k.y.max - k.y.min) / 40} value={y} style={{ left: `${px(k, x) / B * 100}%`, top: `${py(k, y) / H * 100}%` }} class={an === j ? 'an' : ''} aria-label={`${k.y.n} bei ${k.x.n} ${fmt(Math.round(x))}`} aria-valuetext={`${fmt(Math.round(y))} ${k.y.e ?? ''}`} onFocus={() => setAn(j)} onBlur={() => setAn(null)} onInput={e => schieb(j, +e.currentTarget.value)} />; })}</div>;
}
export function KurveScreen({ id }: { id: string }) { const k = KURVEN.find(x => x.id === id); return k ? <Zeichne key={id} k={k} /> : <Gone text="Diese Kurve gibt es nicht." to="/kurven" />; }
function Zeichne({ k }: { k: Kurve }) {
  const leer = () => Array.from({ length: N + 1 }, (_, i) => (i === 0 && k.start ? k.f(xAt(k, 0)) : null)) as (number | null)[];
  const [v, set] = useState(leer), [da, setDa] = useState<{ w: ReturnType<typeof werte>; xp: number } | null>(null), svg = useRef<SVGSVGElement>(null), cur = useRef(v), zug = useRef<{ i: number; y: number } | null>(null), t0 = useRef(Date.now()), real = useMemo(() => echt(k), [k.id]); cur.current = v;
  const i = KURVEN.indexOf(k), next = KURVEN[(i + 1) % KURVEN.length], voll = v.filter(x => x !== null).length > N * .92;
  useEffect(() => {
    const el = svg.current; if (!el || da) return; let id = -1;
    const wo = (e: PointerEvent) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * B, y = (e.clientY - r.top) / r.height * H; return { i: Math.round(Math.max(0, Math.min(1, (x - L) / (B - L - R))) * N), y: Math.max(k.y.min, Math.min(k.y.max, k.y.max - (y - O) / (H - O - U) * (k.y.max - k.y.min))) }; };
    const setz = (p: { i: number; y: number }) => { const z = [...cur.current], a = zug.current ?? p, n = Math.abs(p.i - a.i); for (let j = 0; j <= n; j++) { const s = a.i + Math.sign(p.i - a.i) * j; if (s === 0 && k.start) continue; z[s] = n ? a.y + (p.y - a.y) * j / n : p.y; } zug.current = p; cur.current = z; set(z); };
    const los = (e: PointerEvent) => { if (id >= 0 || e.button) return; e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); zug.current = null; let p = wo(e);
      // Wer nah am Ende der Linie ansetzt, zeichnet sie weiter
      const z = cur.current; let l = p.i; while (l > 0 && z[l] === null) l--; if (z[l] !== null && z[p.i] === null && p.i - l <= 6) zug.current = { i: l, y: z[l]! }; setz(p); };
    const geht = (e: PointerEvent) => { if (e.pointerId === id) for (const x of e.getCoalescedEvents?.() ?? [e]) setz(wo(x)); }, ende = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; zug.current = null; const z = cur.current; let l = -1; const g = z.map(x => x); z.forEach((y, j) => { if (y === null) return; if (l >= 0 && j - l > 1 && j - l < 6) for (let m = l + 1; m < j; m++) g[m] = z[l]! + (y - z[l]!) * (m - l) / (j - l); l = j; });
      if (l >= 0 && N - l > 0 && N - l < 5) for (let m = l + 1; m <= N; m++) g[m] = g[l]; const e0 = g.findIndex(x => x !== null); if (e0 > 0 && e0 < 5) for (let m = 0; m < e0; m++) g[m] = g[e0]; set(g); };
    el.addEventListener('pointerdown', los); el.addEventListener('pointermove', geht); el.addEventListener('pointerup', ende); el.addEventListener('pointercancel', ende);
    return () => { el.removeEventListener('pointerdown', los); el.removeEventListener('pointermove', geht); el.removeEventListener('pointerup', ende); el.removeEventListener('pointercancel', ende); };
  }, [k.id, !!da]);
  const zeig = () => { const z = v.map((y, j) => y ?? v[j - 1] ?? v[j + 1] ?? k.y.min), w = werte(k, z), xp = Math.max(2, Math.round(w.punkte / 10)); setDa({ w, xp }); play(w.punkte >= 65 ? 'pass' : 'pearl'); drillDone(`kurve:${k.id}`, w.punkte, { xp, n: 1, ok: w.punkte >= 65 ? 1 : 0, secs: Math.min(300, (Date.now() - t0.current) / 1000) }); };
  const neu = () => { play('tap'); set(leer()); setDa(null); t0.current = Date.now(); scrollTo(0, 0); }, dMein = pfad(k, v), dEcht = pfad(k, real), gut = da && (da.w.punkte >= 90 ? 'Fast deckungsgleich' : da.w.punkte >= 65 ? 'Die Form stimmt' : 'Schau dir den Unterschied an');
  // Erst läuft der echte Verlauf durchs Bild, dann rückt die Auswertung nach. Die Zeichnung bleibt zu sehen.
  useEffect(() => { if (!da) return; const h = setTimeout(() => { const e = document.querySelector('.kv-r'), d = document.querySelector('.dock'), b = document.querySelector('.kv-p'); if (!e || !d || !b) return; const zu = Math.min(e.getBoundingClientRect().bottom + 14 - d.getBoundingClientRect().top, b.getBoundingClientRect().top - 72); if (zu > 0) scrollBy({ top: zu, behavior: reduced() ? 'auto' : 'smooth' }); }, reduced() ? 0 : 1700); return () => clearTimeout(h); }, [!!da]);
  return <Tauchraum w={k.w} h={`Kurve zeichnen: ${k.title}`} cls="kvz" raus="/kurven" v={da ? 1 : v.filter(x => x !== null).length / N * .9} tag={<span class="tag">{i + 1} von {KURVEN.length}</span>}
    dock={da ? <><button type="button" class="round" aria-label="Noch einmal zeichnen" onClick={neu}><Icon n="loop" /></button><Btn full to={`/kurven/${next.id}`}><span class="dn">Nächste Kurve<small>{next.title}</small></span></Btn></> : <>{v.filter(x => x !== null).length > 1 && <button type="button" class="round" aria-label="Zeichnung löschen" onClick={neu}><Icon n="trash" /></button>}<Btn full disabled={!voll} onClick={zeig}>{voll ? 'Vergleichen' : 'Zeichne bis ganz nach rechts'}</Btn></>}>
    <main class="play-main"><p class="kv-q">{inline(k.q)}</p>
      <figure class={`kv-p ${da ? 'da' : ''}`}><svg ref={svg} viewBox={`0 0 ${B} ${H}`} role="img" aria-label={`${k.y.n} über ${k.x.n}`}>
        {k.y.ticks.map(t => <g key={t}><path class="kv-n" d={`M${L} ${py(k, t)}H${B - R}`} /><text x={L - 7} y={py(k, t)} dy=".34em" text-anchor="end">{k.id === 'wachstum' ? <>10<tspan dy="-4" font-size="8.5">{t}</tspan></> : fmt(t).replace('-', '−')}</text></g>)}
        {k.x.ticks.map(t => <g key={t}><path class="kv-n v" d={`M${px(k, t)} ${O}V${H - U}`} /><text x={px(k, t)} y={H - U + 16} text-anchor="middle">{fmt(t)}</text></g>)}
        <path class="kv-a" d={`M${L} ${O}V${H - U}H${B - R}`} />{k.y.linie && k.y.linie[1] && <><path class="kv-s" d={`M${L} ${py(k, k.y.linie[0])}H${B - R}`} /><text x={B - R} y={py(k, k.y.linie[0]) - 6} text-anchor="end">{k.y.linie[1]}</text></>}
        <text class="kv-t" x={4} y={O - 15}>{k.y.n}{k.y.e && ` (${k.y.e})`}</text><text class="kv-t" x={B - R} y={H - 6} text-anchor="end">{k.x.n}{k.x.e && ` (${k.x.e})`}</text>
        {da && <path class="kv-d" d={`${dMein}${real.map((_, j) => `L${px(k, xAt(k, N - j)).toFixed(1)} ${py(k, real[N - j]).toFixed(1)}`).join('')}Z`} />}
        {dMein && <path class="kv-u" d={dMein} />}{k.start && !da && <circle class="kv-o" cx={px(k, xAt(k, 0))} cy={py(k, k.f(xAt(k, 0)))} r="8" />}{da && <path class="kv-e" d={dEcht} pathLength={1} />}</svg>
        <Griffe k={k} v={v} set={set} off={!!da} />
        <figcaption>{da ? <><span class="u">deine Linie</span><span class="e">echter Verlauf</span></> : k.start ? 'Fang beim Punkt an und zieh nach rechts.' : 'Zieh mit dem Finger von links nach rechts.'}</figcaption></figure>
      {da && <section class="kv-r" role="status"><div class="kv-k"><h2>{gut}</h2><p class="kv-x">+{da.xp} XP</p></div><ul>{k.m.map((m, j) => <li key={m.t} class={da.w.m[j] ? 'ok' : 'no'}><Icon n={da.w.m[j] ? 'check' : 'x'} s={20} w={2.8} /><span>{inline(m.t)}<span class="sr">{da.w.m[j] ? ', stimmt bei dir' : ', fehlt bei dir'}</span></span></li>)}</ul><p>{inline(k.ex)}</p><a class="link" href={`#${k.practice}`}>{k.label}</a></section>}
    </main></Tauchraum>;
}
