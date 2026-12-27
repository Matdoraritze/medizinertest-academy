import { useEffect, useRef, useState } from 'preact/hooks';
import { Buehne, kann3d, vorschau } from '../components/buehne';
import { Icon } from '../components/icons';
import { PlayBar, Quit, useZeigen } from '../components/player';
import { FachZeile } from '../components/fachtext';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Btn, Head, Seg, Switch } from '../components/ui';
import { MODELL, MODELLE, type Frage, type Modell, type Teil } from '../core/modelle';
import { fmt } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { drillDone, hold, useStore } from '../state/store';
import { DrillEnd } from './calc';
import { Gone } from './lesson';

const Kein3d = () => <p class="card mut">Dein Browser kann hier keine 3D-Bilder zeichnen. Die Erklärungen zu allen Teilen findest du trotzdem unten.</p>;
function Thumb({ m }: { m: Modell }) {
  const [src, set] = useState('');
  useEffect(() => { let weg = false; const t = setTimeout(() => { if (!weg) set(vorschau(m.id)); }, 30 + MODELLE.indexOf(m) * 60); return () => { weg = true; clearTimeout(t); }; }, [m.id]);
  return <span class="bl-th md-th" data-w={m.w} aria-hidden="true">{src ? <img src={src} alt="" /> : <Icon n="cube" s={34} />}</span>;
}
export function Modelle() {
  const { p } = useStore();
  return <div class="page"><Head title="3D-Modelle" back="/bibliothek" sub="Zum Drehen, Aufschneiden und Abfragen" />
    <div class="bilds">{MODELLE.map(m => { const best = p.rec[`modell:${m.id}`]; return <a key={m.id} class="bildl" href={`#/modelle/${m.id}`} onClick={() => play('tap')}><Thumb m={m} /><b>{m.title}</b><small>{m.sub}</small>{best !== undefined && <span class="bl-s">Bestes Ergebnis {fmt(best)} %</span>}</a>; })}</div></div>;
}

