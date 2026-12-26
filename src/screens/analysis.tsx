import { useMemo, useState } from 'preact/hooks';
import { Chart } from '../components/chart';
import { AreaIcon, Icon } from '../components/icons';
import { Me } from '../components/player';
import { inline } from '../components/rich';
import { Bar, Btn, Head, Seg } from '../components/ui';
import { CONTENT, lessonsOf } from '../content';
import { AREA, AREAS, EXAM_AREAS } from '../core/areas';
import { calibration, insights, topTraps, TRAPS } from '../core/coach';
import { areaMastery, isGap, isPassed, masteryNow, readiness, studyPlan } from '../core/engine';
import { lessonKey, skillKey } from '../core/model';
import { practisable } from '../core/rounds';
import { timeUse } from '../core/tempo';
import type { AreaId } from '../core/types';
import { addDays, diffDays, longDate, shortDate, weekday, weekStart } from '../lib/date';
import { duration, fmt, pct, plural } from '../lib/format';
import { dayOf, patch, state, today, useStore } from '../state/store';

export function Analysis() {
  const S = useStore(), { p } = S, t = today(), [span, setSpan] = useState<'w' | 'm'>('w'), [open, setOpen] = useState<AreaId | null>(null), tips = insights(p, t, S.attempts, Date.now()), tt = topTraps(p, Date.now()).slice(0, 6);
  const ks = useMemo(() => (span === 'w' ? Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)) : Array.from({ length: 8 }, (_, i) => addDays(weekStart(t), (i - 7) * 7))), [span, t]);
  const agg = ks.map(k => (span === 'w' ? [dayOf(k)] : Array.from({ length: 7 }, (_, i) => dayOf(addDays(k, i)))).reduce((a, d) => ({ xp: a.xp + d.xp, n: a.n + d.n, ok: a.ok + d.ok, secs: a.secs + d.secs }), { xp: 0, n: 0, ok: 0, secs: 0 })), sum = agg.reduce((a, d) => ({ n: a.n + d.n, ok: a.ok + d.ok, secs: a.secs + d.secs, xp: a.xp + d.xp }), { n: 0, ok: 0, secs: 0, xp: 0 });
  const cats = ks.map(k => (span === 'w' ? weekday(k) : shortDate(k))), quote = ks.map((_, i) => agg[i]).map((a, i) => [i + 1, a.n >= 5 ? Math.round(a.ok / a.n * 100) : -1] as [number, number]).filter(q => q[1] >= 0);
  if (!p.count.answers) return <div class="page"><Head title="Analyse" back="/profil" /><div class="gone"><Me mood="happy" size={140} /><h2>Noch keine Daten</h2><p>Löse ein paar Aufgaben, dann siehst du hier, was gut läuft und wo es hakt.</p><Btn to="/">Loslegen</Btn></div></div>;
  return <div class="page"><Head title="Analyse" sub="Alles wird auf deinem Gerät berechnet" back="/profil" />
    <section class="card">{tips.map((x, i) => <div class="tiprow" key={i}><Me mood={x.mood} size={52} /><div><p>{inline(x.text)}</p>{x.to && <a class="link" href={`#${x.to}`}>{x.cta}</a>}</div></div>)}</section>
    <section class="card"><div class="row"><h2>Aktivität</h2><Seg label="Zeitraum" opts={[['w', '7 Tage'], ['m', '8 Wochen']]} v={span} set={setSpan} /></div><div class="tiles in"><div><b>{fmt(sum.n)}</b><small>Aufgaben</small></div><div><b>{sum.n ? pct(sum.ok / sum.n) : '–'}</b><small>richtig</small></div><div><b>{duration(sum.secs)}</b><small>Lernzeit</small></div></div>
      <Chart hover h={210} f={{ k: 'bar', cats, y: { label: 'XP', min: 0, max: Math.max(p.goal, ...agg.map(a => a.xp)) * 1.1 }, series: [{ name: 'XP', vals: agg.map(a => a.xp) }] }} />
      {quote.length >= 2 && <Chart hover h={190} f={{ k: 'line', x: { label: span === 'w' ? 'Tag' : 'Woche ab', min: 1, max: ks.length, ticks: ks.map((_, i) => i + 1), fmt: n => cats[n - 1] ?? '' }, y: { label: 'Richtige Antworten (%)', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }, series: [{ name: 'Trefferquote', dots: true, pts: quote }] }} />}<Btn full kind="soft" to="/woche">Wochenrückblick ansehen</Btn></section>
    <section class="card"><h2>Beherrschung nach Bereich</h2><p class="mut sm">Schwere Aufgaben zählen mehr. Ohne Wiederholung sinkt der Wert langsam, so wie deine Erinnerung.</p><ul class="mast">{AREAS.map(a => { const m = areaMastery(p, a.id, t), op = open === a.id; return m === null && !a.exam ? null : <li key={a.id} style={{ '--h': a.hue } as Record<string, number>}><button type="button" aria-expanded={op} onClick={() => setOpen(op ? null : a.id)} disabled={m === null}><AreaIcon a={a.id} s={22} /><span>{a.short}</span><Bar v={m ?? 0} label={a.name} /><b>{m === null ? '–' : pct(m)}</b><Icon n="down" s={16} /></button>
      {op && <ul>{Object.entries(CONTENT[a.id].skills).map(([k, n]) => { const s = p.skills[skillKey(a.id, k)], v = masteryNow(s, t); return <li key={k}><span>{n}<small>{s?.n ? `${s.n} Aufgaben, ${pct(s.ok / s.n)} richtig${s.secs > 1.15 ? ', oft über der Zeit' : ''}` : 'noch nicht geübt'}</small></span><b>{s?.n ? pct(v) : '–'}</b>{practisable(a.id) && s?.n ? <a class="btn b-soft small" href={`#/play/skill/${a.id}/${k}`}>Üben</a> : null}</li>; })}</ul>}</li>; })}</ul></section>
    <Feeling />
    <TimeUse />
    {tt.length > 0 && <section class="card"><h2>Deine Denkfehler</h2><p class="mut sm">Letzte drei Wochen</p><ul class="ana">{tt.map(x => <li key={x.trap}><b>{TRAPS[x.trap].name}</b><span class="n">{x.n}×</span><p>{TRAPS[x.trap].what} {inline(TRAPS[x.trap].fix)}</p></li>)}</ul></section>}
  </div>;
}

