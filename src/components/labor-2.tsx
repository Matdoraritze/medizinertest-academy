import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BAUM, geno, krank, kreuzung, strom, traegt, type ErbS, type StromS } from '../core/labor2';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { Btn } from './ui';

const z = (n: number, d = 2) => fmt(+n.toFixed(d));
/** Schaltplan mit wandernden Ladungen: Je stärker der Strom, desto schneller */
export function Stromkreis({ s, label }: { s: StromS; label: string }) {
  const e = strom(s), l = e.l, [a, b, c] = [l[0]?.I ?? 0, l[1]?.I ?? 0, l[2]?.I ?? 0], O = 46, B = 226, X = 46;
  // Leitungen in Stromrichtung, jede mit ihrem eigenen Strom
  const wege: [string, number][] = s.art === 'eine' ? [[`M${X} 112V${O}H314V${B}H${X}V160`, a]] : s.art === 'reihe' ? [[`M${X} 112V${O}H314V${B}H${X}V160`, e.I]]
    : s.art === 'parallel' ? [[`M${X} 112V${O}H166`, e.I], [`M166 ${O}V${B}`, a], [`M166 ${O}H276V${B}H166`, b], [`M166 ${B}H${X}V160`, e.I]] : [[`M${X} 112V${O}H190`, e.I], [`M190 ${O}V${B}`, b], [`M190 ${O}H290V${B}H190`, c], [`M190 ${B}H${X}V160`, e.I]];
  const ort: [number, number][] = s.art === 'eine' ? [[180, O]] : s.art === 'reihe' ? [[128, O], [244, O]] : s.art === 'parallel' ? [[166, 136], [276, 136]] : [[118, O], [190, 136], [290, 136]];
  const refs = useRef<(SVGPathElement | null)[]>([]), I = useRef<number[]>([]), off = useRef<number[]>([]); I.current = wege.map(w => w[1]);
  useEffect(() => { if (reduced()) return; let raf = 0, last = 0; const f = (t: number) => { raf = requestAnimationFrame(f); const dt = Math.min(.05, (t - last) / 1000); last = t; I.current.forEach((i, k) => { off.current[k] = ((off.current[k] ?? 0) - Math.min(3.2, i) * 62 * dt) % 18; refs.current[k]?.setAttribute('stroke-dashoffset', off.current[k].toFixed(2)); }); }; raf = requestAnimationFrame(t => { last = t; f(t); }); return () => cancelAnimationFrame(raf); }, []);
  return <div class="lab-b lab-v"><svg viewBox="0 0 360 270" role="img" aria-label={label}><defs><radialGradient id="glueh"><stop offset="0" stop-color="#fff3b8" /><stop offset=".45" stop-color="#ffd54d" stop-opacity=".8" /><stop offset="1" stop-color="#ffb300" stop-opacity="0" /></radialGradient></defs>
    {wege.map(([d], k) => <path key={`w${s.art}${k}`} class="sk-w" d={d} />)}{wege.map(([d, i], k) => <path key={`l${s.art}${k}`} ref={x => { refs.current[k] = x; }} class="sk-l" d={d} style={{ opacity: i > .004 ? 1 : 0 }} />)}
    <g class="sk-b"><rect x={X - 21} y="108" width="42" height="56" rx="8" /><path d={`M${X - 8} 108v-6h16v6`} /><text x={X} y="128" text-anchor="middle">+</text><text x={X} y="156" text-anchor="middle">−</text></g><text class="sk-t" x={X + 30} y="141">{fmt(s.U)} V</text>
    {ort.map(([x, y], k) => { const m = l[k], fehlt = s.raus && k === 1, hell = Math.min(1, Math.sqrt(m.P / 14.4)), quer = y === O; return <g key={`${s.art}${k}`}>{!fehlt && <circle cx={x} cy={y} r={24 + 44 * hell} fill="url(#glueh)" style={{ opacity: hell < .03 ? 0 : .35 + hell * .65, transition: 'opacity .35s' }} />}
      <circle class={`sk-g ${fehlt ? 'leer' : ''}`} cx={x} cy={y} r="19" style={{ fill: fehlt ? undefined : `color-mix(in oklab,#ffdf6b ${Math.round(hell * 100)}%,var(--card))` }} />{!fehlt && <path class="sk-f" d={quer ? `M${x - 19} ${y}h8l3-8 5 16 5-16 5 16 3-8h9` : `M${x} ${y - 19}v8l-8 3 16 5-16 5 16 5-8 3v9`} />}
      {(fehlt ? [s.art === 'eine' ? '' : `L${k + 1}`, 'fehlt'] : [quer ? `${s.art === 'eine' ? '' : `L${k + 1}: `}${s.R[k]} Ω` : `L${k + 1}`, ...(quer ? [] : [`${s.R[k]} Ω`]), `${z(m.U, 1)} V`, `${z(m.I)} A`]).map((t, j, l) => <text key={j} class={j < (quer ? 1 : 2) ? 'sk-t' : 'sk-n'} x={quer ? x : x + 26} y={quer ? y + 38 + j * 16 : y + 5 - (l.length - 1) * 8 + j * 16} text-anchor={quer ? 'middle' : 'start'}>{t}</text>)}</g>; })}</svg></div>;
}