/** Diese Modelle lassen sich in ihre Teile zerlegen */
const kannAus = (m: Modell, tab: string) => m.id === 'herz' || m.id === 'auge' || (m.id === 'niere' && tab === 'n');
/** Bühne samt Schaltern: Aufschneiden, volle Atomgröße oder zwei Moleküle nebeneinander */
function Schau({ m, tab, sel, onPick, cut, setCut, raum, setRaum, aus = 0, setAus }: { m: Modell; tab: string; sel: string | null; onPick?: (t: string | null) => void; cut: number; setCut?: (n: number) => void; raum?: boolean; setRaum?: (b: boolean) => void; aus?: number; setAus?: (n: number) => void }) {
  return <div class="md-s" data-w={m.w}>{m.paar ? <div class="md-p"><Buehne m={m} tab="l" sel={sel} onPick={onPick} label="L-Alanin" unten="L-Alanin" /><Buehne m={m} tab="d" sel={sel} onPick={onPick} label="D-Alanin" unten="D-Alanin" /></div>
    : <Buehne m={m} tab={tab} raum={raum} sel={sel} onPick={onPick} cut={m.cut === undefined ? undefined : cut} aus={aus} label={m.title} />}
    {setCut && m.cut !== undefined && <label class="slider md-c"><span><b>Aufschneiden</b></span><input type="range" min={0} max={100} value={Math.round(cut * 100)} aria-valuetext={cut < .02 ? 'geschlossen' : cut > .98 ? 'ganz offen' : `${Math.round(cut * 100)} Prozent offen`} style={{ '--p': `${cut * 100}%` } as Record<string, string>} onInput={e => setCut(+e.currentTarget.value / 100)} /></label>}
    {setAus && <div class="md-c md-a"><button type="button" class="round" aria-label={aus > .5 ? 'Teile zusammensetzen' : 'Teile auseinanderziehen'} onClick={() => { play(aus > .5 ? 'zusammen' : 'weit'); setAus(aus > .5 ? 0 : 1); }}><Icon n={aus > .5 ? 'stapel' : 'streu'} s={22} /></button><label class="slider"><span><b>Auseinander</b></span><input type="range" min={0} max={100} value={Math.round(aus * 100)} aria-valuetext={aus < .02 ? 'zusammen' : aus > .98 ? 'ganz auseinander' : `${Math.round(aus * 100)} Prozent auseinander`} style={{ '--p': `${aus * 100}%` } as Record<string, string>} onInput={e => setAus(+e.currentTarget.value / 100)} /></label></div>}
    {setRaum && m.raum && <div class="row md-c"><span><b>Atome in voller Größe</b></span><Switch on={!!raum} set={setRaum} label="Atome in voller Größe zeigen" /></div>}</div>;
}
export function ModellScreen({ id }: { id: string }) {
  const m = MODELL[id], [tab, setTab] = useState(m?.tabs[0].id ?? ''), [sel, setSel] = useState<string | null>(null), [cut, setCut] = useState(m?.cut ?? 1), [raum, setRaum] = useState(false), [aus, setAus] = useState(0), [seen, see] = useState<Set<string>>(new Set()), da = kann3d();
  if (!m) return <Gone text="Dieses Modell gibt es nicht." to="/modelle" />;
  const teile = m.tabs.find(t => t.id === tab)!.teile, at = teile.findIndex(t => t.id === sel), n = teile.length;
  const pick = (k: string | null) => { const t = teile.find(x => x.id === k); if (k && !t) return; if (t) { play('bubble'); see(new Set([...seen, t.id])); // Innere Teile sind nur aufgeschnitten zu sehen
      const o = t.o; if (o !== undefined && Math.abs(o - cut) > .5 && aus < .5) setCut(o); if (raum && (t.id === 'ep' || t.id === 'pi')) setRaum(false); } setSel(t?.id ?? null); };
  const t: Teil | undefined = teile[at];
  return <div class="page bildp mdp" data-w={m.w}><Head title={m.title} back="/modelle" sub={m.sub} />
    <div class="bild-g"><div class="md-l">{m.tabs.length > 1 && <Seg label={m.raum ? 'Molekül' : 'Ansicht'} v={tab} set={k => { setTab(k); setSel(null); }} opts={m.tabs.map(x => [x.id, inline(x.label)])} />}
      {da ? <Schau m={m} tab={tab} sel={sel} onPick={pick} cut={cut} setCut={setCut} aus={kannAus(m, tab) ? aus : 0} setAus={kannAus(m, tab) ? setAus : undefined} raum={raum} setRaum={b => { setRaum(b); if (b && (sel === 'ep' || sel === 'pi')) setSel(null); }} /> : <Kein3d />}</div>
      <div class="bild-t" aria-live="polite">{t ? <div key={tab + t.id}><h2>{t.n}</h2><p><FachZeile t={t.t} titel={t.n} /></p></div> : <div><p><FachZeile t={m.intro} titel={m.title} /></p><p class="mut">{da ? 'Tippe auf ein Teil oder blättere durch.' : 'Blättere durch die Teile.'}</p></div>}
        <div class="bild-b"><button type="button" class="round" aria-label="Voriges Teil" disabled={at < 1} onClick={() => pick(teile[at - 1].id)}><Icon n="left" s={22} /></button><span>{t ? `${at + 1} von ${n}` : `${n} Teile`}</span><button type="button" class="round" aria-label="Nächstes Teil" disabled={at === n - 1} onClick={() => pick(teile[at + 1].id)}><Icon n="right" s={22} /></button></div></div></div>
    <Btn full kind={seen.size >= Math.min(4, n) ? undefined : 'soft'} to={`/play/modell/${id}`}>{seen.size >= Math.min(4, n) ? 'Jetzt abfragen' : 'Direkt abfragen'}</Btn></div>;
}