/** Selbsteinschätzung und Ergebnis nebeneinander */
function Feeling() {
  const c = calibration(state().p); if (!c.rows.some(r => r.n)) return null;
  const N = { 3: 'Sicher', 2: 'Unsicher', 1: 'Geraten' };
  return <section class="card"><h2>Wie gut ist dein Gefühl?</h2><p class="mut sm">Anteil richtiger Antworten je nachdem, wie sicher du dir warst</p><ul class="skt feel">{c.rows.map(r => <li key={r.c} class={`f${r.c}`}><span>{N[r.c]}<small>{plural(r.n, 'Antwort', 'Antworten')}</small></span><i><em style={{ width: `${r.n ? r.ok / r.n * 100 : 0}%` }} /></i><b>{r.n ? pct(r.ok / r.n) : '–'}</b></li>)}</ul><p>{inline(c.text)}</p></section>;
}

/** Wo die Zeit bleibt: Verbrauch gegenüber der vorgesehenen Zeit */
function TimeUse() {
  const rows = timeUse(state().attempts, Date.now() - 28 * 864e5); if (!rows.length) return null;
  const w = rows[0], cell = (v: number | null) => (v === null ? '–' : pct(v)), stuck = rows.find(r => r.wrong !== null && r.wrong > 1.15 && (r.right === null || r.wrong > r.right * 1.2));
  return <section class="card"><h2>Wo deine Zeit bleibt</h2><p class="mut sm">Verbrauch im Vergleich zur vorgesehenen Zeit (100 %), letzte vier Wochen</p>
    <table class="use"><thead><tr><th>Bereich</th><th>Richtige</th><th>Falsche</th></tr></thead><tbody>{rows.map(r => <tr key={r.area}><td>{AREA[r.area].short}</td><td class={r.right !== null && r.right > 1.1 ? 'hot' : ''}>{cell(r.right)}</td><td class={r.wrong !== null && r.wrong > 1.1 ? 'hot' : ''}>{cell(r.wrong)}</td></tr>)}</tbody></table>
    <p>{inline(stuck ? `In **${AREA[stuck.area].short}** kosten dich falsche Aufgaben mehr Zeit als richtige. Dort lohnt sich Überspringen am meisten.` : w.over > .25 ? `In **${AREA[w.area].short}** liegt etwa jede ${w.over > .45 ? 'zweite' : w.over > .3 ? 'dritte' : 'vierte'} Aufgabe deutlich über der Zeit.` : 'Deine Zeiteinteilung passt. So bleibt am Ende noch Luft für markierte Aufgaben.')}</p>
    <Btn full kind="soft" to="/tempo">Zum Tempotraining</Btn></section>;
}

