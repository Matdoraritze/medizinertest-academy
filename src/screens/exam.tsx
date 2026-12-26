import { useEffect, useRef, useState } from 'preact/hooks';
import { Chart } from '../components/chart';
import { AreaIcon, Icon } from '../components/icons';
import { Kopf } from '../components/kopf';
import { Clock, Persons } from '../components/memo';
import { Me, Pager, PlayBar, type Res } from '../components/player';
import { SkillTable, TaskList, Zeitfresser } from '../components/result';
import { useTakt } from '../components/takt';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Btn, Count, Head, Ring, Sheet, Switch } from '../components/ui';
import { AREA, EXAM_AREAS } from '../core/areas';
import { BREAK, breakStep } from '../core/examday';
import { TRAPS } from '../core/coach';
import { detectTrap } from '../core/engine';
import { EXAMS, PAPER, sectionTitle, sheetEnds, sheetSections, singleInfo, type Exam, type ExamInfo } from '../core/exam';
import { getTask, hasTask } from '../core/tasks';
import type { AreaId, Trap } from '../core/types';
import { longDate, shortDate } from '../lib/date';
import { clock, duration, pct } from '../lib/format';
import { useStage } from '../lib/ambient';
import { go } from '../lib/router';
import { kannWach, useWach } from '../lib/wach';
import { play } from '../lib/sound';
import { deleteExam, doneExams, examOf, finishExam, hold, openExam, saveExam, startExam, useStore } from '../state/store';
import { FinaleDoor } from './finale';
import { Gone } from './lesson';