export function ModellQuizScreen({ id }: { id: string }) {
  const [n, set] = useState(0), m = MODELL[id];
  if (!m) return <Gone text="Dieses Modell gibt es nicht." to="/modelle" />;
  return <Quiz key={n} m={m} again={() => set(n + 1)} />;
}
interface Ask { f: Frage; q: string; opts: string[]; ex: string; right: number; at: string | null }
/** Fragen mischen und die Antworten dazu bauen */
export function modellQuiz(m: Modell, rng: Rng, mit3d: boolean): Ask[] {
  return rng.shuffle(m.fragen.filter(f => mit3d || f.k === 'frage')).map(f => {
    const teile = m.tabs.find(t => t.id === f.tab)!.teile;
    if (f.k === 'frage') { const o = rng.shuffle([0, 1, 2, 3]); return { f, q: f.q, opts: o.map(i => f.opts[i]), ex: f.ex, right: o.indexOf(0), at: f.teil ?? null }; }
    const t = teile.find(x => x.id === f.teil)!, name = (k: string) => (k[0] === '=' ? k.slice(1) : teile.find(x => x.id === k)!.n), rest = f.opts ? f.opts.map(name) : rng.shuffle(teile.filter(x => x.id !== t.id)).slice(0, 3).map(x => x.n), opts = rng.shuffle([t.n, ...rest]);
    return { f, q: 'Welches Teil ist hervorgehoben?', opts, ex: t.t, right: opts.indexOf(t.n), at: t.id };
  });
}
function Quiz({ m, again }: { m: Modell; again: () => void }) {
  const da = kann3d(), [list] = useState(() => modellQuiz(m, new Rng(newSeed()), da)), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [good, setGood] = useState(0), [bad, setBad] = useState<Ask[]>([]), [quit, setQuit] = useState(false), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), t0 = useRef(Date.now());
  useEffect(() => { hold(true); return () => hold(false); }, []); useEffect(() => scrollTo(0, 0), [i]);
  const a = list[i], ok = pick === a.right, tab = a.f.tab, cut = a.at === 'lv' ? 1 : m.tabs.find(t => t.id === tab)!.teile.find(t => t.id === a.at)?.o ?? m.cut ?? 0;
  const choose = (k: number) => { if (pick !== null) return; const r = k === a.right; play(r ? 'right' : 'wrong'); if (r) setGood(good + 1); else setBad([...bad, a]); setPick(k); };
  const next = () => { if (i + 1 < list.length) { setPick(null); setI(i + 1); return; } const r = drillDone(`modell:${m.id}`, Math.round(good / list.length * 100), { xp: good * 3, n: list.length, ok: good, secs: Math.min(900, (Date.now() - t0.current) / 1000) }); hold(false); play(good / list.length >= .8 ? 'pass' : 'pearl'); setEnd(r); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (quit || pick === null || end || e.key !== 'Enter' || (e.target as HTMLElement).closest('button')) return; next(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  useZeigen(pick !== null);
  if (end) return <DrillEnd hue={205} title={`${good} von ${list.length}`} sub={good === list.length ? 'Du kennst dieses Modell von allen Seiten.' : good / list.length >= .6 ? 'Gut. Schau dir die offenen Stellen noch einmal am Modell an.' : 'Nimm dir das Modell noch einmal in Ruhe vor, dann klappt es.'} {...end} mood={good / list.length >= .8 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" to={m.practice}>{m.label}</Btn><Btn full kind="ghost" onClick={again}>Noch einmal</Btn></>}>
    {bad.length > 0 && <section class="card"><h2>Hier lohnt ein zweiter Blick</h2><ul class="ana">{bad.map((x, k) => <li key={k}><b>{inline(x.f.k === 'teil' ? x.opts[x.right] : x.q)}</b>{x.f.k === 'frage' && <span class="n">{inline(x.opts[x.right])}</span>}<p>{inline(x.ex)}</p></li>)}</ul></section>}</DrillEnd>;
  return <div class="play bildq mdq" data-w={m.w}><PlayBar h={`Modell ${m.title}`} v={(i + (pick === null ? 0 : 1)) / list.length} onQuit={() => (i ? setQuit(true) : go(`/modelle/${m.id}`))}><span class="tag">{m.title}</span></PlayBar>
    <main class="play-main">{da && <Schau m={m} tab={tab} sel={a.f.k === 'teil' || pick !== null ? a.at : null} cut={cut} />}
      <div class="fwd" key={i}><h2 class="bq">{inline(a.q)}</h2>
      <div class="opts">{a.opts.map((o, k) => (pick === null || k === a.right || k === pick) && <button type="button" key={k} disabled={pick !== null} class={`opt ${pick === null ? '' : k === a.right ? 'ok' : 'no'}`} onClick={() => choose(k)}><span class="ol">{pick !== null && k === a.right ? <Icon n="check" s={18} w={3} /> : pick === k ? <Icon n="x" s={18} w={3} /> : 'ABCD'[k]}</span><span class="ot">{inline(o)}</span></button>)}</div>
      {pick !== null && <div class={`bild-a ${ok ? 'ok' : 'no'}`} role="status"><b>{ok ? 'Richtig' : 'Nicht ganz'}</b><p>{inline(a.ex)}</p></div>}</div></main>
    <div class="dock">{pick === null ? <p class="mut ctr">Wähle eine Antwort. Das Modell kannst du dabei drehen.</p> : <Btn full onClick={next}>{i + 1 < list.length ? 'Weiter' : 'Auswerten'}</Btn>}</div>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={() => go(`/modelle/${m.id}`)} text="Diese Abfrage zählt dann nicht." />}</div>;
}
