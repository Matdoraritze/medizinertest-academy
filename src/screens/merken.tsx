import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { Me, PlayBar, Practice, Quit, type Outcome } from '../components/player';
import { ResultView } from '../components/result';
import { inline } from '../components/rich';
import { Btn, Head, Seg, Sheet } from '../components/ui';
import { BFIELD, BRIDGES, ROUTES, type BField } from '../content/merken';
import { personTasks } from '../content/fakten';
import { makePalace, PALACE, PALACES, routeOf, SPRINT, SPRINT_PASS, type PalaceKind } from '../core/memo';
import { pickTasks } from '../core/tasks';
import type { Step } from '../core/types';
import { fmt, plural } from '../lib/format';
import { newSeed, Rng } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { useSwipe } from '../lib/swipe';
import { drillDone, hold, patch, state, useStore } from '../state/store';
import { DrillEnd } from './calc';

const hue = (h: number) => ({ '--h': h }) as Record<string, number>, H = 350;
export function MemoHub() {
  const { p } = useStore(), lv = p.rec.sprint ?? 0, [edit, setEdit] = useState(false), route = routeOf(p);
  return <div class="page"><Head title="Merktechniken" sub="Merken ist Übungssache, kein Talent" back="/training" />
    <section class="card pal" style={hue(H)}><div class="row"><h2>Dein Gedächtnispalast</h2><button type="button" class="link" onClick={() => setEdit(true)}>Orte{'\u00a0'}ändern</button></div>
      <p>Lege Dinge an Orten ab, die du blind kennst. Beim Erinnern gehst du den Weg im Kopf ab und sammelst sie wieder ein.</p>
      <ol class="stops">{route.map((s, i) => <li key={i}><b>{i + 1}</b>{s}</li>)}</ol>
      <div class="palk">{PALACES.map(k => { const b = p.rec[`palast:${k.id}`] ?? 0, of = k.id === 'patienten' ? 15 : 10; return <a key={k.id} href={`#/play/palast/${k.id}`}><span><b>{k.name}</b><small>{k.sub}</small></span>{b > 0 && <span class="tag">{b}/{of}</span>}<Icon n="chev" s={18} /></a>; })}</div></section>
    <section class="card kind" style={hue(H)}><a href="#/play/sprint"><span class="ai"><Icon n="bolt" s={24} /></span><span><b>Merk-Sprint</b><small>{lv >= SPRINT.length ? 'Alle Stufen geschafft' : `Stufe ${lv + 1}: ${SPRINT[lv].n} Personen, ${SPRINT[lv].per} s je Person`}</small></span><span class="tag">{lv}/{SPRINT.length}</span><Icon n="chev" s={18} /></a><div class="rungs">{SPRINT.map((_, i) => <i key={i} class={i < lv ? 'on' : ''} />)}</div></section>
    <section class="card kind" style={hue(75)}><a href="#/merken/bruecken"><span class="ai"><Icon n="bulb" s={24} /></span><span><b>Eselsbrücken</b><small>{plural(BRIDGES.length + p.memo.notes.length, 'Merksatz', 'Merksätze')} für Bio, Chemie, Physik und Mathe</small></span><Icon n="chev" s={18} /></a></section>
    <a class="alt" href="#/bilder" style={hue(205)}><span class="ai"><Icon n="palette" /></span><span><b>Merkbilder</b><small>Sechs Szenen, jeder Gegenstand ist ein Fakt</small></span><Icon n="chev" s={18} /></a>
    <a class="alt" href="#/lernen/fakten" style={hue(H)}><span class="ai"><Icon n="fakten" /></span><span><b>Fakten lernen</b><small>Der Untertest mit allen Lektionen</small></span><Icon n="chev" s={18} /></a>
    {edit && <RouteEdit onClose={() => setEdit(false)} />}</div>;
}
function RouteEdit({ onClose }: { onClose: () => void }) {
  const { p } = useStore(), [r, setR] = useState(() => routeOf(p)), dup = new Set(r.map(x => x.trim().toLowerCase())).size < 10 || r.some(x => !x.trim());
  return <Sheet label="Orte ändern" onClose={onClose}><h2>Deine zehn Orte</h2><p class="mut">Nimm einen Weg, den du jeden Tag gehst, und immer dieselbe Reihenfolge.</p>
    <div class="chips">{ROUTES.map(x => <button type="button" key={x.id} class={x.stops.every((s, i) => s === r[i]) ? 'on' : ''} onClick={() => setR(x.stops.slice())}>{x.name}</button>)}</div>
    <div class="redit">{r.map((s, i) => <label key={i}><span>{i + 1}</span><input value={s} maxLength={28} aria-label={`Ort ${i + 1}`} onInput={e => { const z = r.slice(); z[i] = e.currentTarget.value; setR(z); }} /></label>)}</div>
    {dup && <p class="warn">Jeder Ort braucht einen eigenen Namen.</p>}
    <Btn full disabled={dup} onClick={() => { patch({ memo: { ...p.memo, route: r.map(x => x.trim()) } }); onClose(); }}>Speichern</Btn></Sheet>;
}

