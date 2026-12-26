import { useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { Bar, Btn, Head, Sheet } from '../components/ui';
import { AREA, EXAM_AREAS } from '../core/areas';
import { AT_HOME, BREAK, CHECK_N, CHECKS, DATES, dayPlan, focusOf, hm, RULES, stateOf } from '../core/examday';
import { examFolder } from '../core/sheet';
import { diffDays, longDate, weekday } from '../lib/date';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { saveText } from '../state/backup';
import { deleteExam, openExam, patch, startExam, today, useStore } from '../state/store';
import { PaperRow } from './exam';

const ARRIVE = [510, 525, 540, 555, 570], TRAVEL = [10, 20, 30, 45, 60, 90, 120];
export function ExamDay() {
  const { p } = useStore(), t = today(), left = p.exam ? diffDays(t, p.exam) : null, f = focusOf(left), arrive = ARRIVE.includes(p.rec['tag:an']) ? p.rec['tag:an'] : 525, travel = TRAVEL.includes(p.rec['tag:weg']) ? p.rec['tag:weg'] : 45, plan = dayPlan(arrive, travel);
  const known = new Set(CHECKS.flatMap(g => g.items.map(c => c.id))), done = p.check.filter(c => known.has(c)), [ask, setAsk] = useState(false), [paper, setPaper] = useState(true), [msg, setMsg] = useState(''), oe = openExam(), full = done.length === CHECK_N;
  const set = (k: 'tag:an' | 'tag:weg', v: number) => patch({ rec: { ...p.rec, [k]: v } });
  const toggle = (id: string) => { const on = done.includes(id); play(on ? 'tap' : 'right'); patch({ check: on ? done.filter(c => c !== id) : [...done, id] }); };
  const print = async () => { setMsg(''); try { const n = await saveText('pruefungstag-antwortbogen.pdf', examFolder(plan, p.exam ? `${weekday(p.exam)}, ${longDate(p.exam)}` : ''), 'application/pdf'); if (n) setMsg('Gespeichert. Öffne die Datei und drucke sie auf A4 aus.'); } catch (e) { setMsg((e as Error).message); } };
  const start = () => { if (oe) deleteExam(oe.id); go(`/exam/run/${startExam('full', undefined, paper).id}`); };
  const Row = ({ from, to, name }: { from: string; to?: string; name: string }) => { const s = stateOf(t, from, to); return <li class={s}><span><b>{name}</b><small>{to ? `${longDate(from)} bis ${longDate(to)}` : `${weekday(from)}, ${longDate(from)}`}</small></span><em>{s === 'kommt' ? `in ${diffDays(t, from)} ${diffDays(t, from) === 1 ? 'Tag' : 'Tagen'}` : s === 'läuft' ? (to ? 'läuft' : 'heute') : 'vorbei'}</em></li>; };
  return <div class="page dayp"><Head title="Prüfungstag" sub={left !== null && left > 0 ? `Noch ${left} ${left === 1 ? 'Tag' : 'Tage'}` : left === 0 ? 'Heute' : 'Alles für den großen Tag'} back="/exam" />
    <section class="day-hero"><h2>{f.h}</h2><p>{f.t}</p><Btn full kind="white" onClick={() => setAsk(true)}>Voller Probelauf <span class="mins">6 h mit Pause</span></Btn></section>

    <section class="card"><h2>Termine</h2><ul class="dates"><Row from={DATES.from} to={DATES.to} name="Anmeldung" />{DATES.days.map((d, i) => <Row key={d} from={d} name={`Testtag ${i + 1}`} />)}<Row from={DATES.result} name="Ergebnisse" /></ul>
      <p class="lab">Dein Testtag</p><div class="chips">{DATES.days.map(d => <button type="button" key={d} class={p.exam === d ? 'on' : ''} aria-pressed={p.exam === d} onClick={() => { play('tap'); patch({ exam: d }); }}>{weekday(d)}, {longDate(d)}</button>)}</div>
      <p class="mut sm">Stand Dezember 2026. Verbindlich sind <a class="link" href="https://www.tms-info.org/" target="_blank" rel="noopener">tms-info.org</a> und deine Einladung.</p></section>

    <section class="card"><div class="row"><h2>Checkliste</h2><b>{done.length} / {CHECK_N}</b></div><Bar v={done.length / CHECK_N} label="Checkliste" />{full && <p class="g-line">Alles bereit. Du kannst dich ganz auf die Aufgaben konzentrieren.</p>}
      {CHECKS.map(g => <div key={g.title}><p class="lab">{g.title}</p><ul class="checks">{g.items.map(c => { const on = done.includes(c.id); return <li key={c.id}><button type="button" role="checkbox" aria-checked={on} class={on ? 'on' : ''} onClick={() => toggle(c.id)}><i>{on && <Icon n="check" s={18} w={3.4} />}</i><span><b>{c.t}</b><small>{c.d}</small></span></button></li>; })}</ul></div>)}
      <p class="lab">Darf nicht an den Platz</p><ul class="nogo">{AT_HOME.map(x => <li key={x}><Icon n="x" s={15} w={3} />{x}</li>)}</ul></section>

    <section class="card"><h2>Zeitplan</h2><div class="tsel"><label class="field"><span>Ankunft</span><select value={arrive} onChange={e => set('tag:an', +e.currentTarget.value)}>{ARRIVE.map(x => <option key={x} value={x}>{hm(x)} Uhr</option>)}</select></label><label class="field"><span>Dein Weg</span><select value={travel} onChange={e => set('tag:weg', +e.currentTarget.value)}>{TRAVEL.map(x => <option key={x} value={x}>{x} min</option>)}</select></label></div>
      <ol class="tline">{plan.map((s, i) => <li key={i} class={s.kind} style={s.area ? { '--h': AREA[s.area].hue } as Record<string, number> : undefined}><time>{hm(s.at)}</time><i>{s.area && <AreaIcon a={s.area} s={16} />}</i><div><b>{s.title}</b><small>{s.sub}</small></div></li>)}</ol><p class="mut sm">Gerechnet mit reiner Testzeit ab 10 Uhr. Einweisung, Austeilen und Einsammeln kommen dazu, die genauen Zeiten stehen in deiner Einladung.</p></section>

    <section class="card"><h2>Deine 60 Minuten Pause</h2><ol class="brk full">{BREAK.map(([a, b, h, x]) => <li key={h}><span>{a}–{b} min</span><div><b>{h}</b><small>{x}</small></div></li>)}</ol><a class="link" href="#/atmen">Atemübung für zwischendurch</a></section>

    <section class="card prn"><div class="sheets" aria-hidden="true">{[0, 1].map(k => <i key={k}>{Array.from({ length: 24 }, (_, i) => <u key={i} class={(i * 7 + k * 5) % 11 < 3 ? 'x' : ''} />)}</i>)}</div><div><h2>Antwortbogen zum Ausdrucken</h2><p class="mut">Zwei Bögen wie am Testtag, dazu deine Checkliste und dein Zeitplan. Ein selbst gestalteter Übungsbogen, kein offizielles Dokument.</p><Btn onClick={() => void print()}>PDF speichern</Btn>{msg && <p class="mut sm" role="status">{msg}</p>}</div></section>

    <section class="card"><h2>So zählt es am Ende</h2><ul class="rules">{RULES.map(r => <li key={r}><Icon n="check" s={18} w={3} /><span>{r}</span></li>)}</ul></section>
    {ask && <Sheet label="Voller Probelauf" onClose={() => setAsk(false)}><span class="tag">5 h netto · {EXAM_AREAS.reduce((s, a) => s + a.n, 0)} Aufgaben</span><h2>Voller Probelauf</h2><p>Alle sieben Untertests in Originallänge, mit einer Stunde Mittagspause. Am meisten bringt er morgens am Stück.</p><ul class="facts"><li><Icon n="lock" /><span>Handy auf „Nicht stören“, Tisch leer, Tür zu.</span></li><li><Icon n="clipboard" /><span>Bleistift, Radiergummi, Notizpapier und Wasser bereitlegen.</span></li><li><Icon n="loop" /><span>Musst du unterbrechen, wird alles gespeichert.</span></li></ul><PaperRow on={paper} set={setPaper} />{paper && <button type="button" class="link" onClick={() => void print()}>Bogen jetzt speichern und drucken</button>}{msg && <p class="mut sm" role="status">{msg}</p>}{oe && <p class="warn">Deine laufende Simulation „{oe.title}“ wird dabei verworfen.</p>}<Btn full onClick={start}>Probelauf starten</Btn></Sheet>}</div>;
}
