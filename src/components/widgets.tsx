import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import type { TubeView } from '../core/types';
import { fix, fmt } from '../lib/format';
import { play } from '../lib/sound';
import { drawTubes, makeTubes, type V3 } from '../lib/tube';
import { Chart } from './chart';
import { Canvas, LensFig, TUBE } from './figure';
import { inline } from './rich';
import { Seg, useWidth } from './ui';

function Slider({ label, v, set, min, max, step = 1, show }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number; show?: string }) {
  return <label class="slider"><span><b>{inline(label)}</b><output>{show ?? fmt(v)}</output></span><input type="range" min={min} max={max} step={step} value={v} style={{ '--p': `${(v - min) / (max - min) * 100}%` } as Record<string, string>} onInput={e => set(+e.currentTarget.value)} /></label>;
}
const Out = ({ children, big, tone }: { children: ComponentChildren; big?: string; tone?: 'g' | 'b' }) => <div class={`out ${tone ?? ''}`}>{big && <b>{big}</b>}<span>{children}</span></div>;
const Bars = ({ rows }: { rows: [string, number, string, string?][] }) => <div class="wbars">{rows.map(([l, v, t, c]) => <div key={l}><span>{l}</span><i><em style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, background: c }} /></i><b>{t}</b></div>)}</div>;

