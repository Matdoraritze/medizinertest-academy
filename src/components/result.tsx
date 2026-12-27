import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { skillName } from '../content';
import { AREA } from '../core/areas';
import { analyseRound, TRAPS } from '../core/coach';
import { levelOf } from '../core/engine';
import { zeitfresser } from '../core/zeit';
import { clock, duration, fmt, pct } from '../lib/format';
import { fly } from '../lib/fx';
import { play } from '../lib/sound';
import { feierStufe, reduced } from '../state/settings';
import { gefuehlErgebnis } from '../core/gefuehle';
import { Muschel, REAKTION, reaktion, Zaehlen } from './feier';
import { hold, state, takeCards, useStore } from '../state/store';
import { KARTE } from '../core/album';
import { KartenBild } from './karten';
import type { WorldId } from './world';
import { Icon, Pearl, Star } from './icons';
import type { Outcome, Res } from './player';
import { Me } from './player';
import { inline } from './rich';
import { Stern } from './stern';
import { Schwarm } from './schwarm';
import { Solution, TaskView } from './task';
import { Bubbles, Count, Grow, Ring, Sheet } from './ui';
import { Waterline } from './world';

/** Liste aller Aufgaben einer Runde; Antippen zeigt Aufgabe und Lösung. */
export function TaskList({ rs, title = 'Alle Aufgaben' }: { rs: Res[]; title?: string }) {
  const [open, set] = useState<number | null>(null), [only, setOnly] = useState(rs.some(r => !r.ok));
  const list = rs.map((r, i) => ({ r, i })).filter(x => x.r.task), wrong = list.filter(x => !x.r.ok), show = only ? wrong : list, o = open === null ? null : rs[open];
  if (!list.length) return null;
  return <section class="card tl"><div class="row"><h2>{title}</h2>{wrong.length > 0 && wrong.length < list.length && <button type="button" class="link" onClick={() => setOnly(!only)}>{only ? `Alle ${list.length} zeigen` : 'Nur Fehler'}</button>}</div>
    <ul>{show.map(({ r, i }) => <li key={i}><button type="button" onClick={() => set(i)}><span class={`dot ${r.ok ? 'ok' : r.choice === null ? 'open' : 'no'}`}><Icon n={r.ok ? 'check' : r.choice === null ? 'minus' : 'x'} s={14} w={3.5} /></span><span class="tx"><b>{inline((r.task!.stem || r.task!.ask || '').split('\n')[0])}</b><small>{skillName(r.area, r.skill)}{r.choice === null ? ', nicht bearbeitet' : `, ${duration(r.secs)}`}</small></span><Icon n="chev" s={18} /></button></li>)}</ul>
    {o && <Sheet label="Lösung" onClose={() => set(null)}><div class="solv"><div class="solv-h"><h2>Lösung</h2><Stern id={o.task!.id} /></div><TaskView task={o.task!} choice={o.choice} solved bare={!!o.task!.look} /><div class={`solv-b ${o.ok ? 'ok' : 'no'}`}><Solution task={o.task!} choice={o.choice} /></div><button type="button" class="btn b-soft full" onClick={() => set(null)}>Schließen</button></div></Sheet>}
  </section>;
}
/** Nach der Simulation: welche Aufgaben die Zeit gekostet haben */
export function Zeitfresser({ rs }: { rs: Res[] }) {
  const [auf, set] = useState<Res | null>(null), f = zeitfresser(rs.filter(r => r.task)), m = f.liste.reduce((x, r) => Math.max(x, r.secs), 1);
  if (!f.liste.length) return rs.some(r => r.secs > 0) ? <section class="card zf"><h2>Zeitfresser</h2><p>Keine Aufgabe hat dich lange aufgehalten. Dein Takt stimmt.</p></section> : null;
  return <section class="card zf"><h2>Zeitfresser</h2><p class="zahl"><b>{clock(f.zuviel)}</b> min über dem Plan</p><p>{f.statt > 0 ? `In dieser Zeit hättest du etwa ${f.statt === 1 ? 'eine weitere Aufgabe' : `${f.statt} weitere Aufgaben`} geschafft. ` : ''}{f.n === 1 ? (f.umsonst ? 'Die Aufgabe war am Ende trotzdem falsch oder offen.' : 'Immerhin: Die Aufgabe war richtig.') : f.umsonst > 0 ? `${f.umsonst === 1 ? 'Eine der Aufgaben war' : `${f.umsonst} der Aufgaben waren`} am Ende trotzdem falsch oder offen.` : 'Immerhin: Alle diese Aufgaben waren richtig.'}</p>
    <ul>{f.liste.map(r => <li key={r.task!.id}><button type="button" onClick={() => { play('tap'); set(r); }}><span class={`dot ${r.ok ? 'ok' : r.choice === null ? 'open' : 'no'}`}><Icon n={r.ok ? 'check' : r.choice === null ? 'minus' : 'x'} s={14} w={3.5} /></span><span class="tx"><b>{inline((r.task!.stem || r.task!.ask || '').split('\n')[0])}</b><span class="zf-b" style={{ '--v': r.secs / m, '--p': r.budget / m } as Record<string, number>}><i /></span><small>{clock(r.secs)} min, geplant {clock(r.budget)}</small></span><Icon n="chev" s={18} /></button></li>)}</ul>
    <p class="mut sm">Der Strich im Balken ist die geplante Zeit. Dauert eine Aufgabe deutlich länger, markiere sie und geh weiter.</p>
    {auf && <Sheet label="Lösung" onClose={() => set(null)}><div class="solv"><div class="solv-h"><h2>Lösung</h2><Stern id={auf.task!.id} /></div><TaskView task={auf.task!} choice={auf.choice} solved bare={!!auf.task!.look} /><div class={`solv-b ${auf.ok ? 'ok' : 'no'}`}><Solution task={auf.task!} choice={auf.choice} /></div><button type="button" class="btn b-soft full" onClick={() => set(null)}>Schließen</button></div></Sheet>}</section>;
}
export function Stars({ n, big }: { n: number; big?: boolean }) {
  // Jeder verdiente Stern schlägt hörbar ein
  useEffect(() => { if (!big || !n || !feierStufe()) return; const ids = Array.from({ length: n }, (_, i) => setTimeout(() => play('star', 0, i * 4), 1360 + i * 340)); return () => ids.forEach(clearTimeout); }, []);
  return <div class={`stars ${big ? 'big' : ''}`} role="img" aria-label={`${n} von 3 Sternen`}>{[1, 2, 3].map(i => <Star key={i} on={i <= n} s={big ? (i === 2 ? 62 : 50) : 16} />)}</div>;
}