const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
const FLOW: ([AreaId, number] | null)[] = [['natwi', 60], ['mednat', 50], ['quanti', 50], null, ['fakten', 6], ['text', 50], ['fakten', 7], ['diagramme', 50], ['arith', 25]];
export function ExamHub() {
  useStore(); const [more, setMore] = useState<'einzel' | 'ablauf' | null>(null), [ask, setAsk] = useState<ExamInfo | null>(null), oe = openExam(), done = doneExams().reverse();
  const [paper, setPaper] = useState(false), start = (i: ExamInfo) => { if (oe) deleteExam(oe.id); go(`/exam/run/${startExam(i.kind, i.area, paper && PAPER.includes(i.kind)).id}`); };
  const Row = ({ e }: { e: ExamInfo }) => <button type="button" class={`ex ${e.kind} ${e.kind === 'full' ? 'kopf-u' : ''}`} onClick={() => { setPaper(false); setAsk(e); }}><span><b>{e.title}</b><small>{e.sub}</small></span><span class="rt"><b>{dur(e.mins)}</b><small>{e.n} Aufgaben</small></span></button>;
  return <div class="page examp"><Kopf w="tief" cls="tief" title="Prüfung" sub="Wie am Testtag: laufende Uhr, keine Hilfe" licht={{ netz: .55, strahl: .8 }}><Row e={EXAMS[0]} /></Kopf>
    {oe && <section class="card resume"><Me mood="focus" size={84} /><div><h2>{oe.title} läuft noch</h2><p class="mut">{sectionTitle(oe.sections[oe.cur])}{!oe.intro && `, noch ${clock(oe.left)}`}</p><div class="btns"><Btn small to={`/exam/run/${oe.id}`}>Fortsetzen</Btn><Btn small kind="ghost" onClick={() => deleteExam(oe.id)}>Verwerfen</Btn></div></div></section>}
    <div class="exs-l">{EXAMS.slice(1).map(e => <Row key={e.kind} e={e} />)}</div>
    <FinaleDoor />
    <div class="alts exl">
      <a class="alt dayl" href="#/pruefungstag" data-w="see"><Icon n="flag" s={28} /><span><b>Prüfungstag</b><small>Checkliste, Zeitplan und Antwortbogen</small></span><Icon n="chev" s={18} /></a>
      <button type="button" class="alt ex-one" data-w="see" onClick={() => { play('tap'); setMore('einzel'); }}><Icon n="target" s={28} /><span><b>Einzelner Untertest</b><small>Ein Bereich mit echter Zeit</small></span><Icon n="chev" s={18} /></button>
      <button type="button" class="alt ex-flow" data-w="see" onClick={() => { play('tap'); setMore('ablauf'); }}><Icon n="clock" s={28} /><span><b>Ablauf des TMSnat</b><small>Reihenfolge und Dauer aller Teile</small></span><Icon n="chev" s={18} /></button></div>
    {done.length > 0 && <History list={done} />}
    {more === 'ablauf' && <Sheet label="Ablauf des TMSnat" onClose={() => setMore(null)}><h2>Ablauf des TMSnat</h2><p class="mut">Geplante Zusammensetzung, Stand 26.06.2026. 176 Aufgaben, 156 davon zählen.</p><ol class="flow">{FLOW.map((x, i) => x ? <li key={i} data-w={x[0]} style={{ '--w': x[1] } as Record<string, number>}><AreaIcon a={x[0]} s={20} /><span>{x[0] === 'fakten' ? (x[1] === 6 ? 'Fakten einprägen' : 'Fakten abrufen') : AREA[x[0]].name}</span><b>{x[1]} min</b></li> : <li key={i} class="pause"><span>Mittagspause</span><b>60 min</b></li>)}</ol><Btn full kind="soft" onClick={() => setMore(null)}>Schließen</Btn></Sheet>}
    {more === 'einzel' && <Sheet label="Einzelner Untertest" onClose={() => setMore(null)}><h2>Einzelner Untertest</h2><div class="alts singles">{EXAM_AREAS.map(a => <button type="button" class="alt" key={a.id} data-w={a.id} onClick={() => { setMore(null); setAsk(singleInfo(a.id)); }}><AreaIcon a={a.id} s={26} /><span><b>{a.name}</b></span><span class="mins">{a.mins + (a.id === 'fakten' ? 12 : 0)} min</span></button>)}</div></Sheet>}
    {ask && <Sheet label={ask.title} onClose={() => setAsk(null)}><span class="tag">{dur(ask.mins)}, {ask.n} Aufgaben</span><h2>{ask.title}</h2><p>{ask.sub}</p><ul class="facts"><li><Icon n="clock" /><span>Jeder Untertest hat seine eigene Uhr.</span></li><li><Icon n="lock" /><span>Keine Hilfe und kein Taschenrechner. Papier und Stift sind erlaubt.</span></li><li><Icon n="check" /><span>Es gibt keine Minuspunkte: im Zweifel raten.</span></li><li><Icon n="loop" /><span>Du kannst die App schließen und später weitermachen. Die Uhr hält dann an.</span></li>{kannWach() && <li><Icon n="sun" /><span>Der Bildschirm bleibt an, bis du fertig bist.</span></li>}</ul>{PAPER.includes(ask.kind) && <PaperRow on={paper} set={setPaper} />}{oe && <p class="warn">Deine laufende Simulation „{oe.title}“ wird dabei verworfen.</p>}<Btn full onClick={() => start(ask)}>Starten</Btn></Sheet>}</div>;
}
function History({ list }: { list: Exam[] }) {
  const real = list.filter(e => e.kind !== 'single' && e.kind !== 'check'), chk = real.length < 2, cmp = (chk ? list.filter(e => e.kind === 'check') : real).slice(0, 12).reverse(), [all, set] = useState(false);
  return <><h2 class="sec">Deine Ergebnisse</h2>{cmp.length >= 2 && <section class="card"><Chart hover h={210} f={{ k: 'line', title: chk ? 'Entwicklung deiner Standortchecks' : 'Entwicklung deiner Simulationen', x: { label: chk ? 'Standortcheck' : 'Simulation', min: 1, max: cmp.length, ticks: cmp.map((_, i) => i + 1), fmt: i => cmp[i - 1] ? shortDate(cmp[i - 1].day) : '' }, y: { label: 'Richtige Antworten (%)', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }, series: [{ name: 'Ergebnis', dots: true, pts: cmp.map((e, i) => [i + 1, Math.round(e.score!.share * 100)]) }] }} /></section>}
    <ul class="hist">{(all ? list : list.slice(0, 5)).map(e => <li key={e.id}><a href={`#/exam/result/${e.id}`}><Ring v={e.score!.share} size={48} w={5}><b>{Math.round(e.score!.share * 100)}</b></Ring><span><b>{e.title}</b><small>{longDate(e.day)} · {e.score!.ok} von {e.score!.n}</small></span><Icon n="chev" s={18} /></a></li>)}</ul>{list.length > 5 && !all && <button type="button" class="link c" onClick={() => set(true)}>Alle {list.length} anzeigen</button>}</>;
}

