import { AreaIcon, Icon, Pearl } from '../components/icons';
import { Lotte } from '../components/lotte';
import { Pulse } from '../components/pulse';
import { inline } from '../components/rich';
import { Bar, Btn, Bubbles, Ring } from '../components/ui';
import { CONTENT, lessonsOf } from '../content';
import { AREA, EXAM_AREAS } from '../core/areas';
import { insights } from '../core/coach';
import { areaProgress, levelOf, nextActivities, nextLesson, skillViews, strengths, titleOf, totalProgress, weaknesses } from '../core/engine';
import { DAILY } from '../core/game';
import { NEWS } from '../core/model';
import { diffDays, fromKey, longDate } from '../lib/date';
import { pct } from '../lib/format';
import { canFeed, dayOf, doneExams, dueReviews, openExam, patch, PULSE_MIN, recentAreas, today, useStore } from '../state/store';

const hello = (h: number) => (h < 5 ? 'Noch wach' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend');
export function useNext() {
  const { p } = useStore(), day = today(), oe = openExam(), de = doneExams().filter(e => e.kind !== 'single' && e.kind !== 'check');
  return nextActivities({ p, day, due: dueReviews(), openExam: oe && { id: oe.id, title: oe.title }, lastExam: de[de.length - 1]?.day, recent: recentAreas() });
}
export function TopStats() {
  const { p } = useStore(), l = levelOf(p.xp);
  return <div class="top-stats"><a href="#/profil" class="lv" aria-label={`Stufe ${l.level}, ${titleOf(l.level)}`}><Ring v={l.into / l.need} size={44} w={5}><b>{l.level}</b></Ring><span><b>{titleOf(l.level)}</b><small>{p.xp.toLocaleString('de-DE')} XP</small></span></a><a href="#/shop" class="pearls" aria-label={`${p.pearls} Perlen, zum Shop`}><Pearl s={20} />{p.pearls.toLocaleString('de-DE')}</a></div>;
}
/** Einmalige Übersicht für alle, die schon mit der ersten Fassung gelernt haben */
const FRESH: [string, string, string, string][] = [
  ['heart', 'Bosskämpfe', 'Am Ende jedes Pfads wartet ein Gegner', '/lernen'],
  ['fish', 'Lottes Aquarium', 'Es wächst mit deinen Lektionen', '/aquarium'],
  ['map', 'Themenkarte und Nachschlagen', 'Alle Naturwissenschaften auf einen Blick', '/themen'],
  ['brain', 'Tempo, Kopfrechnen, Merktechniken', 'Drei neue Trainer', '/training'],
  ['flag', 'Prüfungstag', 'Checkliste, Zeitplan und Antwortbogen', '/pruefungstag'],
];
function News() {
  const { p } = useStore(), close = () => patch({ rec: { ...p.rec, [NEWS]: 1 } });
  return <section class="card news"><h2>Neu in der Academy</h2><ul>{FRESH.map(([n, t, s, to]) => <li key={to}><a href={`#${to}`}><Icon n={n} /><span><b>{t}</b><small>{s}</small></span><Icon n="chev" s={18} /></a></li>)}</ul>
    <p class="mut sm">Die Naturwissenschaften haben jetzt {lessonsOf('natwi').length} Lektionen. Deshalb steht dein Fortschritt dort vielleicht etwas tiefer. Verloren ist nichts.</p><Btn full kind="soft" onClick={close}>Alles klar</Btn></section>;
}
export function Home() {
  const S = useStore(), { p } = S, day = today(), acts = useNext(), a = acts[0], more = acts.slice(1, 4), d = dayOf(day), v = skillViews(p, day), st = strengths(v).slice(0, 3), wk = weaknesses(v).slice(0, 3), hue = a.area ? AREA[a.area].hue : 215;
  const tips = insights(p, day, S.attempts, Date.now()), left = p.exam ? diffDays(day, p.exam) : -1, fresh = p.count.answers === 0, active = d.n >= PULSE_MIN;
  const daily = DAILY[fromKey(day).getDay()], prog = totalProgress(p), cur = a.kind === 'lesson' ? a.area : recentAreas().find(x => AREA[x].exam);
  const nl = cur ? nextLesson(p, cur) : null;
  return (
    <div class="home">
      <TopStats />
      <div class="hl"><section class={`dive-hero k-${a.kind}`} style={{ '--h': hue } as Record<string, number>}>
        <Bubbles n={9} />
        <div class="dh-l"><p class="hi">{hello(new Date().getHours())}{p.name ? `, ${p.name}` : ''}!</p><h1>{a.title}</h1><p class="sub">{a.area && <AreaIcon a={a.area} s={18} />}{a.sub}</p><p class="why">{a.why}</p></div>
        <div class="dh-r"><Lotte mood={a.kind === 'review' ? 'think' : a.kind.startsWith('exam') ? 'focus' : 'happy'} size={150} morph={p.avatar.morph} item={p.avatar.item} /></div>
        <Btn id="next" full kind="white" to={a.to}>{fresh ? 'Los geht’s' : a.kind === 'exam-resume' ? 'Fortsetzen' : 'Weiterlernen'} <span class="mins">{a.mins} min</span></Btn>
      </section>

      {!fresh && !p.rec[NEWS] && <News />}
      {more.length > 0 && <section class="more"><h2 class="sec">Oder lieber …</h2><ul class="alts">{more.map(m => <li key={m.to}><a class="alt" href={`#${m.to}`} style={{ '--h': m.area ? AREA[m.area].hue : 215 } as Record<string, number>}><span class="ai">{m.area ? <AreaIcon a={m.area} /> : <Icon n={m.kind === 'review' ? 'loop' : m.kind === 'daily' ? 'calendar' : 'clipboard'} />}</span><span><b>{m.title}</b><small>{m.kind === 'daily' ? daily.name : m.sub}</small></span><span class="mins">{m.mins} min</span></a></li>)}</ul></section>}

      <section class="card depth"><div class="row"><h2>Wie tief bist du?</h2><b>{pct(prog)}</b></div><p class="mut">Jede Säule ist ein Prüfungsbereich, so breit wie sein Anteil am Test.</p>
        <div class="cols">{EXAM_AREAS.map(x => { const q = areaProgress(p, x.id); return <a key={x.id} href={`#/lernen/${x.id}`} class="col" style={{ '--h': x.hue, flexGrow: Math.sqrt(x.n) } as Record<string, number>} aria-label={`${x.name}: ${pct(q)}`}><i style={{ height: `${Math.max(3, q * 100)}%` }} /><AreaIcon a={x.id} s={20} /></a>; })}</div>
        {cur && nl && <div class="curpath" style={{ '--h': AREA[cur].hue } as Record<string, number>}><div class="row"><span><b>{AREA[cur].short}</b><small>Als Nächstes: {nl.lesson.title}</small></span><span class="mut">{nl.i} / {lessonsOf(cur).length}</span></div><Bar v={nl.i / lessonsOf(cur).length} /></div>}
      </section>

      </div>
      <div class="hr"><section class="card pulse-card">
        <div class="row"><div><h2>{p.streak.cur ? `${p.streak.cur} ${p.streak.cur === 1 ? 'Tag' : 'Tage'} Puls` : 'Dein Puls wartet'}</h2><p class="mut">{active ? 'Heute hast du schon gelernt.' : p.streak.cur ? 'Heute noch 5 Aufgaben, dann schlägt er weiter.' : '5 Aufgaben starten deine Serie.'}</p></div><a class="defis" href="#/shop" aria-label={`${p.streak.defis} Defis`}><Icon n="defi" s={18} /> {p.streak.defis}</a></div>
        <Pulse p={p} days={S.days} day={day} />
      </section>

      {left >= 0 && left <= 14 && <a class="alt feed" href="#/pruefungstag" style={{ '--h': 350 } as Record<string, number>}><span class="ai"><Icon n="flag" /></span><span><b>{left === 0 ? 'Heute ist dein Test' : left === 1 ? 'Morgen ist dein Test' : `Noch ${left} Tage: Prüfungstag vorbereiten`}</b><small>Checkliste, Zeitplan und Antwortbogen</small></span><Icon n="chev" s={18} /></a>}
      {canFeed() && <a class="alt feed" href="#/aquarium" style={{ '--h': 215 } as Record<string, number>}><span class="ai"><Icon n="fish" /></span><span><b>Futterzeit bei Lotte</b><small>Dein Lernen für heute zählt schon</small></span><Icon n="chev" s={18} /></a>}
      <div class="duo">
        <section class="card goal"><Ring v={d.xp / p.goal} size={92} w={10}><b>{d.xp}</b><small>/ {p.goal}</small></Ring><div><h2>Tagesziel</h2><p class="mut">{d.xp >= p.goal ? 'Geschafft! Alles Weitere ist Zugabe.' : `Noch ${p.goal - d.xp} XP`}</p></div></section>
        <a class="card count" href="#/plan">{left >= 0 ? <><b class="huge2">{left}</b><div><h2>{left === 1 ? 'Tag' : 'Tage'} bis zum Test</h2><p class="mut">{longDate(p.exam)}</p></div></> : <><Icon n="calendar" s={34} /><div><h2>Testtermin eintragen</h2><p class="mut">Dann plane ich deine Wochen.</p></div></>}<Icon n="chev" s={18} /></a>
      </div>

      <section class="coach big"><Lotte mood={tips[0].mood} size={84} morph={p.avatar.morph} item={p.avatar.item} /><div><p>{inline(tips[0].text)}</p>{tips[0].to && <Btn small kind="soft" to={tips[0].to}>{tips[0].cta}</Btn>}</div></section>

      {(st.length > 0 || wk.length > 0) && <section class="card sw"><div class="row"><h2>Stärken und Baustellen</h2><a class="link" href="#/analyse">Analyse</a></div>{st.length > 0 && <ul>{st.map(s => <SkillRow key={s.skill} s={s} />)}</ul>}{wk.length > 0 && <ul>{wk.map(s => <SkillRow key={s.skill} s={s} />)}</ul>}</section>}
      </div>
    </div>
  );
}
export const SkillRow = ({ s }: { s: { area: keyof typeof AREA; skill: string; m: number } }) => <li class="srow" style={{ '--h': AREA[s.area].hue } as Record<string, number>}><AreaIcon a={s.area} s={20} /><span>{CONTENT[s.area].skills[s.skill]}</span><i class="mini"><em style={{ width: `${s.m * 100}%` }} /></i><b>{pct(s.m)}</b></li>;
