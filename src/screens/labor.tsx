import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { Versuch as Teilchen } from '../components/labor';
import { Erbgang, Stromkreis, Symbol, Wurf } from '../components/labor-2';
import { PlayBar, Quit, useZeigen } from '../components/player';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Btn, Head, Seg, Switch } from '../components/ui';
import { AUFTRAEGE, gas, GAS, ggw, GGW, LABORE, OSM, osm, STOFF, type Auftrag, type GasS, type GgwS, type LaborId, type OsmS, type Stoff } from '../core/labor';
import { anteile, ERB, GANG, geno, SCHALT, STROM, strom, type ErbS, type Gang, type Schaltung, type StromS } from '../core/labor2';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { drillDone, hold, useStore } from '../state/store';
import { DrillEnd } from './calc';
import { Gone } from './lesson';

type State = GasS | OsmS | GgwS | StromS | ErbS;
const start: Record<LaborId, State> = { gas: GAS, osmose: OSM, gleichgewicht: GGW, strom: STROM, erbgang: ERB };
const Versuch = ({ id, s, live, label }: { id: LaborId; s: State; live: (v: Record<string, number>) => void; label: string }) => (id === 'strom' ? <Stromkreis s={s as StromS} label={label} /> : id === 'erbgang' ? <Erbgang s={s as ErbS} label={label} /> : <Teilchen id={id} s={s as GasS} live={live} label={label} />);
const Regler = ({ label, v, min, max, step = 1, show, set, off }: { label: string; v: number; min: number; max: number; step?: number; show: string; set: (n: number) => void; off?: boolean }) => <label class="slider"><span><b>{label}</b><output>{show}</output></span><input type="range" min={min} max={max} step={step} value={v} disabled={off} aria-label={label} aria-valuetext={show} style={{ '--p': `${(v - min) / (max - min) * 100}%` } as Record<string, string>} onInput={e => set(+e.currentTarget.value)} /></label>;
const grad = (T: number) => `${fmt(T)} K (${fmt(T - 273)} °C)`;

/** Zeichen im Stammbaum. In der Runde fehlt der Punkt, solange nichts aufgedeckt ist. */
const Legende = ({ e }: { e: ErbS }) => <p class="eg-k">{([['Frau', false, false, false], ['Mann', true, false, false], ['krank', null, true, false], ...(e.gang !== 'dom' && (!e.baum || e.auf) ? [['trägt es', null, false, true]] : [])] as [string, boolean | null, boolean, boolean][]).map(([n, m, k, t]) => <span key={n}><svg viewBox="0 0 20 20" aria-hidden="true"><Symbol x={10} y={10} r={6.6} mann={m} k={k} t={t} /></svg>{n}</span>)}</p>;
/** Messwerte unter dem Versuch: das, was sich ergibt, groß und in Worten */
function Messung({ id, s, l }: { id: LaborId; s: State; l: Record<string, number> }) {
  if (id === 'gas') { const g = gas(s as GasS); return <dl class="lab-m"><div class={g.fest === 'V' ? 'on' : ''}><dt>Druck</dt><dd>{fmt(Math.round(g.p))} kPa</dd></div><div class={g.fest === 'p' ? 'on' : ''}><dt>Volumen</dt><dd>{fmt(+g.V.toFixed(1))} l</dd></div></dl>; }
  if (id === 'osmose') { const z = osm(s as OsmS), v = l.v ?? 1; return <dl class="lab-m"><div class="on"><dt>Die Lösung ist</dt><dd>{z.tonus}</dd></div><div><dt>Volumen der Zelle</dt><dd>{v < 0 ? 'geplatzt' : `${fmt(Math.round(v * 100))} %`}</dd></div></dl>; }
  if (id === 'strom') { const e = strom(s as StromS); return <dl class="lab-m"><div class="on"><dt>Strom aus der Batterie</dt><dd>{fmt(+e.I.toFixed(2))} A</dd></div><div><dt>Gesamtwiderstand</dt><dd>{Number.isFinite(e.R) ? `${fmt(+e.R.toFixed(1))} Ω` : 'unterbrochen'}</dd></div></dl>; }
  if (id === 'erbgang') { const e = s as ErbS, a = anteile(e), pc = (n: number) => `${fmt(n * 100)} %`; return <>{!e.baum && !e.zu && <dl class="lab-m">{e.gang === 'x' ? <><div class="on"><dt>Söhne krank</dt><dd>{pc(a.sohn)}</dd></div><div><dt>Töchter krank</dt><dd>{pc(a.tochter)}</dd></div></> : <><div class="on"><dt>Kinder krank</dt><dd>{pc(a.krank)}</dd></div>{e.gang === 'rez' && <div><dt>tragen es verdeckt</dt><dd>{pc(a.traegt)}</dd></div>}</>}</dl>}<Legende e={e} /></>; }
  const z = ggw(s as GgwS), r = l.hin ? Math.max(l.hin, l.her) : 1; return <><dl class="lab-m"><div class="on"><dt>NO<sub>2</sub></dt><dd>{fmt(+(l.mono ?? z.mono).toFixed(2))} mol</dd></div><div><dt>N<sub>2</sub>O<sub>4</sub></dt><dd>{fmt(+(l.dim ?? z.dim).toFixed(2))} mol</dd></div></dl>
    <ul class="lab-r" aria-hidden="true"><li><span>Hinreaktion</span><i style={{ '--v': (l.hin ?? 1) / r } as Record<string, number>} /></li><li><span>Rückreaktion</span><i style={{ '--v': (l.her ?? 1) / r } as Record<string, number>} /></li></ul></>;
}
const Hinweis = ({ id, s }: { id: LaborId; s: State }) => id === 'gas' ? <p class="lab-h">Es gilt p · V = n · R · T. Heiße Teilchen sind orange und schnell, jeder Stoß gegen die Wand leuchtet auf.</p>
  : id === 'osmose' ? <p class="lab-h">{inline(STOFF[(s as OsmS).stoff].satz)} Außen: <b>{fmt(osm(s as OsmS).osmol)} mosmol/l</b>, innen 300 mosmol/l.</p>
  : id === 'strom' ? <p class="lab-h">{SCHALT[(s as StromS).art].satz} Je schneller die Punkte wandern, desto stärker der Strom.</p>
  : id === 'erbgang' ? <><p class="lab-h">{inline(GANG[(s as ErbS).gang].satz)}</p><Wurf s={s as ErbS} /></>
  : <p class="lab-h">N<sub>2</sub>O<sub>4</sub> ⇌ 2 NO<sub>2</sub>. Die Spaltung nimmt Wärme auf. Unten siehst du den Verlauf der NO<sub>2</sub>-Menge.</p>;