export function PalaceScreen({ kind }: { kind: string }) {
  const [n, setN] = useState(0), k = PALACE[kind as PalaceKind];
  if (!k) { setTimeout(() => go('/merken', true)); return null; }
  return <PalaceRun key={n} kind={k.id} again={() => setN(n + 1)} />;
}
function PalaceRun({ kind, again }: { kind: PalaceKind; again: () => void }) {
  const K = PALACE[kind], P = useMemo(() => makePalace(kind, routeOf(state().p), newSeed()), []), [phase, setPhase] = useState<'intro' | 'walk' | 'gap' | 'recall'>('intro'), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [gone, setGone] = useState<number[]>([]), [quit, setQuit] = useState(false), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null);
  const hit = useRef<boolean[]>([]), t0 = useRef(Date.now()), walk = useRef(0), was = useRef(0), dir = i > was.current ? 'fwd' : i < was.current ? 'bwd' : '';
  useEffect(() => { hold(true); return () => hold(false); }, []); useEffect(() => { was.current = i; scrollTo(0, 0); }, [i, phase]);
  const N = P.places.length, M = P.recall.length, on = () => { play('bubble'); if (i + 1 < N) setI(i + 1); else { walk.current = (Date.now() - t0.current) / 1000; setI(0); setPhase('gap'); } };
  const swipe = useSwipe({ left: phase === 'walk' ? on : undefined, right: phase === 'walk' && i ? () => setI(i - 1) : undefined });
  const next = () => { setPick(null); if (i + 1 < M) { setI(i + 1); return; } const ok = hit.current.filter(Boolean).length, r = drillDone(`palast:${kind}`, ok, { xp: Math.round(ok * (kind === 'patienten' ? 1.5 : 2)), n: M, ok, secs: (Date.now() - t0.current) / 1000 }); hold(false); play('pass'); setEnd(r); };
  const choose = (o: number) => { if (pick !== null) return; const q = P.recall[i], ok = o === q.a; hit.current[i] = ok; play(ok ? 'right' : 'wrong'); setPick(o); if (K.n === 10) setGone(g => [...g, q.a]); if (ok) setTimeout(next, 480); };
  if (end) { const ok = hit.current.filter(Boolean).length, bad = [...new Set(P.recall.filter((_, k) => !hit.current[k]).map(q => q.at))]; return <DrillEnd hue={H} title={`${ok} von ${M}`} sub={ok === M ? 'Alles wiedergefunden. Dein Palast steht.' : ok >= M * .7 ? 'Das meiste stand noch da.' : 'Beim zweiten Rundgang wird es leichter.'} {...end} mood={ok === M ? 'wow' : 'happy'} stats={[[`${Math.round(walk.current / N)} s`, 'je Ort']]} actions={<><Btn full onClick={again}>Neue Runde</Btn><Btn full kind="ghost" to="/merken">Fertig</Btn></>}>
    {bad.length > 0 && <section class="card"><h2>Diese Bilder waren zu schwach</h2><p class="mut sm">Übertreibe stärker: größer, lauter, peinlicher.</p><ul class="ana">{bad.map(b => <li key={b}><b>{P.places[b].stop}</b><span class="n">{P.places[b].title}</span><p>{P.places[b].image ?? P.places[b].lines.join(', ')}</p></li>)}</ul></section>}
    <section class="card"><h2>So bleibt es länger</h2><p>Geh den Weg heute Abend noch einmal im Kopf ab, ohne nachzusehen. Einmal abrufen bringt mehr als fünfmal lesen.</p></section></DrillEnd>; }
  if (phase === 'intro') return <div class="intro" style={hue(H)}><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/merken')}><Icon n="x" /></button><Me mood="focus" size={150} /><h1>{K.name}</h1><p>{kind === 'bilder' ? 'Geh mit mir durch deine zehn Orte. An jedem passiert etwas Verrücktes. Schließe kurz die Augen und sieh es vor dir.' : kind === 'frei' ? 'Du siehst Ort und Gegenstand. Erfinde dazu ein Bild, das sich bewegt und übertreibt. Das erste, das dir einfällt, ist meist das beste.' : 'Fünf Patienten warten an fünf Orten. Baue aus Name, Beruf, Merkmal und Diagnose je eine kleine Szene.'}</p><Btn full onClick={() => { t0.current = Date.now(); setPhase('walk'); }}>Losgehen</Btn></div>;
  if (phase === 'gap') return <div class="intro" style={hue(H)}><Me mood="think" size={150} /><h1>Einmal im Kopf</h1><p>Schließe die Augen und geh den Weg noch einmal ab, ganz ohne Hilfe. Bleib an jedem Ort kurz stehen.</p><Btn full onClick={() => setPhase('recall')}>Ich bin durch</Btn><Btn full kind="ghost" onClick={() => setPhase('walk')}>Noch einmal ansehen</Btn></div>;
  const bar = <PlayBar h="Gedächtnispalast" v={(phase === 'walk' ? i : i + (pick !== null ? 1 : 0)) / (phase === 'walk' ? N : M)} onQuit={() => setQuit(true)}><span class="tag">{phase === 'walk' ? `${i + 1}/${N}` : `${hit.current.filter(Boolean).length} richtig`}</span></PlayBar>, q = quit && <Quit onStay={() => setQuit(false)} onQuit={() => go('/merken')} text="Der Rundgang beginnt dann von vorn." />;
  if (phase === 'walk') { const x = P.places[i]; return <div class="play palast" style={hue(H)}>{bar}<main class={`play-main ${dir}`} key={i} ref={swipe}><div class="stop"><small>Ort {i + 1}</small><h2>{x.stop}</h2></div><div class="scene"><Me mood={kind === 'bilder' ? 'wow' : 'focus'} size={104} /><h1>{x.title}</h1>{x.lines.length > 0 && <ul>{x.lines.map(l => <li key={l}>{l}</li>)}</ul>}<p>{x.image ?? (kind === 'frei' ? 'Was passiert hier? Sieh es, höre es, rieche es.' : 'Eine Szene, in der alles vorkommt. Der Name darf das Bild vorgeben.')}</p></div></main><div class="dock"><button type="button" class="round" aria-label="Zurück" disabled={!i} onClick={() => setI(i - 1)}><Icon n="left" /></button><Btn full onClick={on}>{i + 1 < N ? 'Weiter zum nächsten Ort' : 'Fertig eingeprägt'}</Btn></div>{q}</div>; }
  const c = P.recall[i], x = P.places[c.at];
  return <div class="play palast" style={hue(H)}>{bar}<main class="play-main" key={i}><div class="stop"><small>Ort {c.at + 1}</small><h2>{x.stop}</h2></div><p class="ask">{c.ask}</p><div class={`rchips ${K.n === 5 ? 'one' : ''}`}>{c.opts.map((o, k) => { const used = K.n === 10 && gone.includes(k) && !(pick !== null && k === c.a); return <button type="button" key={o} disabled={pick !== null || used} class={used ? 'gone' : pick === null ? '' : k === c.a ? 'ok' : k === pick ? 'no' : 'off'} onClick={() => choose(k)}>{o}</button>; })}</div>{pick !== null && pick !== c.a && <p class="cr-t" role="status">{x.image ?? `${x.title}: ${x.lines.join(', ')}`}</p>}</main>{pick !== null && pick !== c.a && <div class="dock"><Btn full onClick={next}>Weiter</Btn></div>}{q}</div>;
}