function Percent() {
  const [a, sa] = useState(20), [b, sb] = useState(-20), x = 100 * (1 + a / 100), y = x * (1 + b / 100), s = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} %`;
  return <><Slider label="Erste Änderung" v={a} set={sa} min={-50} max={50} step={5} show={s(a)} /><Slider label="Zweite Änderung" v={b} set={sb} min={-50} max={50} step={5} show={s(b)} />
    <Bars rows={[['Start', 100 / 225, '100'], ['Danach', x / 225, fmt(x, 1), 'var(--c4)'], ['Am Ende', y / 225, fmt(y, 2), 'var(--c2)']]} />
    <Out big={`${fmt(y - 100, 2)} %`}>insgesamt – nicht {s(a + b)}. Die zweite Änderung bezieht sich auf {fmt(x, 1)}, nicht auf 100.</Out></>;
}
function Ekin() {
  const [m, sm] = useState(1), [v, sv] = useState(1), e = m * v * v;
  return <><Slider label="Masse m" v={m} set={sm} min={1} max={4} show={`${m}-fach`} /><Slider label="Geschwindigkeit v" v={v} set={sv} min={1} max={4} show={`${v}-fach`} /><div class="sq" aria-hidden="true">{Array.from({ length: Math.min(64, e) }, (_, i) => <i key={i} />)}</div><Out big={`${e}-fache Energie`}>E = ½ · m · v² → {m} · {v}² = {e}</Out></>;
}
function Ohm() {
  const [u, su] = useState(12), [r, sr] = useState(6), i = u / r;
  return <><Slider label="Spannung U" v={u} set={su} min={2} max={24} step={2} show={`${u} V`} /><Slider label="Widerstand R" v={r} set={sr} min={2} max={24} step={2} show={`${r} Ω`} /><Bars rows={[['Strom I', i / 12, `${fmt(i, 2)} A`], ['Leistung P', u * i / 288, `${fmt(u * i, 1)} W`, 'var(--c2)']]} /><Out>I = U : R. Doppelte Spannung → doppelter Strom, aber <b>vierfache</b> Leistung.</Out></>;
}
function Lens() {
  const [g, sg] = useState(30), f = 10, b = g === f ? Infinity : f * g / (g - f);
  return <><LensFig g={g} f={f} b={b} /><Slider label="Gegenstandsweite g" v={g} set={sg} min={5} max={40} show={`${g} cm`} /><Out big={g === f ? 'Kein Bild' : b > 0 ? `b = ${fmt(b, 1)} cm` : 'Virtuelles Bild'}>{g === f ? 'Im Brennpunkt verlassen die Strahlen die Linse parallel.' : b < 0 ? 'Innerhalb der Brennweite wirkt die Linse als Lupe: aufrecht und vergrößert.' : g > 2 * f ? 'Umgekehrt und verkleinert – wie im Auge.' : g === 2 * f ? 'Umgekehrt und gleich groß.' : 'Umgekehrt und vergrößert – wie beim Projektor.'}</Out></>;
}
function HalfLife() {
  const [n, sn] = useState(1);
  return <><Slider label="Vergangene Halbwertszeiten" v={n} set={sn} min={0} max={6} step={.5} show={fmt(n)} /><div class="half" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} class={i <= n ? 'on' : ''} style={{ height: `${100 / 2 ** i}%` }}><span>{i}</span></i>)}</div><Out big={`${fmt(100 / 2 ** n, 1)} %`}>sind übrig. {Number.isInteger(n) ? `100 % : 2^${n} = 100 : ${2 ** n}`.replace(/\^(\d)/, (_, d) => ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'][+d]) : 'Zwischen zwei Halbwertszeiten fällt die Kurve weiter, aber immer langsamer.'}</Out></>;
}
function Ph() {
  const [p, sp] = useState(7), ex: Record<number, string> = { 1: 'Magensaft', 2: 'Zitronensaft', 3: 'Essig', 4: 'Tomate', 5: 'Kaffee, schwarz', 6: 'Harn (typisch)', 7: 'reines Wasser, Blut liegt bei 7,4', 8: 'Darmsaft', 9: 'Seifenlauge', 10: 'Seifenlauge', 11: 'Ammoniaklösung', 12: 'Bleichlauge', 13: 'Natronlauge' };
  return <><Slider label="pH-Wert" v={p} set={sp} min={1} max={13} /><div class="phs" style={{ '--p': `${(p - 1) / 12 * 100}%` } as Record<string, string>}><i /></div><Out big={p === 7 ? 'neutral' : p < 7 ? 'sauer' : 'basisch'}>{inline(`c(H^+^) = 10^−${p}^ mol/l – ${p === 7 ? 'gleich viele H^+^ wie OH^−^' : `**${fmt(10 ** Math.abs(7 - p))}-mal** ${p < 7 ? 'mehr' : 'weniger'} H^+^ als neutral`}. Beispiel: ${ex[p]}.`)}</Out></>;
}
const Chrom = ({ x, y, c, two, s = 1 }: { x: number; y: number; c: string; two: boolean; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} stroke-width="6" stroke-linecap="round" fill="none">{two ? <path d="M-6-14Q2 0-6 14M6-14Q-2 0 6 14" /> : <path d="M0-14Q4 0 0 14" />}</g>;
const PH: { n: string; chr: string; chd: string; t: string; cells: [number, number, 'a' | 'b' | 'ab', boolean][] }[] = [
  { n: 'Vor der Verdopplung', chr: '46 (2n)', chd: '46', t: 'Jedes Chromosom besteht aus **einem** Chromatid. Hier gezeichnet: ein Paar.', cells: [[150, 60, 'ab', false]] },
  { n: 'Nach der S-Phase', chr: '46 (2n)', chd: '92', t: 'Die DNA ist verdoppelt. Die Zahl der **Chromosomen** bleibt gleich – gezählt werden Zentromere.', cells: [[150, 60, 'ab', true]] },
  { n: 'Nach Meiose I', chr: '23 (n)', chd: '46', t: 'Die **homologen** Chromosomen wurden getrennt: Reduktionsteilung.', cells: [[90, 60, 'a', true], [210, 60, 'b', true]] },
  { n: 'Nach Meiose II', chr: '23 (n)', chd: '23', t: 'Jetzt trennen sich die **Schwesterchromatiden** – wie in einer Mitose. Vier haploide Zellen.', cells: [[45, 60, 'a', false], [115, 60, 'a', false], [185, 60, 'b', false], [255, 60, 'b', false]] },
  { n: 'Zum Vergleich: Mitose', chr: '46 (2n)', chd: '46', t: 'Hier trennen sich sofort die Schwesterchromatiden. Zwei identische **diploide** Zellen.', cells: [[90, 60, 'ab', false], [210, 60, 'ab', false]] },
];
function Meiosis() {
  const [i, si] = useState(0), p = PH[i];
  return <><div class="wstep"><button type="button" class="btn b-soft small" disabled={!i} onClick={() => si(i - 1)}>Zurück</button><b>{p.n}</b><button type="button" class="btn b-soft small" disabled={i === PH.length - 1} onClick={() => si(i + 1)}>Weiter</button></div>
    <svg class="draw" viewBox="0 0 300 120" role="img" aria-label={p.n}>{p.cells.map(([x, y, k, two], j) => <g key={j}><circle cx={x} cy={y} r={p.cells.length === 4 ? 31 : p.cells.length === 2 ? 42 : 50} class="cell" />{k !== 'b' && <Chrom x={k === 'ab' ? x - 17 : x} y={y} c="var(--c1)" two={two} />}{k !== 'a' && <Chrom x={k === 'ab' ? x + 17 : x} y={y} c="var(--c2)" two={two} />}</g>)}</svg>
    <div class="two-n"><div><b>{p.chr}</b><small>Chromosomen je Zelle</small></div><div><b>{p.chd}</b><small>Chromatiden je Zelle</small></div></div><Out>{inline(p.t)}</Out></>;
}
function Punnett() {
  const [m, sm] = useState('Aa'), [f, sf] = useState('Aa'), nx = (g: string, i: number) => { const a = g.split(''); a[i] = a[i] === 'A' ? 'a' : 'A'; return a.join(''); }, so = (a: string, b: string) => (a > b ? b + a : a + b);
  const kids = m.split('').flatMap(a => f.split('').map(b => so(a, b))), rec = kids.filter(k => k === 'aa').length, c = (g: string) => kids.filter(k => k === g).length;
  const P = ({ g, set, n }: { g: string; set: (s: string) => void; n: string }) => <div class="par"><span>{n}</span>{[0, 1].map(i => <button type="button" key={i} class={g[i] === 'A' ? 'dom' : 'rez'} aria-label={`${n}, Allel ${i + 1}: ${g[i]}`} onClick={() => { play('tap'); set(nx(g, i)); }}>{g[i]}</button>)}</div>;
  return <><div class="pars"><P g={m} set={sm} n="Mutter" /><P g={f} set={sf} n="Vater" /></div><div class="pun">{[<i key="0" />, ...f.split('').map((x, i) => <b key={`h${i}`}>{x}</b>), ...m.split('').flatMap((x, i) => [<b key={`v${i}`}>{x}</b>, ...f.split('').map((y, j) => <span key={`${i}${j}`} class={so(x, y) === 'aa' ? 'rez' : 'dom'}>{so(x, y)}</span>)])]}</div><Out big={`${rec * 25} % zeigen das rezessive Merkmal`}>AA : Aa : aa = {c('AA')} : {c('Aa')} : {c('aa')}</Out></>;
}
const COD: Record<string, string> = { AUG: 'Met', GCU: 'Ala', UAC: 'Tyr', GAA: 'Glu', CUU: 'Leu', UGA: 'Stop' };
const FULL = 'UUUFUUCFUUALUUGLCUULCUCLCUALCUGLAUUIAUCIAUAIAUGMGUUVGUCVGUAVGUGVUCUSUCCSUCASUCGSCCUPCCCPCCAPCCGPACUTACCTACATACGTGCUAGCCAGCAAGCGAUAUYUACYUAA*UAG*CAUHCACHCAAQCAGQAAUNAACNAAAKAAGKGAUDGACDGAAEGAGEUGUCUGCCUGA*UGGWCGURCGCRCGARCGGRAGUSAGCSAGARAGGRGGUGGGCGGGAGGGGG'.match(/.{4}/g)!;
const AA3: Record<string, string> = { F: 'Phe', L: 'Leu', I: 'Ile', M: 'Met', V: 'Val', S: 'Ser', P: 'Pro', T: 'Thr', A: 'Ala', Y: 'Tyr', '*': 'Stop', H: 'His', Q: 'Gln', N: 'Asn', K: 'Lys', D: 'Asp', E: 'Glu', C: 'Cys', W: 'Trp', R: 'Arg', G: 'Gly' };
const aa = (c: string) => COD[c] ?? AA3[FULL.find(x => x.startsWith(c))?.[3] ?? ''] ?? '–';
function Codon() {
  const src = 'AUGGCUUACGAACUUGCU', [del, sd] = useState<number | null>(null), s = del === null ? src : src.slice(0, del) + src.slice(del + 1), cs = s.match(/.{3}/g)!, orig = src.match(/.{3}/g)!, stop = cs.findIndex(c => aa(c) === 'Stop');
  const diff = cs.filter((c, i) => (stop < 0 || i <= stop) && aa(c) !== aa(orig[i])).length;
  return <><p class="mut sm">Tippe auf eine Base, um sie zu löschen.</p><div class="cods">{cs.map((c, i) => <div key={i} class={`cod ${aa(c) !== aa(orig[i]) ? 'ch' : ''} ${stop >= 0 && i > stop ? 'dead' : ''}`}><div>{c.split('').map((b, j) => <button type="button" key={j} class={`base ${b}`} onClick={() => { play('tap'); sd(del === null ? i * 3 + j : null); }}>{b}</button>)}</div><b>{aa(c)}</b></div>)}</div><Out big={del === null ? 'Original' : `Base ${del + 1} gelöscht`}>{del === null ? 'AUG ist das Startcodon und steht für Methionin.' : diff ? <>Ab der Lücke werden alle Dreiergruppen neu gelesen. {diff} Aminosäure{diff > 1 ? 'n haben' : ' hat'} sich verändert{stop >= 0 ? ', und ein Stoppcodon bricht das Protein ab' : ''}.</> : 'Glück gehabt: Hier bleibt die Aminosäurefolge zufällig gleich.'}</Out>{del !== null && <button type="button" class="link" onClick={() => sd(null)}>Zurücksetzen</button>}</>;
}
const curve = (f: (x: number) => number, a: number, b: number, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x)] as [number, number]; });
function Enzyme() {
  const [k, sk] = useState(2), v = (s: number) => 100 * s / (k + s);
  return <><Chart h={220} f={{ k: 'line', x: { label: 'Substratkonzentration (mmol/l)', min: 0, max: 20, ticks: [0, 5, 10, 15, 20] }, y: { label: 'Geschwindigkeit (% von V~max~)', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }, series: [{ name: 'Enzym', pts: curve(v, 0, 20) }, { name: 'halbe V~max~', pts: [[0, 50], [k, 50], [k, 0]] }] }} /><Slider label="K~M~" v={k} set={sk} min={1} max={10} show={`${k} mmol/l`} /><Out big={`Bei ${k} mmol/l: 50 %`}>{k <= 2 ? 'Niedriger K' : 'Höherer K'}<sub>M</sub>: {k <= 2 ? 'hohe Affinität, schon wenig Substrat reicht.' : 'geringere Affinität, es braucht mehr Substrat.'} Die Maximalgeschwindigkeit bleibt gleich.</Out></>;
}
const APV = (t: number) => t < 1 ? -70 : t < 1.4 ? -70 + (t - 1) / .4 * 15 : t < 1.9 ? -55 + (t - 1.4) / .5 * 85 : t < 2.9 ? 30 - (t - 1.9) * 108 : t < 4.4 ? -78 + (t - 2.9) / 1.5 * 8 : -70;
function Ap() {
  const [t, st] = useState(1.6), v = APV(t), ph = t < 1 ? ['Ruhepotenzial', 'K⁺-Hintergrundkanäle offen. Die Na⁺/K⁺-ATPase hält die Konzentrationsunterschiede aufrecht.'] : t < 1.4 ? ['Überschwelliger Reiz', 'Erste Na⁺-Kanäle öffnen. Wird die Schwelle bei etwa −55 mV erreicht, gibt es kein Zurück.'] : t < 1.9 ? ['Depolarisation', 'Spannungsabhängige Na⁺-Kanäle weit offen: Na⁺ strömt **ein**.'] : t < 2.75 ? ['Repolarisation', 'Na⁺-Kanäle inaktiviert, spannungsabhängige K⁺-Kanäle offen: K⁺ strömt **aus**.'] : t < 4.3 ? ['Hyperpolarisation', 'Die K⁺-Kanäle schließen langsam. Relative Refraktärzeit.'] : ['Ruhepotenzial', 'Alles ist bereit für das nächste Aktionspotenzial.'];
  const [ref, W] = useWidth(320), H = 190, X = (q: number) => 34 + q / 5 * (W - 44), Y = (q: number) => 12 + (40 - q) / 130 * (H - 34);
  return <><div ref={ref} class="plot"><svg width={W} height={H} role="img" aria-label="Aktionspotenzial">{[30, -20, -55, -70].map(q => <g key={q}><line class={q === -55 ? 'gridl th' : 'gridl'} x1="34" x2={W - 10} y1={Y(q)} y2={Y(q)} /><text class="tk" x="29" y={Y(q) + 4} text-anchor="end">{fmt(q)}</text></g>)}<path d={curve(APV, 0, 5, 240).map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join('')} fill="none" stroke="var(--c1)" stroke-width="2.500" stroke-linejoin="round" /><circle cx={X(t)} cy={Y(v)} r="8" fill="var(--c2)" stroke="var(--card)" stroke-width="3" /><text class="xl" x={W - 10} y={H - 4} text-anchor="end">Zeit (ms)</text></svg></div><Slider label="Zeitpunkt" v={t} set={st} min={0} max={5} step={.05} show={`${fix(t, 1)} ms · ${fmt(Math.round(v))} mV`} /><Out big={ph[0]}>{inline(ph[1])}</Out></>;
}
function Pois() {
  const [r, s] = useState(100), k = (r / 100) ** 4 * 100;
  return <><Slider label="Gefäßradius" v={r} set={s} min={50} max={130} step={5} show={`${r} %`} /><div class="vessel" aria-hidden="true"><i style={{ height: `${r / 1.3}%` }}>{Array.from({ length: Math.max(1, Math.round(k / 14)) }, (_, i) => <em key={i} style={{ left: `${(i * 37) % 96}%`, top: `${12 + (i * 53) % 70}%`, animationDelay: `${-(i % 7) * .4}s` }} />)}</i></div><Bars rows={[['Radius', r / 130, `${r} %`], ['Fluss', k / 286, `${fmt(k, 0)} %`, 'var(--c2)']]} /><Out big={`${fmt(k, 0)} % Durchfluss`}>{r === 100 ? 'Ausgangslage.' : `(${fmt(r / 100)})⁴ = ${fmt(k / 100, 2)}. ${r < 100 ? `Nur ${100 - r} % enger, aber ${fmt(100 - k, 0)} % weniger Blut.` : `Nur ${r - 100} % weiter, aber ${fmt(k - 100, 0)} % mehr Blut.`}`}</Out></>;
}
function Ppv() {
  const L = [.1, .5, 1, 2, 5, 10, 20, 50], [i, s] = useState(5), p = L[i], tp = p * 9.5, fp = (100 - p) * .5, v = tp / (tp + fp);
  return <><Slider label="Häufigkeit der Krankheit" v={i} set={s} min={0} max={7} show={`${fmt(p)} %`} /><p class="mut sm">Test: erkennt 95 % der Kranken, 95 % der Gesunden sind korrekt negativ. Unter 1.000 Personen:</p><Bars rows={[['Richtig positiv', tp / 475, fmt(tp, 1), 'var(--c6)'], ['Falsch positiv', fp / 475, fmt(fp, 1), 'var(--c2)']]} /><Out big={`${fmt(v * 100, 0)} %`} tone={v < .5 ? 'b' : 'g'}>der positiven Ergebnisse sind wirklich krank. {v < .5 ? 'Die vielen Gesunden erzeugen mehr falsche Alarme als es Kranke gibt.' : 'Bei häufigen Krankheiten kannst du einem positiven Ergebnis eher trauen.'}</Out></>;
}
function BarModel() {
  const [a, sa] = useState(3), [b, sb] = useState(2), rest = 1 - 1 / a, second = rest / b, left = rest - second, fr = (n: number, d: number) => { const g = (x: number, y: number): number => (y ? g(y, x % y) : x), q = g(n, d) || 1; return `${n / q}/${d / q}`; };
  return <><Slider label="Zuerst weg" v={a} set={sa} min={2} max={6} show={`1/${a} vom Ganzen`} /><Slider label="Dann weg" v={b} set={sb} min={2} max={6} show={`1/${b} vom Rest`} /><div class="bm" aria-hidden="true"><i class="x1" style={{ flexGrow: 1 / a }}>1/{a}</i><i class="x2" style={{ flexGrow: second }}>{fr(a - 1, a * b)}</i><i class="x3" style={{ flexGrow: left }}>{fr((a - 1) * (b - 1), a * b)}</i></div><Out big={`${fr((a - 1) * (b - 1), a * b)} bleiben übrig`}>Rest nach Schritt 1: {fr(a - 1, a)}. Davon 1/{b} sind {fr(a - 1, a * b)} vom Ganzen – nicht 1/{b}.</Out></>;
}
function Chain() {
  const N = ['TRH', 'TSH', 'T₃/T₄'], O = ['Hypothalamus', 'Hypophyse', 'Schilddrüse'], [hit, sh] = useState<{ i: number; d: 1 | -1 } | null>(null);
  // Primäre Störung an Stelle i; darunter folgt die Wirkung gleichsinnig, darüber gegenläufig durch Rückkopplung
  const st = (k: number) => (!hit ? 0 : k >= hit.i ? hit.d : -hit.d);
  const next = (i: number) => { play('tap'); sh(!hit || hit.i !== i ? { i, d: 1 } : hit.d === 1 ? { i, d: -1 } : null); };
  const txt = !hit ? 'Im Gleichgewicht: T₃/T₄ bremsen Hypothalamus und Hypophyse.' : `${N[hit.i]} ${hit.d > 0 ? 'wird im Überschuss gebildet' : 'fällt aus'}. ${hit.i < 2 ? `Darunter folgt alles **gleichsinnig**: ${N.slice(hit.i + 1).join(' und ')} ${hit.d > 0 ? 'steigen' : 'sinken'}.` : ''} ${hit.i > 0 ? `Darüber reagiert die Rückkopplung **gegensinnig**: ${N.slice(0, hit.i).join(' und ')} ${hit.i > 1 ? (hit.d > 0 ? 'sinken' : 'steigen') : hit.d > 0 ? 'sinkt' : 'steigt'}.` : 'Die Rückkopplung kann den Fehler ganz oben nicht ausgleichen.'}`;
  return <><div class="chain">{N.map((n, i) => <><button type="button" key={n} class={`node ${st(i) > 0 ? 'up' : st(i) < 0 ? 'dn' : ''} ${hit?.i === i ? 'src' : ''}`} onClick={() => next(i)}><small>{O[i]}</small><b>{n} {st(i) > 0 ? '↑' : st(i) < 0 ? '↓' : ''}</b>{hit?.i === i && <em>Ursache</em>}</button>{i < 2 && <span class="arr" aria-hidden="true">↓</span>}</>)}<svg class="fbk" viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true"><path d="M4 184H30V20H4" fill="none" /></svg></div><Out>{inline(txt.trim())}</Out></>;
}
function Tracts() {
  const S: [string, number, string][] = [['Großhirnrinde rechts', 24, 'l'], ['Hirnstamm rechts (oberhalb der Kreuzung)', 62, 'l'], ['Rückenmark rechts (unterhalb der Kreuzung)', 128, 'r']], [i, s] = useState(0), lft = S[i][2] === 'l';
  return <><svg class="draw tr" viewBox="0 0 300 180" role="img" aria-label="Motorische Bahn mit Kreuzung"><text x="70" y="12" text-anchor="middle">rechts</text><text x="230" y="12" text-anchor="middle">links</text>
    <path d="M110 22V84Q110 98 150 100T190 118V166" class={`t ${lft ? 'off' : ''}`} /><path d="M190 22V84Q190 98 150 100T110 118V166" class={`t b ${lft ? '' : 'off'}`} />
    <path d="M60 100H240" class="ax" /><text x="246" y="97" class="sm">Kreuzung</text><g transform={`translate(110 ${S[i][1]})`}><circle r="12" class="les" /><path d="m-5-5 10 10M5-5-5 5" stroke="#fff" stroke-width="3" stroke-linecap="round" /></g><text x="110" y="178" text-anchor="middle">rechte Körperseite</text><text x="210" y="178" text-anchor="middle">linke</text></svg>
    <div class="chips">{S.map((x, k) => <button type="button" key={k} class={k === i ? 'on' : ''} onClick={() => { play('tap'); s(k); }}>{x[0]}</button>)}</div><Out big={`Lähmung ${lft ? 'links' : 'rechts'}`}>{lft ? 'Schädigung vor der Kreuzung: Die Gegenseite fällt aus.' : 'Schädigung nach der Kreuzung: Dieselbe Seite fällt aus.'}</Out></>;
}
const SIG = 'Die *meisten* Zellen teilen sich regelmäßig. Nervenzellen *dagegen* verlieren diese Fähigkeit früh. *Nur* in wenigen Hirnregionen entstehen *noch* neue Zellen. *Zwar* sinkt ihre Zahl im Alter, *aber* sie verschwindet nicht völlig.';
function Signal() {
  const ws = useMemo(() => SIG.split(' ').map(w => ({ w: w.replace(/\*/g, ''), s: w.includes('*') })), []), [on, set] = useState<Set<number>>(new Set()), all = ws.filter(w => w.s).length, hit = [...on].filter(i => ws[i].s).length;
  return <><p class="sigt">{ws.map((w, i) => <><button type="button" key={i} class={on.has(i) ? (w.s ? 'ok' : 'no') : ''} onClick={() => { play(w.s ? 'right' : 'tap'); const n = new Set(on); n.add(i); set(n); }}>{w.w}</button>{' '}</>)}</p><Out big={`${hit} von ${all}`} tone={hit === all ? 'g' : undefined}>{hit === all ? 'Alle gefunden. Genau an diesen Stellen setzen falsche Antworten an.' : 'Gesucht sind Wörter, die eine Aussage einschränken oder umdrehen.'}</Out></>;
}
function AxisT() {
  const [m, s] = useState(0), a = 92, b = 96, k = (b - m) / (a - m);
  return <><Chart h={210} f={{ k: 'bar', cats: ['Medikament A', 'Medikament B'], y: { label: 'Wirksamkeit (%)', min: m, max: 100 }, series: [{ name: 'Wirksamkeit', vals: [a, b] }] }} /><Slider label="Achse beginnt bei" v={m} set={s} min={0} max={90} step={10} show={`${m} %`} /><Out big={`B wirkt ${fmt(k, 1)}-mal so hoch wie A`}>Tatsächlich sind es 96 % gegen 92 %, also {fmt(96 / 92, 2)}-mal. {m >= 60 ? 'Die abgeschnittene Achse übertreibt den Unterschied.' : 'So wirkt der Vergleich ehrlich.'}</Out></>;
}
function LogAxis() {
  const [l, s] = useState<'lin' | 'log'>('lin'), pts = Array.from({ length: 9 }, (_, i) => [i, 100 * 2 ** i] as [number, number]);
  return <><Seg label="Achse" opts={[['lin', 'Linear'], ['log', 'Logarithmisch']]} v={l} set={s} /><Chart h={230} f={{ k: 'line', x: { label: 'Stunden', min: 0, max: 8, ticks: [0, 2, 4, 6, 8] }, y: l === 'log' ? { label: 'Bakterien pro ml', log: true, min: 100, max: 100000 } : { label: 'Bakterien pro ml', min: 0, max: 26000, ticks: [0, 5000, 10000, 15000, 20000, 25000] }, series: [{ name: 'Bakterien', dots: true, pts }] }} /><Out>{l === 'lin' ? 'Verdopplung jede Stunde: Die Kurve wird immer steiler. Am Anfang ist kaum etwas zu erkennen.' : 'Gleiche Abstände bedeuten jetzt gleiche Faktoren. Exponentielles Wachstum wird zur Geraden.'}</Out></>;
}
const ANG: Partial<Record<TubeView, [number, number]>> = { vorne: [0, 0], rechts: [-90, 0], links: [90, 0], oben: [0, 90], unten: [0, -90], hinten: [180, 0] };
function Cube() {
  const [a, set] = useState<[number, number]>([-24, 16]), [seed, ss] = useState(5), t = useMemo(() => makeTubes(seed * 911, 1), [seed]), drag = useRef<{ x: number; y: number; a: [number, number] } | null>(null), [ref, W] = useWidth(300), size = Math.min(300, W);
  const map = ([x, y, z]: V3): V3 => { const p = a[0] * Math.PI / 180, q = a[1] * Math.PI / 180, x1 = x * Math.cos(p) + z * Math.sin(p), z1 = -x * Math.sin(p) + z * Math.cos(p); return [x1, y * Math.cos(q) - z1 * Math.sin(q), y * Math.sin(q) + z1 * Math.cos(q)]; };
  const hit = (Object.keys(ANG) as TubeView[]).find(k => ANG[k]![0] === a[0] && ANG[k]![1] === a[1]);
  const spin = (to: [number, number]) => { const from = a, t0 = performance.now(), f = (n: number) => { const k = Math.min(1, (n - t0) / 420), e = 1 - (1 - k) ** 3; set(k >= 1 ? to : [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  return <div ref={ref}><div class="cube" onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, a }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }} onPointerMove={e => { const d = drag.current; if (d) set([d.a[0] + (e.clientX - d.x) * .6, Math.max(-90, Math.min(90, d.a[1] + (e.clientY - d.y) * .6))]); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}><Canvas size={size} draw={(c, s) => drawTubes(c, s, t, map, TUBE, .27)} deps={[a, t]} label="Drehbarer Würfel mit Schlauch" /></div>
    <div class="chips">{(Object.keys(ANG) as TubeView[]).map(k => <button type="button" key={k} class={hit === k ? 'on' : ''} onClick={() => { play('tap'); spin(ANG[k]!); }}>{k}</button>)}</div><button type="button" class="link" onClick={() => { ss(seed + 1); }}>Anderer Schlauch</button></div>;
}
export const WIDGETS: Record<string, () => ComponentChildren> = { percent: Percent, ekin: Ekin, ohm: Ohm, lens: Lens, halflife: HalfLife, ph: Ph, meiosis: Meiosis, punnett: Punnett, codon: Codon, enzyme: Enzyme, ap: Ap, poiseuille: Pois, ppv: Ppv, bar: BarModel, chain: Chain, tracts: Tracts, signal: Signal, axis: AxisT, logaxis: LogAxis, cube: Cube };