/* ── Lernplan ── */
export function Plan() {
  const { p } = useStore(), t = today(), weeks = useMemo(() => studyPlan(p, t), [p.lessons, p.rec, p.exam, t]), left = p.exam ? diffDays(t, p.exam) : null, open = EXAM_AREAS.reduce((s, a) => s + lessonsOf(a.id).filter(l => !isPassed(p, a.id, l.id)).length, 0), per = weeks[0]?.lessons.length ?? 0, perDay = per / 6, r = readiness(p, t), [more, setMore] = useState(false);
  return <div class="page plan"><Head title="Lernplan" sub={left !== null && left > 0 ? `Noch ${left} ${left === 1 ? 'Tag' : 'Tage'}` : 'Dein Weg bis zum Testtag'} back="/profil" />
    <section class="card"><label class="field"><span>Dein Testtermin</span><input type="date" value={p.exam} min={t} onChange={e => patch({ exam: e.currentTarget.value })} /></label><p class="mut sm">Der erste TMSnat ist für den 8. und 9. Mai 2027 geplant. Den verbindlichen Termin findest du auf <a class="link" href="https://www.tms-info.org/" target="_blank" rel="noopener">tms-info.org</a>. Checkliste und Zeitplan stehen unter <a class="link" href="#/pruefungstag">Prüfungstag</a>.</p>
      <div class="readi"><div><b>{pct(r)}</b><small>Vorbereitungs­stand</small></div><div><b>{open}</b><small>Lektionen offen</small></div><div><b>{open ? fmt(Math.max(.2, perDay), 1) : '0'}</b><small>pro Lerntag</small></div></div>
      {open > 0 && perDay > 2.5 && <p class="warn">Das ist ein straffes Tempo. Konzentriere dich auf die Bereiche mit den meisten Aufgaben: Naturwissenschaften, Quanti, Grundverständnis, Text und Diagramme.</p>}</section>
    <ol class="weeks">{(more ? weeks : weeks.slice(0, 5)).map((w, i) => <li key={w.from} class={`card ph-${w.phase[0]}`}><div class="row"><span class="tag">{w.phase}</span><small>{shortDate(w.from)}–{shortDate(w.to)}</small></div><h2>{i === 0 ? 'Diese Woche' : `Woche ${i + 1}`}</h2><ul>{w.lessons.map(l => { const ok = !!p.lessons[lessonKey(l.area, l.id)]?.passed; return <li key={l.area + l.id} style={{ '--h': AREA[l.area].hue } as Record<string, number>}><a href={`#/lernen/${l.area}`}><AreaIcon a={l.area} s={18} /><span>{l.title}<small>{AREA[l.area].short}{!ok && lessonsOf(l.area).some(x => x.id === l.id && isGap(p, l.area, x)) ? ', Lücke aus der Einstufung' : ''}</small></span>{ok && <Icon n="check" s={18} />}</a></li>; })}{w.exams > 0 && <li class="x"><a href="#/exam"><Icon n="clipboard" s={18} /><span>{w.phase === 'Prüfungsmodus' ? 'Volle Simulation' : 'Kompakt-Simulation'}</span></a></li>}<li class="x"><Icon n="loop" s={18} /><span>{w.phase === 'Endspurt' ? 'Nur noch wiederholen, gut schlafen' : `An ${w.reviewDays} Tagen Fehler auffrischen`}</span></li></ul></li>)}</ol>
    {weeks.length > 5 && !more && <Btn full kind="soft" onClick={() => setMore(true)}>Alle {weeks.length} Wochen zeigen</Btn>}
    {p.exam && <p class="mut center">{longDate(p.exam)}: Testtag. Du schaffst das.</p>}</div>;
}