export function SprintScreen() {
  const [n, setN] = useState(0), [on, setOn] = useState(false), lv = Math.min(SPRINT.length - 1, state().p.rec.sprint ?? 0), L = SPRINT[lv];
  if (!on) return <div class="intro" style={hue(H)}><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/merken')}><Icon n="x" /></button><Me mood="focus" size={150} /><h1>Stufe {lv + 1}</h1><p>{L.n} Personen, {L.per} Sekunden je Person. Danach zwei Rechenaufgaben zur Ablenkung und dann die Fragen. {L.n === 15 && L.per === 24 ? 'Das ist genau das Tempo im Test.' : L.per < 24 ? 'Das ist schneller als im Test.' : ''}</p><p class="tag">Ab {Math.round(SPRINT_PASS * 100)} % geht es eine Stufe höher</p><Btn full onClick={() => setOn(true)}>Los</Btn></div>;
  return <SprintRun key={n} lv={lv} again={() => { setN(n + 1); setOn(false); }} />;
}
function SprintRun({ lv: start, again }: { lv: number; again: () => void }) {
  // Die Stufe dieser Runde bleibt fest, auch wenn der Rekord inzwischen gestiegen ist
  const lv = useRef(start).current, L = SPRINT[lv], [end, setEnd] = useState<{ o: Outcome; up: boolean; xp: number; pearls: number } | null>(null);
  const steps = useMemo<Step[]>(() => { const r = new Rng(newSeed()), seed = r.int(1, 9_000_000); return [{ t: 'persons', seed, n: L.n, secs: L.n * L.per }, ...pickTasks('arith', { diffs: [1, 1], r }).map(task => ({ t: 'task' as const, task, filler: true })), ...personTasks(seed, L.n, Math.min(12, L.n), r)]; }, []);
  if (!end) return <Practice hue={H} steps={steps} mode="free" onExit={() => go('/merken')} onDone={o => { const up = o.share >= SPRINT_PASS, r = drillDone('sprint', up ? lv + 1 : 0, { xp: up ? 15 : 5, n: 0, ok: 0, secs: 0 }); play(up ? 'pass' : 'fail'); setEnd({ o, up, xp: o.xp + r.xp, pearls: r.pearls }); scrollTo(0, 0); }} />;
  return <ResultView hue={H} w="fakten" o={end.o} passed={end.up} need={SPRINT_PASS} title={end.up ? lv + 1 >= SPRINT.length ? 'Ganz oben angekommen' : `Stufe ${lv + 1} geschafft` : 'Noch nicht ganz'} sub={end.up && lv + 1 < SPRINT.length ? `Als Nächstes: ${SPRINT[lv + 1].n} Personen, ${SPRINT[lv + 1].per} s je Person` : end.up ? 'Schneller und mehr als im echten Test.' : `Für die nächste Stufe brauchst du ${Math.round(SPRINT_PASS * 100)} %.`} xp={end.xp} pearls={end.pearls} actions={<><Btn full onClick={again}>{end.up && lv + 1 < SPRINT.length ? 'Nächste Stufe' : 'Noch einmal'}</Btn><Btn full kind="ghost" to="/merken">Fertig</Btn></>} />;
}

