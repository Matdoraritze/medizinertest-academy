import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { skillName } from '../content';
import { AREA } from '../core/areas';
import { analyseRound, TRAPS } from '../core/coach';
import { duration, pct } from '../lib/format';
import { Icon, Pearl, Star } from './icons';
import type { Outcome, Res } from './player';
import { Me } from './player';
import { inline, plain } from './rich';
import { Solution, TaskView } from './task';
import { Bubbles, Count, Ring, Sheet } from './ui';

/** Liste aller Aufgaben einer Runde; Antippen zeigt Aufgabe und Lösung. */
export function TaskList({ rs, title = 'Alle Aufgaben' }: { rs: Res[]; title?: string }) {
  const [open, set] = useState<number | null>(null), [only, setOnly] = useState(rs.some(r => !r.ok));
  const list = rs.map((r, i) => ({ r, i })).filter(x => x.r.task), wrong = list.filter(x => !x.r.ok), show = only ? wrong : list, o = open === null ? null : rs[open];
  if (!list.length) return null;
  return <section class="card tl"><div class="row"><h2>{title}</h2>{wrong.length > 0 && wrong.length < list.length && <button type="button" class="link" onClick={() => setOnly(!only)}>{only ? `Alle ${list.length} zeigen` : 'Nur Fehler'}</button>}</div>
    <ul>{show.map(({ r, i }) => <li key={i}><button type="button" onClick={() => set(i)}><span class={`dot ${r.ok ? 'ok' : r.choice === null ? 'open' : 'no'}`}><Icon n={r.ok ? 'check' : r.choice === null ? 'minus' : 'x'} s={14} w={3.5} /></span><span class="tx"><b>{plain(r.task!.figure?.k === 'passage' ? r.task!.stem || r.task!.ask || '' : r.task!.stem || r.task!.ask || '')}</b><small>{skillName(r.area, r.skill)}{r.choice === null ? ' · nicht bearbeitet' : ` · ${duration(r.secs)}`}</small></span><Icon n="chev" s={18} /></button></li>)}</ul>
    {o && <Sheet label="Lösung" onClose={() => set(null)}><div class="solv"><TaskView task={o.task!} choice={o.choice} solved /><div class={`solv-b ${o.ok ? 'ok' : 'no'}`}><Solution task={o.task!} choice={o.choice} /></div><button type="button" class="btn b-soft full" onClick={() => set(null)}>Schließen</button></div></Sheet>}
  </section>;
}
export function Stars({ n, big }: { n: number; big?: boolean }) { return <div class={`stars ${big ? 'big' : ''}`} role="img" aria-label={`${n} von 3 Sternen`}>{[1, 2, 3].map(i => <Star key={i} on={i <= n} s={big ? (i === 2 ? 62 : 50) : 16} />)}</div>; }

export function ResultView({ o, title, sub, stars, passed, need, xp, pearls, children, actions, record, hue }: { o: Outcome; title: string; sub?: string; stars?: number; passed?: boolean; need?: number; xp: number; pearls?: number; children?: ComponentChildren; actions: ComponentChildren; record?: boolean; hue?: number }) {
  const an = analyseRound({ results: o.results, share: o.share, passed }), tasks = o.results.filter(r => r.task), good = passed !== false;
  return (
    <div class={`result ${good ? 'good' : 'again'}`} style={hue !== undefined ? { '--h': hue } as Record<string, number> : undefined}>
      <div class="res-top">{good && <Bubbles n={18} burst />}<Me mood={passed === false ? 'think' : o.share >= .999 ? 'wow' : 'happy'} size={150} />
        {stars !== undefined && good && <Stars n={stars} big />}<h1>{title}</h1>{sub && <p>{sub}</p>}
        <div class="res-n"><div><Ring v={o.share} size={84} w={9}><b><Count to={Math.round(o.share * 100)} suf=" %" /></b></Ring><small>{need !== undefined ? `nötig: ${pct(need)}` : 'richtig'}</small></div><div><b class="big"><Count to={xp} pre="+" /></b><small>XP</small></div>{!!pearls && <div><b class="big"><Pearl s={24} /> <Count to={pearls} /></b><small>Perlen</small></div>}{o.used !== undefined && <div><b class="big">{duration(o.used)}</b><small>gebraucht</small></div>}</div>
        {record && <span class="tag gold">Neuer persönlicher Rekord</span>}{o.timeout && <p class="tag">Die Zeit war um – offene Aufgaben zählen als falsch.</p>}
      </div>
      <div class="res-body">
        <div class="coach"><Me mood={an.msg.mood} size={62} /><p>{inline(an.msg.text)}</p></div>
        <div class="acts">{actions}</div>
        {children}
        {(an.traps.length > 0 || an.slow > 0) && <section class="card"><h2>Fehleranalyse</h2><ul class="ana">{an.traps.map(t => <li key={t.trap}><b>{TRAPS[t.trap].name}</b><span class="n">{t.n}×</span><p>{TRAPS[t.trap].what} {inline(TRAPS[t.trap].fix)}</p></li>)}{an.slow > 0 && <li><b>Über der Zeit</b><span class="n">{an.slow}×</span><p>{an.slow === 1 ? 'Bei einer Aufgabe' : `Bei ${an.slow} Aufgaben`} warst du deutlich langsamer als im Test vorgesehen.</p></li>}</ul></section>}
        {tasks.length > 0 && <SkillTable rs={o.results} />}
        <TaskList rs={o.results} />
      </div>
    </div>
  );
}
export function SkillTable({ rs }: { rs: Res[] }) {
  const m = new Map<string, Res[]>(); rs.forEach(r => { const k = `${r.area}|${r.skill}`; (m.get(k) ?? m.set(k, []).get(k)!).push(r); }); if (m.size < 2) return null;
  const rows = [...m].map(([k, v]) => { const [a, s] = k.split('|') as [Res['area'], string]; return { k, n: skillName(a, s), a, ok: v.filter(x => x.ok).length, of: v.length }; }).sort((x, y) => x.ok / x.of - y.ok / y.of);
  return <section class="card"><h2>Nach Themen</h2><ul class="skt">{rows.map(r => <li key={r.k} style={{ '--h': AREA[r.a].hue } as Record<string, number>}><span>{r.n}</span><i><em style={{ width: `${r.ok / r.of * 100}%` }} /></i><b>{r.ok}/{r.of}</b></li>)}</ul></section>;
}