function Steuer({ id, s, set }: { id: LaborId; s: State; set: (s: State) => void }) {
  if (id === 'gas') { const g = s as GasS, r = gas(g), up = (o: Partial<GasS>) => set({ ...g, ...o }); return <><Seg label="Was bleibt fest?" v={g.fest} set={fest => up(fest === 'p' ? { fest, p: Math.round(Math.min(250, Math.max(100, r.p)) / 5) * 5 } : { fest, V: Math.round(Math.min(56, Math.max(8, r.V))) })} opts={[['V', 'Kolben fest'], ['p', 'Kolben beweglich']]} />
    {g.fest === 'V' ? <Regler label="Volumen" v={g.V} min={8} max={56} show={`${fmt(g.V)} l`} set={V => up({ V })} /> : <Regler label="Druck" v={g.p} min={100} max={250} step={5} show={`${fmt(g.p)} kPa`} set={p => up({ p })} />}
    <Regler label="Temperatur" v={g.T} min={200} max={450} step={1} show={grad(g.T)} set={T => up({ T })} /><Regler label="Stoffmenge" v={g.n} min={.5} max={1.5} step={.1} show={`${fmt(g.n)} mol`} set={n => up({ n: +n.toFixed(1) })} /></>; }
  if (id === 'osmose') { const o = s as OsmS; return <><Seg label="Gelöster Stoff" v={o.stoff} set={(stoff: Stoff) => set({ stoff, c: stoff === 'salz' ? 150 : 300 })} opts={(Object.keys(STOFF) as Stoff[]).map(k => [k, STOFF[k].n])} /><Regler label="Konzentration außen" v={o.c} min={0} max={o.stoff === 'salz' ? 300 : 600} step={10} show={`${fmt(o.c)} mmol/l`} set={c => set({ ...o, c })} /></>; }
  if (id === 'strom') { const g = s as StromS, up = (o: Partial<StromS>) => set({ ...g, ...o }), n = SCHALT[g.art].lampen; return <><Seg label="Schaltung" v={g.art} set={art => up({ art, raus: false })} opts={(Object.keys(SCHALT) as Schaltung[]).map(k => [k, SCHALT[k].n])} /><Regler label="Spannung" v={g.U} min={2} max={24} show={`${fmt(g.U)} V`} set={U => up({ U })} />
    {g.R.slice(0, n).map((r, i) => <Regler key={i} label={n > 1 ? `Lampe ${i + 1}` : 'Lampe'} v={r} min={10} max={60} step={5} show={`${r} Ω`} set={v => up({ R: g.R.map((x, k) => (k === i ? v : x)) as StromS['R'] })} />)}{n > 1 && <div class="row lab-k"><b>Lampe 2 herausdrehen</b><Switch on={g.raus} set={raus => up({ raus })} label="Lampe 2 herausdrehen" /></div>}</>; }
  if (id === 'erbgang') { const g = s as ErbS, up = (o: Partial<ErbS>) => set({ ...g, ...o }), op = (mann: boolean): [number, ReturnType<typeof inline>][] => (mann && g.gang === 'x' ? [0, 1] : [0, 1, 2]).map(n => [n, inline(geno(g.gang, n, mann))]); return <><Seg label="Erbgang" v={g.gang} set={gang => up({ gang, m: 1, v: gang === 'rez' ? 1 : 0 })} opts={(Object.keys(GANG) as Gang[]).map(k => [k, GANG[k].n])} /><div class="eg-e"><div><p class="lab">Mutter</p><Seg label="Mutter" v={g.m} set={m => up({ m })} opts={op(false)} /></div><div><p class="lab">Vater</p><Seg label="Vater" v={g.v} set={v => up({ v })} opts={op(true)} /></div></div></>; }
  const g = s as GgwS, up = (o: Partial<GgwS>) => set({ ...g, ...o }); return <><Regler label="Temperatur" v={g.T} min={280} max={370} show={grad(g.T)} set={T => up({ T })} /><Regler label="Volumen" v={g.V} min={10} max={50} show={`${fmt(g.V)} l`} set={V => up({ V })} />
    <div class="row lab-k"><b>Katalysator</b><Switch on={g.kat} set={kat => up({ kat })} label="Katalysator zugeben" /></div><Btn full small kind="soft" onClick={() => up({ plus: g.plus ? 0 : 1 })}>{g.plus ? 'Von vorn beginnen' : <span>1 mol NO<sub>2</sub> zugeben</span>}</Btn></>;
}
const sagt = (id: LaborId) => ({ gas: 'Gasteilchen in einem Zylinder mit Kolben', osmose: 'Rotes Blutkörperchen in einer Lösung, umgeben von Wasser und gelösten Teilchen', gleichgewicht: 'Teilchen von N2O4 und NO2 in einem Kasten, darunter der Verlauf der NO2-Menge', strom: 'Schaltplan mit Batterie und Lampen', erbgang: 'Eltern und Kreuzungsquadrat oder Stammbaum' })[id];