/* ── Durchführung ── */
export function ExamRun({ id }: { id: string }) {
  const init = examOf(id); if (!init) return <Gone text="Diese Simulation gibt es nicht mehr." to="/exam" />;
  return init.finished ? <Redirect to={`/exam/result/${id}`} /> : <Running e0={init} />;
}
const Redirect = ({ to }: { to: string }) => { useEffect(() => go(to, true), []); return null; };
export const PaperRow = ({ on, set }: { on: boolean; set: (v: boolean) => void }) => <div class="paper-r"><span><b>Auf Papier ankreuzen</b><small>Du markierst auf dem ausgedruckten Bogen und überträgst später.</small></span><Switch on={on} set={set} label="Auf Papier ankreuzen" /></div>;
/** Bogen in die App übertragen: ohne Uhr, denn am Testtag wird er eingesammelt */
function Transfer({ e, save, done }: { e: Exam; save: () => void; done: () => void }) {
  const secs = sheetSections(e), all = secs.flatMap(i => { const s = e.sections[i]; return s.kind === 'tasks' ? s.ids.map((_, j) => `${i}:${j}`) : []; }), open = all.filter(k => e.ans[k] === undefined).length, half = e.cur + 1 >= e.sections.length ? 'Simulation auswerten' : 'Zur Pause', [ask, setAsk] = useState(false);
  return <div class="play xfer"><header class="xf-h"><h1>Stift weglegen</h1><p>Übertrage jetzt deinen Bogen, genau so, wie er vor dir liegt. Die Uhr steht. Leere Zeilen bleiben leer.</p></header>
    <main class="play-main">{secs.map(i => { const s = e.sections[i]; return s.kind === 'tasks' && <section key={i} style={{ '--h': AREA[s.area].hue } as Record<string, number>}><h2><AreaIcon a={s.area} s={20} />{AREA[s.area].name}</h2><ol class="xf">{s.ids.map((id, j) => { const k = `${i}:${j}`; return <li key={k}><b>{j + 1}</b><div role="radiogroup" aria-label={`${AREA[s.area].short}, Aufgabe ${j + 1}`}>{getTask(id).options.map((_, o) => <button type="button" key={o} role="radio" aria-checked={e.ans[k] === o} class={e.ans[k] === o ? 'on' : ''} onClick={() => { if (e.ans[k] === o) delete e.ans[k]; else e.ans[k] = o; play('tap'); save(); }}>{'ABCDE'[o]}</button>)}</div></li>; })}</ol></section>; })}</main>
    <div class="dock"><Btn full onClick={() => (open ? setAsk(true) : done())}>{half}{open ? ` · ${open} leer` : ''}</Btn></div>
    {ask && <Sheet label="Leere Zeilen" onClose={() => setAsk(false)}><h2>{open} {open === 1 ? 'Zeile ist' : 'Zeilen sind'} leer</h2><p class="mut">Stehen sie auch auf dem Papier leer? Dann zählen sie als falsch, so wie am Testtag.</p><div class="stack"><Btn full onClick={() => setAsk(false)}>Weiter übertragen</Btn><Btn full kind="ghost" onClick={done}>{half}</Btn></div></Sheet>}</div>;
}
function Running({ e0 }: { e0: Exam }) {
  const ref = useRef<Exam>({ ...e0, ans: { ...e0.ans }, mark: { ...e0.mark }, time: { ...e0.time }, used: [...e0.used] }), e = ref.current, [, tick] = useState(0), [j, setJ] = useState(0), [quit, setQuit] = useState(false), [ask, setAsk] = useState(false), re = () => tick(x => x + 1), over = useRef(false);
  const s = e.sections[e.cur], key = `${e.cur}:${j}`, jr = useRef(key); jr.current = key;
  // Im echten Test ist es still
  useStage('aus'); useWach();
  const akt = s.kind === 'tasks' ? getTask(s.ids[Math.min(j, s.ids.length - 1)]) : null, spaet = useTakt(key, akt?.secs ?? 999, !!akt && !e.intro && !e.xfer && !quit, e.time[key] ?? 0);
  const save = () => { if (!over.current) saveExam({ ...ref.current }); };
  useEffect(() => { hold(true); const f = () => save(); addEventListener('pagehide', f); document.addEventListener('visibilitychange', f); return () => { hold(false); f(); removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', f); }; }, []);
  const next = () => { setAsk(false); setQuit(false); e.used[e.cur] = Math.round(s.secs - Math.max(0, e.left)); if (e.paper && !e.xfer && s.kind !== 'break' && sheetEnds(e)) { e.xfer = true; save(); re(); scrollTo(0, 0); return; } e.xfer = false; if (e.cur + 1 >= e.sections.length) { over.current = true; const d = finishExam(e); play('pass'); go(`/exam/result/${d.id}`, true); return; } e.cur++; e.left = e.sections[e.cur].secs; e.intro = e.sections[e.cur].kind !== 'break'; setJ(0); save(); re(); scrollTo(0, 0); };
  useEffect(() => {
    if (e.intro || e.xfer) return; let last = Date.now(), n = 0;
    const iv = setInterval(() => { const t = Date.now(), d = Math.min((t - last) / 1000, s.secs); last = t; e.left -= d; if (s.kind === 'tasks') e.time[jr.current] = (e.time[jr.current] ?? 0) + d; if (e.left <= 0) { clearInterval(iv); play('beep'); next(); return; } if (++n % 4 === 0) save(); re(); }, 250);
    return () => clearInterval(iv);
  }, [e.cur, e.intro, e.xfer]);
  const nr = e.sections.slice(0, e.cur + 1).filter(x => x.kind !== 'break').length, of = e.sections.filter(x => x.kind !== 'break').length;
  const out = () => { save(); go('/exam'); }, q = quit && <Sheet label="Pause" onClose={() => setQuit(false)}><div class="center"><Me mood="sleep" size={110} /><h2>Simulation unterbrechen?</h2><p class="mut">Alles ist gespeichert, die Uhr hält an. Am echten Testtag gibt es diese Möglichkeit nicht.</p></div><div class="stack"><Btn full onClick={() => setQuit(false)}>Weitermachen</Btn><Btn full kind="ghost" onClick={out}>Später fortsetzen</Btn></div></Sheet>;
  if (e.xfer) return <Transfer e={e} save={() => { save(); re(); }} done={next} />;
  if (e.intro) { const t = s.kind === 'tasks' ? AREA[s.area] : null, filler = e.kind === 'single' && s.kind === 'tasks' && s.area !== e.area; return <div class="intro" style={{ '--h': t?.hue ?? 350 } as Record<string, number>}><button type="button" class="round plain" aria-label="Unterbrechen" onClick={out}><Icon n="x" /></button><span class="sec-ic">{s.kind === 'persons' ? <AreaIcon a="fakten" s={54} /> : s.kind === 'tasks' && <AreaIcon a={s.area} s={54} />}</span><span class="tag">Teil {nr} von {of}</span><h1>{filler ? 'Störaufgaben' : sectionTitle(s)}</h1><p>{s.kind === 'persons' ? `${s.n} Personen in ${duration(s.secs)}. Notizen sind nicht erlaubt. Abgefragt wird später.` : filler ? 'Ein paar Rechenaufgaben zwischen Einprägen und Abfrage. Sie zählen nicht.' : s.kind === 'tasks' && `${s.ids.length} Aufgaben in ${duration(s.secs)}.${e.paper ? ' Markiere auf deinem Bogen.' : ''}`}</p><Btn full hue={t?.hue ?? 350} onClick={() => { e.intro = false; save(); re(); scrollTo(0, 0); }}>Uhr starten</Btn></div>; }
  if (s.kind === 'break') return <div class="intro"><button type="button" class="round plain" aria-label="Unterbrechen" onClick={() => setQuit(true)}><Icon n="x" /></button><Me mood="sleep" size={130} /><h1>Mittagspause</h1><Clock left={e.left} /><ol class="brk">{BREAK.map(([a, b, h, t], i) => <li key={h} class={i === breakStep(e.left, s.secs) ? 'on' : i < breakStep(e.left, s.secs) ? 'past' : ''}><span>{a}–{b} min</span><div><b>{h}</b>{i === breakStep(e.left, s.secs) && <small>{t}</small>}</div></li>)}</ol><Btn full kind="soft" onClick={next}>Pause beenden</Btn>{q}</div>;
  if (s.kind === 'persons') return <div class="play test"><PlayBar h="Fakten einprägen" v={(e.cur + 1 - e.left / s.secs) / e.sections.length} onQuit={() => setQuit(true)} /><main class="play-main"><Persons exam seed={s.seed} n={s.n} secs={s.secs} left={e.left} onDone={() => { }} /></main>{q}</div>;
  const tasks = s.ids.map(getTask), open = tasks.filter((_, i) => e.ans[`${e.cur}:${i}`] === undefined).length, label = e.cur + 1 >= e.sections.length ? 'Simulation abgeben' : 'Teil abgeben';
  return <div class="play test exam" style={{ '--h': AREA[s.area].hue } as Record<string, number>}><PlayBar h={AREA[s.area].name} v={e.paper ? (j + 1) / tasks.length : (tasks.length - open) / tasks.length} onQuit={() => setQuit(true)}><Clock left={e.left} /></PlayBar>
    <Pager spaet={spaet} tasks={tasks} cur={j} setCur={setJ} ans={tasks.map((_, i) => e.ans[`${e.cur}:${i}`])} choose={e.paper ? undefined : i => { e.ans[key] = i; save(); re(); }} mark={tasks.map((_, i) => !!e.mark[`${e.cur}:${i}`])} toggle={() => { e.mark[key] = !e.mark[key]; save(); re(); }} end={() => setAsk(true)} endLabel={label} />
    {ask && <Sheet label={label} onClose={() => setAsk(false)}><h2>{e.paper ? 'Alles auf dem Bogen?' : open ? `${open} ${open === 1 ? 'Aufgabe' : 'Aufgaben'} noch offen` : 'Alles beantwortet'}</h2><p class="mut">Noch {clock(e.left)} auf der Uhr. {e.paper ? 'Prüfe, ob in jeder Zeile genau eine Markierung steht. Zurück geht es nach dem Abgeben nicht.' : open ? 'Raten kostet nichts – fülle die Lücken.' : 'Nutze die Zeit für markierte Aufgaben. Zurück geht es nach dem Abgeben nicht.'}</p><div class="stack"><Btn full onClick={() => { setAsk(false); const i = tasks.findIndex((_, k) => (open && !e.paper ? e.ans[`${e.cur}:${k}`] === undefined : e.mark[`${e.cur}:${k}`])); if (i >= 0) setJ(i); }}>{open && !e.paper ? 'Zur offenen Aufgabe' : 'Noch einmal ansehen'}</Btn><Btn full kind="ghost" onClick={next}>{label}</Btn></div></Sheet>}{q}</div>;
}

/* ── Auswertung ── */
export function ExamResult({ id }: { id: string }) {
  useStore(); const e = examOf(id); if (!e?.finished || !e.score) return <Gone text="Zu dieser Simulation gibt es kein Ergebnis." to="/exam" />;
  const sc = e.score, before = doneExams().filter(x => x.kind === e.kind && x.area === e.area && x.started < e.started), prev = before[before.length - 1], diff = prev?.score ? Math.round((sc.share - prev.score.share) * 100) : null;
  const rs: Res[] = e.sections.flatMap((s, i) => (s.kind === 'tasks' && (e.kind !== 'single' || s.area === e.area) ? s.ids.filter(hasTask).map((tid, j) => { const t = getTask(tid), c = e.ans[`${i}:${j}`] ?? null, secs = e.time[`${i}:${j}`] ?? 0, ok = c === t.answer; return { task: t, choice: c, ok, secs, budget: t.secs, area: t.area, skill: t.skill, diff: t.diff, trap: c === null || ok ? undefined : detectTrap(t.options[c], secs, t.secs), points: ok ? 1 : 0, of: 1 }; }) : []));
  const by = [...sc.areas].sort((a, b) => b.ok / b.n - a.ok / a.n), top = by.filter(a => a.ok / a.n >= .6).slice(0, 2), low = by.filter(a => a.ok / a.n < .6).slice(-2).reverse(), traps = new Map<Trap, number>(); rs.forEach(r => r.trap && traps.set(r.trap, (traps.get(r.trap) ?? 0) + 1));
  const tl = [...traps].sort((a, b) => b[1] - a[1]).slice(0, 4), open = rs.filter(r => r.choice === null).length, used = sc.areas.reduce((s, a) => s + a.secs, 0), bud = sc.areas.reduce((s, a) => s + a.budget, 0);
  const pv = (a: AreaId) => { const x = prev?.score?.areas.find(z => z.area === a); return x ? x.ok / x.n : null; };
  return <div class="page exres"><Head title={e.title} sub={longDate(e.day)} back="/exam" />
    <section class="card sum"><Ring v={sc.share} size={150} w={14}><b><Count to={Math.round(sc.share * 100)} suf=" %" /></b><small>{sc.ok} von {sc.n}</small></Ring><div><h2>{sc.share >= .8 ? 'Herausragend' : sc.share >= .65 ? 'Sehr stark' : sc.share >= .5 ? 'Solide Basis' : 'Ein ehrlicher Startpunkt'}</h2>{diff !== null ? <p>{diff > 0 ? <><b class="g">+{diff} Prozentpunkte</b> gegenüber {shortDate(prev!.day)}</> : diff < 0 ? <><b class="b">−{-diff} Prozentpunkte</b> gegenüber {shortDate(prev!.day)}</> : `Gleichauf mit ${shortDate(prev!.day)}`}</p> : <p class="mut">Ab der zweiten Simulation dieser Art siehst du hier deine Entwicklung.</p>}<p class="mut">Zeit: {duration(used)} von {duration(bud)}{open ? ` · ${open} offen gelassen` : ''}</p></div></section>
    <section class="card"><h2>Untertests</h2><ul class="subs">{sc.areas.map(a => { const o = pv(a.area); return <li key={a.area} style={{ '--h': AREA[a.area].hue } as Record<string, number>}><AreaIcon a={a.area} s={22} /><div><div class="row"><b>{AREA[a.area].short}</b><span>{a.ok}/{a.n} · {pct(a.ok / a.n)}</span></div><div class="cmp"><i style={{ width: `${a.ok / a.n * 100}%` }} />{o !== null && <em style={{ left: `${o * 100}%` }} title={`Vorher ${pct(o)}`} />}</div><small>{duration(a.secs)} von {duration(a.budget)}{a.open ? ` · ${a.open} offen` : a.secs < a.budget * .75 && a.ok / a.n < .7 ? ' · du hattest noch viel Zeit übrig' : ''}</small></div></li>; })}</ul>{prev && <p class="mut sm">Der senkrechte Strich zeigt dein Ergebnis vom {shortDate(prev.day)}</p>}</section>
    {e.kind !== 'single' && (top.length > 0 || low.length > 0) && <div class="duo tl2">{top.length > 0 && <section class="card"><h2>Stärken</h2><ul class="plainl">{top.map(a => <li key={a.area}><Icon n="check" s={18} w={3} />{AREA[a.area].name}</li>)}</ul></section>}{low.length > 0 && <section class="card"><h2>Hier liegt dein Potenzial</h2><ul class="plainl">{low.map(a => <li key={a.area}><a class="link" href={`#/lernen/${a.area}`}>{AREA[a.area].name}</a></li>)}</ul></section>}</div>}
    {tl.length > 0 && <section class="card"><h2>Typische Denkfehler</h2><ul class="ana">{tl.map(([t, n]) => <li key={t}><b>{TRAPS[t].name}</b><span class="n">{n}×</span><p>{inline(TRAPS[t].fix)}</p></li>)}</ul></section>}
    <Zeitfresser rs={rs} />
    <SkillTable rs={rs} />
    <p class="mut sm fine">Im echten TMSnat werden die Rohpunkte je Aufgabengruppe nach dem Rasch-Modell umgerechnet und mit allen Teilnehmenden verglichen. Das geht hier nicht. Vergleiche dich deshalb mit dir selbst.</p>
    <TaskList rs={rs} /><div class="acts"><DayNext /></div></div>;
}