const DROPS: [number, number][] = [[-128, -92], [-92, -138], [-56, -112], [-24, -156], [22, -148], [58, -118], [96, -134], [130, -88], [-150, -40], [150, -46]];
/** Anzeige oben: Hierhin fliegen XP und Perlen, dann zählen Stufe und Perlen hoch */
function Wallet({ xp, pearls, go }: { xp: number; pearls: number; go: boolean }) {
  const p = state().p, [end] = useState(() => ({ xp: p.xp, pearls: p.pearls })), quick = reduced(), [gotX, setX] = useState(quick), [gotP, setP] = useState(quick), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (quick || !go) return; const root = box.current!.parentElement!, q = (s: string) => root.querySelector(s); const id = setTimeout(() => { fly(q('.r-xp'), q('.w-xp'), { n: xp > 0 ? Math.min(8, 3 + Math.floor(xp / 20)) : 1, cls: 'xpd', spread: 90, land: () => setX(true) }); if (pearls > 0) setTimeout(() => fly(q('.r-pe'), q('.w-pe'), { n: Math.min(8, Math.max(3, pearls)), spread: 80, land: () => setP(true) }), 260); else setP(true); }, feierStufe() < 2 ? 1500 : 1100); return () => clearTimeout(id); }, [go]);
  const at = Math.max(0, end.xp - (gotX ? 0 : xp)), l = levelOf(at);
  return <div class="wallet" ref={box}><span class="w-xp" aria-label={`Stufe ${levelOf(end.xp).level}`}><Ring v={l.into / l.need} size={42} w={4}><b>{l.level}</b></Ring><Count from={at} to={gotX ? end.xp : at} suf=" XP" /></span><span class="pearls w-pe" aria-label={`${fmt(end.pearls)} Perlen`}><Pearl s={20} /><Count from={Math.max(0, end.pearls - pearls)} to={gotP ? end.pearls : Math.max(0, end.pearls - pearls)} /></span></div>;
}