interface Card { id: string; f?: BField; ask: string; hook: string; body: string }
const cardsOf = (f: string): Card[] => { const own: Card[] = state().p.memo.notes.map(n => ({ id: n.id, ask: n.t, hook: n.b, body: '' })); return f === 'eigene' ? own : f === 'alle' ? [...own, ...BRIDGES] : BRIDGES.filter(b => b.f === f); };
export function BridgeQuiz({ f }: { f: string }) {
  const cards = useMemo(() => new Rng(newSeed()).shuffle(cardsOf(f)).slice(0, 12), []);
  if (!cards.length) { setTimeout(() => go('/merken/bruecken', true)); return null; }
  return <Quiz cards={cards} />;
}
export function Bridges() {
  const { p } = useStore(), [f, setF] = useState<BField | 'alle' | 'eigene'>('alle'), [add, setAdd] = useState(false), list = cardsOf(f);
  const del = (id: string) => patch({ memo: { ...p.memo, notes: p.memo.notes.filter(n => n.id !== id) } });
  return <div class="page"><Head title="Eselsbrücken" sub="Kurze Sätze gegen lange Leitungen" back="/merken" />
    <Seg label="Fach" opts={[['alle', 'Alle'], ...(['bio', 'chemie', 'physik', 'mathe'] as const).map(k => [k, k === 'bio' ? 'Bio' : BFIELD[k][0]] as [BField, string]), ['eigene', 'Eigene']]} v={f} set={setF} />
    <div class="bracts"><Btn full disabled={!list.length} to={list.length ? `/play/bruecken/${f}` : undefined}>Abfragen lassen</Btn><Btn full kind="soft" onClick={() => setAdd(true)}>Eigene anlegen</Btn></div>
    {f === 'eigene' && !list.length && <div class="lexno"><Me mood="happy" size={110} /><p>Die besten Eselsbrücken sind die, die du selbst erfindest. Leg deine erste an.</p></div>}
    <ul class="brs">{list.map(b => <li key={b.id} class="card" style={hue(b.f ? BFIELD[b.f][1] : 190)}><small>{b.ask}</small><h2>{b.hook}</h2>{b.body && <p>{inline(b.body)}</p>}<div class="row"><span class="tag">{b.f ? BFIELD[b.f][0] : 'Eigene'}</span>{!b.f && <button type="button" class="link" onClick={() => del(b.id)}>Löschen</button>}</div></li>)}</ul>
    {add && <AddNote onClose={() => setAdd(false)} />}</div>;
}
function AddNote({ onClose }: { onClose: () => void }) {
  const [t, setT] = useState(''), [b, setB] = useState(''), ok = t.trim().length > 1 && b.trim().length > 1, { p } = state();
  return <Sheet label="Eigene Eselsbrücke" onClose={onClose}><h2>Eigene Eselsbrücke</h2><label class="field"><span>Was willst du dir merken?</span><input value={t} maxLength={90} placeholder="z. B. Reihenfolge der Darmabschnitte" onInput={e => setT(e.currentTarget.value)} /></label><label class="field"><span>Deine Eselsbrücke</span><input value={b} maxLength={160} placeholder="z. B. Du jagst ihn: Duodenum, Jejunum, Ileum" onInput={e => setB(e.currentTarget.value)} /></label><Btn full disabled={!ok} onClick={() => { patch({ memo: { ...p.memo, notes: [{ id: `n${Date.now().toString(36)}`, t: t.trim(), b: b.trim() }, ...p.memo.notes].slice(0, 200) } }); play('bubble'); onClose(); }}>Speichern</Btn></Sheet>;
}
function Quiz({ cards }: { cards: Card[] }) {
  const [q, setQ] = useState(cards), [open, setOpen] = useState(false), first = useRef(new Map<string, boolean>()), t0 = useRef(Date.now()), [end, setEnd] = useState<{ xp: number; pearls: number; record: boolean } | null>(null), n = cards.length, left = q.length;
  useEffect(() => { hold(true); return () => hold(false); }, []);
  const ans = (ok: boolean) => { const c = q[0]; if (!first.current.has(c.id)) first.current.set(c.id, ok); play(ok ? 'right' : 'tap'); const z = ok ? q.slice(1) : [...q.slice(1), c]; setOpen(false); if (z.length) { setQ(z); scrollTo(0, 0); } else { const k = [...first.current.values()].filter(Boolean).length; setEnd(drillDone('bruecken', k, { xp: n, n, ok: k, secs: Math.min(900, (Date.now() - t0.current) / 1000) })); hold(false); play('pass'); } };
  if (end) { const k = [...first.current.values()].filter(Boolean).length; return <DrillEnd hue={75} title={`${k} von ${n}`} sub="auf Anhieb gewusst. Den Rest hast du jetzt auch gesehen." {...end} stats={[]} actions={<Btn full to="/merken/bruecken">Fertig</Btn>} />; }
  const c = q[0], h = c.f ? BFIELD[c.f][1] : 190;
  return <div class="play brq" style={hue(h)}><PlayBar h="Eselsbrücken" v={(n - left) / n} onQuit={() => go('/merken/bruecken')}><span class="tag">noch {fmt(left)}</span></PlayBar><main class="play-main" key={`${c.id}${open}`}><div class={`flip ${open ? 'open' : ''}`}><small>{c.f ? BFIELD[c.f][0] : 'Eigene'}</small><h1>{c.ask}</h1>{open ? <div class="fl-a"><h2>{c.hook}</h2>{c.body && <p>{inline(c.body)}</p>}</div> : <p class="mut">Erst selbst beantworten, dann auflösen.</p>}</div></main><div class="dock two">{open ? <><Btn full kind="soft" onClick={() => ans(false)}>Noch einmal</Btn><Btn full onClick={() => ans(true)}>Wusste ich</Btn></> : <Btn full onClick={() => { play('bubble'); setOpen(true); }}>Auflösen</Btn>}</div></div>;
}