/** Genotyp im SVG, mit hochgestelltem Allel am X */
const Geno = ({ g, x, y, cls }: { g: string; x: number; y: number; cls?: string }) => <text class={`eg-g ${cls ?? ''}`} x={x} y={y} text-anchor="middle">{g.split('^').map((t, i) => (i % 2 ? <tspan key={i} class="h" dy="-5">{t}</tspan> : <tspan key={i} dy={i ? 5 : 0}>{t}</tspan>))}</text>;
/** Kreis für Frauen, Quadrat für Männer, Raute, wenn es keine Rolle spielt. Gefüllt heißt krank, ein Punkt heißt trägt es. */
export function Symbol({ x, y, r, mann, k, t }: { x: number; y: number; r: number; mann: boolean | null; k: boolean; t: boolean }) {
  const c = `eg-s ${k ? 'k' : ''}`; return <g>{mann === null ? <path class={c} d={`M${x} ${y - r * 1.22}L${x + r * 1.22} ${y}L${x} ${y + r * 1.22}L${x - r * 1.22} ${y}Z`} /> : mann ? <rect class={c} x={x - r} y={y - r} width={2 * r} height={2 * r} rx="2.5" /> : <circle class={c} cx={x} cy={y} r={r * 1.08} />}{t && !k && <circle class="eg-t" cx={x} cy={y} r={r * .34} />}</g>;
}
function Baum({ s, label }: { s: ErbS; label: string }) {
  const b = BAUM[s.baum!], X = (x: number) => 14 + x * 33.2, Y = (r: number) => 44 + r * 92, R = 14;
  return <div class="lab-b lab-v"><svg viewBox="0 0 360 270" role="img" aria-label={label}>{b.ehe.map(([m, f, ks], i) => { const [p, q] = [b.p[m], b.p[f]], y = Y(p.r), mx = (X(p.x) + X(q.x)) / 2, ky = Y(p.r + 1), ym = (y + ky) / 2 + 6, xs = ks.map(k => X(b.p[k].x)); return <path key={i} class="eg-l" d={`M${X(p.x)} ${y}H${X(q.x)}M${mx} ${y}V${ym}M${Math.min(mx, ...xs)} ${ym}H${Math.max(mx, ...xs)}${xs.map(x => `M${x} ${ym}V${ky}`).join('')}`} />; })}
    {b.p.map((p, i) => <g key={i}><Symbol x={X(p.x)} y={Y(p.r)} r={R} mann={p.mann} k={krank(b.gang, p.n, p.mann)} t={!!s.auf && traegt(b.gang, p.n, p.mann)} />{s.auf && <Geno g={geno(b.gang, p.n, p.mann)} x={X(p.x)} y={Y(p.r) + 31} cls="kl" />}</g>)}</svg></div>;
}
export function Erbgang({ s, label }: { s: ErbS; label: string }) {
  if (s.baum) return <Baum s={s} label={label} />; const k = kreuzung(s), x0 = 128, y0 = 104, w = 100, h = 76;
  return <div class="lab-b lab-v"><svg viewBox="0 0 360 270" role="img" aria-label={label}>
    <g><Symbol x={228} y={26} r={14} mann={false} k={krank(s.gang, s.m, false)} t={traegt(s.gang, s.m, false)} /><text class="sk-t" x={204} y={31} text-anchor="end">Mutter</text><Geno g={geno(s.gang, s.m, false)} x={276} y={32} /></g>
    <g><Symbol x={34} y={y0 + h - 26} r={14} mann k={krank(s.gang, s.v, true)} t={traegt(s.gang, s.v, true)} /><text class="sk-t" x={34} y={y0 + h - 50} text-anchor="middle">Vater</text><Geno g={geno(s.gang, s.v, true)} x={34} y={y0 + h + 12} /></g>
    <path class="eg-l" d={`M228 42V58M${x0 + w / 2} 74V58H${x0 + w * 1.5}V74M56 ${y0 + h - 26}H72M72 ${y0 + h / 2}V${y0 + h * 1.5}M72 ${y0 + h / 2}H88M72 ${y0 + h * 1.5}H88`} />
    {k.mutter.map((g, i) => <Geno key={i} g={g} x={x0 + w * (i + .5)} y={94} cls="gr" />)}{k.vater.map((g, i) => <Geno key={i} g={g} x={x0 - 22} y={y0 + h * (i + .5) + 6} cls="gr" />)}
    <rect class="eg-q" x={x0} y={y0} width={w * 2} height={h * 2} rx="12" /><path class="eg-l" d={`M${x0 + w} ${y0}v${h * 2}M${x0} ${y0 + h}h${w * 2}`} />
    {k.felder.map((f, i) => <g key={`${s.gang}${i}`}>{s.zu ? <text class="eg-g gr" x={x0 + w * (i % 2 + .5)} y={y0 + h * (Math.floor(i / 2) + .5) + 8} text-anchor="middle">?</text> : <><Symbol x={x0 + w * (i % 2 + .5)} y={y0 + h * (Math.floor(i / 2)) + 29} r={13} mann={f.mann} k={f.krank} t={f.traegt} /><Geno g={f.g} x={x0 + w * (i % 2 + .5)} y={y0 + h * Math.floor(i / 2) + 64} cls="kl" /></>}</g>)}</svg></div>;
}
/** Hundert Kinder würfeln: Der Zufall schwankt um die Vorhersage */
export function Wurf({ s }: { s: ErbS }): ComponentChildren {
  const [w, set] = useState<number[] | null>(null), f = kreuzung(s).felder; useEffect(() => set(null), [s.gang, s.m, s.v]);
  const zahl = (g: (i: number) => boolean) => w!.filter(g).length, k = w ? zahl(i => f[i].krank) : 0, t = w ? zahl(i => !f[i].krank && f[i].traegt) : 0, soll = (g: (x: typeof f[0]) => boolean) => f.filter(g).length * 25;
  return <div class="eg-w">{w && <><svg viewBox="0 0 400 84" role="img" aria-label={`${k} von 100 Kindern krank`}>{[...w].sort((a, b) => +f[b].krank - +f[a].krank || +f[b].traegt - +f[a].traegt).map((i, n) => <Symbol key={n} x={11 + (n % 20) * 19.9} y={10 + Math.floor(n / 20) * 16} r={5.2} mann={f[i].mann} k={f[i].krank} t={f[i].traegt} />)}</svg><p role="status"><b>{k} krank</b>, erwartet {soll(x => x.krank)}{s.gang !== 'dom' && <>. <b>{t} tragen es verdeckt</b>, erwartet {soll(x => !x.krank && x.traegt)}</>}</p></>}
    <Btn small kind="soft" onClick={() => { play('bubble'); const r = new Rng(newSeed()); set(Array.from({ length: 100 }, () => r.int(0, 3))); }}>{w ? 'Noch einmal 100 Kinder' : '100 Kinder würfeln'}</Btn></div>;
}