export function ResultView({ o, title, sub, stars, passed, need, xp, pearls, children, actions, record, hue, w = 'see', art, bereich }: { w?: WorldId; art?: ComponentChildren; o: Outcome; title: string; sub?: string; stars?: number; passed?: boolean; need?: number; xp: number; pearls?: number; children?: ComponentChildren; actions: ComponentChildren; record?: boolean; hue?: number; /** ganzer Bereich geschafft */ bereich?: boolean }) {
  const gef = gefuehlErgebnis({ share: o.share, n: o.results.length, passed, need, record, bereich, back: o.results.some(r => r.back) });
  const an = analyseRound({ results: o.results, share: o.share, passed }), tasks = o.results.filter(r => r.task), good = passed !== false, perfect = o.share >= .999;
  // Die Muschel wartet auf den Tipp; wer ruhig feiert, sieht den Inhalt sofort
  const stufe = feierStufe(), [auf, setAuf] = useState(stufe < 2 || !(xp || pearls)), getippt = useRef(false);
  const selten = good && perfect && o.results.length >= 5, art_ = reaktion(o.share, passed), [wahl] = useState(() => Math.floor(Math.random() * 3)), R = REAKTION[art_];
  // Neue Karten liegen mit in der Muschel
  const schwarm = stufe >= 2 && !art && o.results.length >= 3, [frei, setFrei] = useState(!schwarm);
  const S = useStore(), [karten, setKarten] = useState<string[]>([]);
  useEffect(() => { if (!auf) return; const ids = takeCards(); if (!ids.length) return; setKarten(k => [...k, ...ids]); play(`card${Math.max(...ids.map(i => KARTE[i].s))}` as 'card1'); }, [auf, S.party]);
  // Erst die Muschel, dann die großen Feiern
  useEffect(() => { if (auf) return; hold(true); return () => hold(false); }, [auf]);
  useEffect(() => { if (!selten || !stufe) return; const t = setTimeout(() => play('perfect'), 1500); return () => clearTimeout(t); }, []);
  return (
    <div class={`result ${good ? 'good' : 'again'} ${selten ? 'perfekt' : ''}`} style={hue !== undefined ? { '--h': hue } as Record<string, number> : undefined}>
      <div class="res-top" data-w={w}><Wallet xp={xp} pearls={pearls ?? 0} go={auf} />
        <div class="finale"><span class="sun" /><div class="fin-a">{!frei ? <span class="fin-platz" /> : art ?? <div class={`lz lz-${art_}${wahl}`}><Me mood={gef} size={184} /></div>}</div>{!art && frei && stufe > 0 && <p class="lz-say" aria-hidden="true">{R.say[wahl]}</p>}{art_ === 'trost' && !art && <span class="lz-herz" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} />)}</span>}{schwarm && <Schwarm text={`${Math.round(o.share * 100)} %`} satt={stufe === 3} onFrei={() => setFrei(true)} />}{good && frei && [0, 1].map(k => <span key={k} class={`drops ${k ? 'b' : ''}`} aria-hidden="true">{DROPS.map(([x, y], i) => <i key={i} style={{ '--x': `${k ? x * .7 : x}px`, '--y': `${k ? y * .45 : y}px`, '--d': `${i * .02}s` } as Record<string, string>} />)}</span>)}{selten && stufe > 0 && <span class="pf-gold" aria-hidden="true">{Array.from({ length: stufe === 3 ? 36 : 22 }, (_, i) => <i key={i} style={{ left: `${(i * 41 + 7) % 98}%`, animationDelay: `${.4 + (i * 37 % 150) / 100}s` }} />)}</span>}<Waterline />{stars !== undefined && good && frei && <Stars n={stars} big />}</div>
        <div class="res-tx">{good && <Bubbles n={14} burst />}<h1>{title}</h1>{sub && <p>{sub}</p>}{selten && <p class="tag gold">Alles richtig</p>}
        <div class="res-n"><div><Ring v={o.share} size={84} w={9}><b><Count to={Math.round(o.share * 100)} suf=" %" /></b></Ring><small>{need !== undefined ? `nötig: ${pct(need)}` : 'richtig'}</small></div>
          {auf ? <><div><b class="big r-xp">{getippt.current ? <Zaehlen to={xp} pre="+" ton /> : <Count to={xp} pre="+" />}</b><small>XP</small></div>{!!pearls && <div><b class="big r-pe"><Pearl s={24} /> {getippt.current ? <Zaehlen to={pearls} ab={12} ton /> : <Count to={pearls} />}</b><small>Perlen</small></div>}</>
            : <Muschel onOpen={() => { getippt.current = true; setAuf(true); }} />}
          {o.used !== undefined && <div><b class="big">{duration(o.used)}</b><small>gebraucht</small></div>}</div>
        {auf && karten.length > 0 && <><p class="neuk-h" role="status">{karten.length === 1 ? 'Neue Karte im Album' : `${karten.length} neue Karten im Album`}</p><ul class="neuk">{karten.slice(0, 3).map(id => <li key={id}><KartenBild id={id} /></li>)}</ul></>}
        {record && <span class="tag gold">Neuer persönlicher Rekord</span>}{o.timeout && <p class="tag">Die Zeit war um. Offene Aufgaben zählen als falsch.</p>}
      </div></div>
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
  return <section class="card"><h2>Nach Themen</h2><ul class="skt">{rows.map(r => <li key={r.k} style={{ '--h': AREA[r.a].hue } as Record<string, number>}><span>{r.n}</span><i><Grow v={r.ok / r.of} /></i><b>{r.ok}/{r.of}</b></li>)}</ul></section>;
}