export function Labor({ id = 'gas' }: { id?: string }) {
  const L = LABORE.find(l => l.id === id), { p } = useStore(), [s, set] = useState<State>(start[(L?.id ?? 'gas')]), [l, live] = useState<Record<string, number>>({});
  if (!L) return <Gone text="Diesen Versuch gibt es nicht." to="/labor" />;
  const best = p.rec[`labor:${L.id}`], n = AUFTRAEGE[L.id].length;
  return <div class="page labo" data-w="konz"><Head title={L.title} back="/ausprobieren" sub={L.sub} />
    <div class="lab-g"><div class="lab-l"><Versuch id={L.id} s={s} live={live} label={sagt(L.id)} /><Messung id={L.id} s={s} l={l} /></div><div class="lab-c"><Steuer id={L.id} s={s} set={set} /><Hinweis id={L.id} s={s} /></div></div>
    <Btn full to={`/play/labor/${L.id}`}>{n} Vorhersagen testen</Btn>{best !== undefined && <p class="mut ctr">Bestes Ergebnis {fmt(best)} %</p>}</div>;
}

export function LaborRunde({ id }: { id: string }) {
  const [n, set] = useState(0), L = LABORE.find(l => l.id === id);
  if (!L) return <Gone text="Diesen Versuch gibt es nicht." to="/labor" />;
  return <Lauf key={n} L={L} again={() => set(n + 1)} />;
}
/** Vorhersagen, zusehen, verstehen. Die Antwort wird erst nach dem Versuch bewertet. */
function Lauf({ L, again }: { L: typeof LABORE[number]; again: () => void }) {
  const [list] = useState(() => { const r = new Rng(newSeed()); return (r.shuffle([...AUFTRAEGE[L.id]]) as Auftrag<State>[]).map(a => ({ a, o: r.shuffle([0, 1, 2, 3]) })); }), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [da, setDa] = useState(false), [good, setGood] = useState(0), [bad, setBad] = useState<Auftrag<State>[]>([]), [quit, setQuit] = useState(false), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), [l, live] = useState<Record<string, number>>({}), t0 = useRef(Date.now()), warte = useRef(0);
  const { a, o } = list[i], ok = pick === 0;
  useEffect(() => { hold(true); return () => { hold(false); clearTimeout(warte.current); }; }, []); useEffect(() => scrollTo(0, 0), [i]);
  const jetzt = pick === null ? (L.id === 'erbgang' ? { ...a.von as ErbS, zu: true } : a.von) : a.zu;
  const choose = (k: number) => { if (pick !== null) return; play('tap'); setPick(k); warte.current = window.setTimeout(() => { setDa(true); play(k === 0 ? 'right' : 'wrong'); if (k === 0) setGood(g => g + 1); else setBad(b => [...b, a]); }, reduced() ? 60 : L.id === 'gas' || L.id === 'strom' ? 1500 : L.id === 'erbgang' ? 500 : 2600); };
  const next = () => { if (i + 1 < list.length) { setPick(null); setDa(false); live({}); setI(i + 1); return; } const r = drillDone(`labor:${L.id}`, Math.round(good / list.length * 100), { xp: good * 3, n: list.length, ok: good, secs: Math.min(900, (Date.now() - t0.current) / 1000) }); hold(false); play(good / list.length >= .8 ? 'pass' : 'pearl'); setEnd(r); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (quit || !da || end || e.key !== 'Enter' || (e.target as HTMLElement).closest('button')) return; next(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  useZeigen(da);
  if (end) return <DrillEnd hue={205} title={`${good} von ${list.length}`} sub={good === list.length ? 'Du sagst voraus, was geschieht. Genau darum geht es.' : 'Stell die offenen Fälle im Labor selbst nach, dann bleiben sie hängen.'} {...end} mood={good / list.length >= .8 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" to={L.practice}>{L.label}</Btn><Btn full kind="ghost" onClick={again}>Noch einmal</Btn></>}>
    {bad.length > 0 && <section class="card"><h2>Hier lohnt ein zweiter Blick</h2><ul class="ana">{bad.map((x, k) => <li key={k}><b>{inline(x.q)}</b><span class="n">{inline(x.opts[0])}</span><p>{inline(x.ex)}</p></li>)}</ul></section>}</DrillEnd>;
  return <div class="play bildq labo labq" data-w="konz"><PlayBar h={`Labor: ${L.title}`} v={(i + (da ? 1 : 0)) / list.length} onQuit={() => (i ? setQuit(true) : go(`/labor/${L.id}`))}><span class="tag">{L.n}</span></PlayBar>
    <main class="play-main" key={i}><Versuch id={L.id} s={jetzt} live={live} label={sagt(L.id)} /><Messung id={L.id} s={jetzt} l={l} />
      <h2 class="bq">{inline(a.q)}</h2>
      <div class="opts">{o.map((k, n) => (!da || k === 0 || k === pick) && <button type="button" key={k} disabled={pick !== null} class={`opt ${!da ? (pick === k ? 'sel' : '') : k === 0 ? 'ok' : 'no'}`} onClick={() => choose(k)}><span class="ol">{da && k === 0 ? <Icon n="check" s={18} w={3} /> : da && pick === k ? <Icon n="x" s={18} w={3} /> : 'ABCD'[n]}</span><span class="ot">{inline(a.opts[k])}</span></button>)}</div>
      {da && <div class={`bild-a ${ok ? 'ok' : 'no'}`} role="status"><b>{ok ? 'Gut vorhergesagt' : 'Der Versuch zeigt etwas anderes'}</b><p>{inline(a.ex)}</p></div>}</main>
    <div class="dock">{!da ? <p class="mut ctr">{pick === null ? 'Was sagst du voraus?' : L.id === 'erbgang' ? 'Gleich siehst du die Auflösung.' : 'Der Versuch läuft. Schau genau hin.'}</p> : <Btn full onClick={next}>{i + 1 < list.length ? 'Weiter' : 'Auswerten'}</Btn>}</div>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={() => go(`/labor/${L.id}`)} text="Diese Runde zählt dann nicht." />}</div>;
}
