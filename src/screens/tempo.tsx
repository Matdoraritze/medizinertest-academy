import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { Clock } from '../components/memo';
import { Me, PlayBar, Quit, type Res } from '../components/player';
import { TaskList } from '../components/result';
import { inline } from '../components/rich';
import { TaskView } from '../components/task';
import { Btn, Head } from '../components/ui';
import { TEMPO, TEMPO_OF, tempoReport, tempoRound, type TempoSet } from '../core/tempo';
import type { AreaId } from '../core/types';
import { clock, plural } from '../lib/format';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { drillDone, hold, recentTemplates, recordMany, state, useStore } from '../state/store';
import { DrillEnd } from './calc';

const hue = (h: number) => ({ '--h': h }) as Record<string, number>;
export function TempoHub() {
  const { p } = useStore();
  return <div class="page"><Head title="Tempotraining" sub="Lerne, was du liegen lässt" back="/training" />
    <p class="lead">Es gibt mehr Aufgaben, als du in der Zeit schaffst. Zwischen den leichten stecken Zeitfresser. Erkenne sie, überspringe sie und komm am Ende zurück.</p>
    <div class="kinds">{TEMPO.map(t => { const b = p.rec[`tempo:${t.id}`] ?? 0; return <section key={t.id} class="card kind" style={hue(t.hue)}><a href={`#/play/tempo/${t.id}`}><span class="ai">{t.id === 'mix' ? <Icon n="dice" s={24} /> : <AreaIcon a={t.id as AreaId} s={24} />}</span><span><b>{t.name}</b><small>{t.sub}</small></span>{b > 0 && <span class="tag">Rekord {b}</span>}<Icon n="chev" s={18} /></a></section>; })}</div>
    <section class="card"><h2>Die Drei-Blicke-Regel</h2><ol class="rules"><li><b>Erster Blick:</b> Weißt du sofort, wie es geht? Dann lösen.</li><li><b>Zweiter Blick:</b> Hast du nach einer halben Minute keinen Ansatz? Überspringen.</li><li><b>Letzter Blick:</b> Zum Schluss überall ein Kreuz setzen. Falsche Antworten kosten keine Punkte.</li></ol></section></div>;
}
export function TempoScreen({ id }: { id: string }) {
  const [n, setN] = useState(0), [on, setOn] = useState(false), t = TEMPO_OF[id];
  if (!t) { setTimeout(() => go('/tempo', true)); return null; }
  if (!on) return <div class="intro" style={hue(t.hue)}><button type="button" class="round plain" aria-label="Zurück" onClick={() => go('/tempo')}><Icon n="x" /></button><Me mood="focus" size={150} /><h1>{t.name}</h1><p>{t.sub}. Jede richtige Antwort zählt einen Punkt, egal wie schwer sie war.</p>{(state().p.rec[`tempo:${id}`] ?? 0) > 0 && <p class="tag gold">Dein Rekord: {state().p.rec[`tempo:${id}`]}</p>}<Btn full onClick={() => setOn(true)}>Los</Btn></div>;
  return <TempoRun key={n} set={t} again={() => setN(n + 1)} />;
}
function TempoRun({ set, again }: { set: TempoSet; again: () => void }) {
  const R = useMemo(() => tempoRound(set, recentTemplates()), []), N = R.tasks.length;
  const [cur, setCur] = useState(0), [ans, setAns] = useState<(number | undefined)[]>([]), [quit, setQuit] = useState(false), [end, setEnd] = useState<{ rs: Res[]; seen: boolean[]; used: number; xp: number; pearls: number; record: boolean } | null>(null), [, tick] = useState(0);
  const spent = useRef<number[]>(Array(N).fill(0)), seen = useRef<boolean[]>(Array(N).fill(false)), left = useRef(R.secs), over = useRef(false), live = useRef(ans); live.current = ans; seen.current[cur] = true;
  useEffect(() => { hold(true); return () => hold(false); }, []);
  const finish = () => {
    if (over.current) return; over.current = true; const a = live.current, done = R.tasks.map((t, i) => ({ t, i })).filter(x => a[x.i] !== undefined);
    const rec = recordMany(done.map(x => ({ task: x.t, choice: a[x.i]!, secs: Math.max(1, spent.current[x.i]), mode: 'tempo' as const }))), by = new Map(done.map((x, k) => [x.i, rec[k]]));
    const rs: Res[] = R.tasks.map((t, i) => ({ task: t, choice: a[i] ?? null, ok: !!by.get(i)?.ok, secs: spent.current[i], budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, trap: by.get(i)?.trap, points: by.get(i)?.ok ? 1 : 0, of: 1 })), pts = rs.filter(r => r.ok).length;
    const d = drillDone(`tempo:${set.id}`, pts, { xp: 10, n: 0, ok: 0, secs: 0 }); hold(false); play('pass'); setEnd({ rs, seen: seen.current.slice(), used: R.secs - Math.max(0, left.current), ...d, xp: d.xp + rec.reduce((s, r) => s + r.xp, 0) }); scrollTo(0, 0);
  };
  useEffect(() => {
    if (end) return; let last = Date.now();
    const id = setInterval(() => { const n = Date.now(), d = (n - last) / 1000; last = n; left.current -= d; spent.current[cur] += d; if (left.current <= 0) { clearInterval(id); finish(); } else tick(x => x + 1); }, 250);
    return () => { clearInterval(id); const d = (Date.now() - last) / 1000; if (d < 1) { spent.current[cur] += d; left.current -= d; } };
  }, [cur, !end]);
  if (end) return <TempoEnd set={set} e={end} total={R.secs} again={again} />;
  const t = R.tasks[cur], open = R.tasks.map((_, i) => i).filter(i => ans[i] === undefined && i !== cur), nx = open.find(i => i > cur) ?? open[0], has = ans[cur] !== undefined, ratio = spent.current[cur] / t.secs, trap = ratio > .95, goTo = (i?: number) => { if (i === undefined) finish(); else { play('tap'); setCur(i); scrollTo(0, 0); } };
  return <div class="play test tempo" style={hue(set.hue)}><PlayBar h="Tempotraining" v={Math.max(0, left.current) / R.secs} onQuit={() => setQuit(true)}><Clock left={Math.max(0, left.current)} /></PlayBar>
    <div class="strip-w"><div class="strip">{R.tasks.map((_, i) => <button type="button" key={i} class={`${ans[i] !== undefined ? 'a' : ''} ${i === cur ? 'c' : ''} ${ans[i] === undefined && seen.current[i] && i !== cur ? 's' : ''}`} aria-label={`Aufgabe ${i + 1}${ans[i] !== undefined ? ', beantwortet' : seen.current[i] ? ', übersprungen' : ''}`} aria-current={i === cur ? 'step' : undefined} onClick={() => goTo(i)}>{i + 1}</button>)}</div></div>
    <main class="play-main" key={cur}><div class={`pace ${trap ? 'hot' : ratio > .6 ? 'warm' : ''}`}><i><em style={{ width: `${Math.min(100, ratio * 100)}%` }} /></i><span>{trap ? 'Zeitfresser! Überspringen lohnt sich.' : `${clock(Math.max(0, t.secs - spent.current[cur]))} für diese Aufgabe`}</span></div>
      <TaskView task={t} choice={ans[cur] ?? null} choose={i => setAns(a => { const z = a.slice(); z[cur] = i; return z; })} /></main>
    <div class="dock two"><Btn full kind={trap && !has ? 'main' : 'soft'} onClick={() => goTo(nx)} disabled={has || nx === undefined}>Überspringen</Btn>{has || nx === undefined ? <Btn full onClick={() => goTo(nx)}>{nx === undefined ? 'Abgeben' : 'Weiter'}</Btn> : null}</div>
    {quit && <Quit onStay={() => setQuit(false)} onQuit={() => go('/tempo')} text="Diese Runde wird nicht gewertet." />}</div>;
}
function TempoEnd({ set, e, total, again }: { set: TempoSet; e: { rs: Res[]; seen: boolean[]; used: number; xp: number; pearls: number; record: boolean }; total: number; again: () => void }) {
  const r = tempoReport(e.rs.map((x, i) => ({ secs: x.secs, budget: x.budget, ok: x.ok, answered: x.choice !== null, seen: e.seen[i], diff: x.task!.diff })), total), top = Math.max(...e.rs.map(x => Math.max(x.secs, x.budget)), 1);
  return <DrillEnd hue={set.hue} title={`${r.points} von ${e.rs.length}`} sub={e.record ? 'So viele Punkte wie noch nie!' : `${clock(e.used)} von ${clock(total)} Minuten genutzt`} xp={e.xp} pearls={e.pearls} record={e.record} mood={r.mood === 'wow' || e.record ? 'wow' : r.mood === 'think' ? 'think' : 'happy'} stats={[[`${e.rs.filter(x => x.choice !== null).length}`, 'beantwortet'], [`${r.thieves.length}`, 'Zeitfresser']]} actions={<><Btn full onClick={again}>Noch einmal</Btn><Btn full kind="ghost" to="/tempo">Anderer Bereich</Btn></>}>
    <div class="coach"><Me mood={r.mood} size={62} /><p>{inline(r.text)}</p></div>
    <section class="card"><h2>Wohin deine Zeit ging</h2><p class="mut sm">Der Strich zeigt die Zeit, die der Test für die Aufgabe vorsieht.</p>
      <ul class="spent">{e.rs.map((x, i) => <li key={i} class={x.choice === null ? 'open' : x.ok ? 'ok' : 'no'}><b>{i + 1}</b><i><em style={{ width: `${x.secs / top * 100}%` }} /><s style={{ left: `${x.budget / top * 100}%` }} /></i><span>{e.seen[i] ? clock(Math.round(x.secs)) : 'nie gesehen'}</span><Icon n={x.choice === null ? 'minus' : x.ok ? 'check' : 'x'} s={16} w={3} /></li>)}</ul>
      {r.lost > 20 && <p>{plural(Math.round(r.lost), 'Sekunde', 'Sekunden')} steckten in Aufgaben, die am Ende keinen Punkt brachten.</p>}</section>
    <TaskList rs={e.rs} /></DrillEnd>;
}
