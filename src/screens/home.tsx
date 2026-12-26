import { useEffect, useState } from 'preact/hooks';
import { AreaIcon, Icon, Pearl } from '../components/icons';
import { LiveLotte, Lotte } from '../components/lotte';
import { Pulse } from '../components/pulse';
import { inline } from '../components/rich';
import { Bar, Btn, Bubbles, Count, Grow, Ring } from '../components/ui';
import { Scene, Waterline } from '../components/world';
import { CONTENT, lessonsOf } from '../content';
import { AREA, EXAM_AREAS } from '../core/areas';
import { insights } from '../core/coach';
import { areaProgress, levelOf, nextActivities, nextLesson, skillViews, strengths, titleOf, totalProgress, weaknesses } from '../core/engine';
import { DAILY } from '../core/game';
import { NEWS } from '../core/model';
import { diffDays, fromKey, longDate } from '../lib/date';
import { pct } from '../lib/format';
import { play } from '../lib/sound';
import { canFeed, dayOf, doneExams, dueReviews, openExam, patch, PULSE_MIN, recentAreas, today, useStore } from '../state/store';
import { weekWaiting } from '../core/week';
import { MINS } from './smart';

const hello = (h: number) => (h < 5 ? 'Noch wach' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend');
export function useNext() {
  const { p } = useStore(), day = today(), oe = openExam(), de = doneExams().filter(e => e.kind !== 'single' && e.kind !== 'check');
  return nextActivities({ p, day, due: dueReviews(), openExam: oe && { id: oe.id, title: oe.title }, lastExam: de[de.length - 1]?.day, recent: recentAreas() });
}
export function TopStats() {
  const { p } = useStore(), l = levelOf(p.xp);
  return <div class="top-stats"><a href="#/profil" class="lv" aria-label={`Stufe ${l.level}, ${titleOf(l.level)}`}><Ring v={l.into / l.need} size={44} w={5}><b>{l.level}</b></Ring><span><b>{titleOf(l.level)}</b><small>{p.xp.toLocaleString('de-DE')} XP</small></span></a><a href="#/shop" class="pearls" aria-label={`${p.pearls} Perlen, zum Shop`}><Pearl s={20} />{p.pearls.toLocaleString('de-DE')}</a></div>;
}
/** Einmalige Übersicht für alle, die schon mit einer früheren Fassung gelernt haben */
const FRESH: [string, string, string, string][] = [
  ['film', 'Drei Filme zum Selberschieben', 'Dort, wo die meisten Fehler passieren', '/film/steigung'],
  ['palette', 'Merkbilder', 'Sechs Szenen, in denen jeder Gegenstand für einen Fakt steht', '/bilder'],
  ['reef', 'Dein Gedächtnisriff', 'Zeigt, was gerade verblasst', '/riff'],
  ['sprout', 'Lotte wächst mit', 'Vom Ei bis zum ausgewachsenen Axolotl', '/aquarium'],
  ['ruler', 'Einstufungstest', 'Überspringe, was du sicher kannst', '/play/einstufung'],
  ['wind', 'Stresstraining', 'Knappe Zeit, voller Saal, ruhiger Atem', '/play/stress'],
  ['moon', 'Der Endgegner', 'Sieben Akte gegen Blackout', '/play/finale'],
];
function News() {
  const { p } = useStore(), close = () => patch({ rec: { ...p.rec, [NEWS]: 1 } });
  return <section class="card news"><h2>Neu in der Academy</h2><ul>{FRESH.map(([n, t, s, to]) => <li key={to}><a href={`#${to}`}><Icon n={n} /><span><b>{t}</b><small>{s}</small></span><Icon n="chev" s={18} /></a></li>)}</ul>
    {!p.rec['neu:2'] && <p class="mut sm">Die Naturwissenschaften haben jetzt {lessonsOf('natwi').length} Lektionen. Deshalb steht dein Fortschritt dort vielleicht etwas tiefer. Verloren ist nichts.</p>}<Btn full kind="soft" onClick={close}>Alles klar</Btn></section>;
}
/** Auf breiten Bildschirmen ist Platz für alles, auf dem Telefon bleibt der Rest hinter „Mehr“ */
function useWide() {
  const q = '(min-width:960px)', [w, set] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return w;
}
let opened = false;
export function Home() {
  const S = useStore(), { p } = S, day = today(), acts = useNext(), a = acts[0], more = acts.slice(1, 4), d = dayOf(day), v = skillViews(p, day), st = strengths(v).slice(0, 3), wk = weaknesses(v).slice(0, 3);
  const tips = insights(p, day, S.attempts, Date.now()), left = p.exam ? diffDays(day, p.exam) : -1, fresh = p.count.answers === 0, active = d.n >= PULSE_MIN, due = dueReviews().length;
  const daily = DAILY[fromKey(day).getDay()], prog = totalProgress(p), cur = a.kind === 'lesson' ? a.area : recentAreas().find(x => AREA[x].exam);
  const nl = cur ? nextLesson(p, cur) : null, wide = useWide(), [open, setOpen] = useState(opened), all = wide || open;
  const toggle = () => { play('tap'); opened = !open; setOpen(opened); };
  return (
    <div class="home">
      <section class={`dive-hero k-${a.kind}`} data-w={a.area ?? 'see'}>
        <div class="air"><TopStats /><p class="hi">{hello(new Date().getHours())}{p.name ? `, ${p.name}` : ''}{left > 0 && <small>Noch {left} {left === 1 ? 'Tag' : 'Tage'} bis zum Test</small>}</p></div>
        <div class="sea"><Scene w={a.area ?? 'see'} rays wide><Bubbles n={5} /></Scene><Waterline />
          <div class="dh-l"><h1>{a.title}</h1><p class="sub">{a.sub}</p><p class="why">{a.why}</p></div>
          <LiveLotte mood={a.kind === 'review' ? 'think' : a.kind.startsWith('exam') ? 'focus' : 'happy'} size={138} morph={p.avatar.morph} item={p.avatar.item} />
          <Btn id="next" full to={a.to}>{fresh ? 'Los geht’s' : a.kind === 'exam-resume' ? 'Fortsetzen' : 'Weiterlernen'} <span class="mins">{a.mins} min</span></Btn></div>
      </section>

      <nav class="ports3" aria-label="Heute">
        <a href="#/analyse" class="p3" aria-label={`Tagesziel: ${d.xp} von ${p.goal} XP`}><Ring v={d.xp / p.goal} size={92} w={7}><b>{d.xp}</b><small>/ {p.goal}</small></Ring><span>{d.xp >= p.goal ? 'Ziel erreicht' : 'Tagesziel'}</span></a>
        {due > 0 ? <a href="#/play/review" class="p3" aria-label={`${due} Aufgaben auffrischen`}><Ring v={0} size={92} w={7}><b>{due}</b><small>fällig</small></Ring><span>Auffrischen</span></a>
          : <a href="#/play/daily" class="p3" aria-label={`Tages-Challenge: ${daily.name}`}><Ring v={p.dailyDone === day ? 1 : 0} size={92} w={7}><Icon n={p.dailyDone === day ? 'check' : 'calendar'} s={32} /></Ring><span>{daily.name}</span></a>}
        <a href="#/profil" class="p3" aria-label={`Lernserie: ${p.streak.cur} Tage${active ? '' : ', heute noch offen'}`}><Ring v={Math.min(1, d.n / PULSE_MIN)} size={92} w={7}><b>{p.streak.cur}</b><small>{p.streak.cur === 1 ? 'Tag' : 'Tage'}</small></Ring><span>Puls</span></a>
      </nav>

      {!fresh && <section class="nowt"><h2>So viel Zeit habe ich</h2><div class="nowt-c">{MINS.map(m => <a key={m} href={`#/play/zeit/${m}`} aria-label={`Runde für ${m} Minuten`} class="tp"><span>{m}<small>min</small></span></a>)}</div></section>}
      {!fresh && !p.rec[NEWS] && <News />}
      {left >= 0 && left <= 14 && <a class="alt feed" href="#/pruefungstag"><Icon n="flag" s={28} /><span><b>{left === 0 ? 'Heute ist dein Test' : left === 1 ? 'Morgen ist dein Test' : `Noch ${left} Tage: Prüfungstag vorbereiten`}</b><small>Checkliste, Zeitplan und Antwortbogen</small></span><Icon n="chev" s={18} /></a>}
      {weekWaiting(p, S.days, day) && <a class="alt feed wk" href="#/woche"><Icon n="story" s={28} /><span><b>Dein Wochenrückblick</b><small>Was besser wurde und was als Nächstes kommt</small></span><Icon n="chev" s={18} /></a>}
      {canFeed() && <a class="alt feed" href="#/aquarium"><Icon n="fish" s={28} /><span><b>Futterzeit bei Lotte</b><small>Dein Lernen für heute zählt schon</small></span><Icon n="chev" s={18} /></a>}

      {!wide && <button type="button" class="moreb" aria-expanded={open} aria-controls="mehr" onClick={toggle}>{open ? 'Weniger zeigen' : 'Mehr zeigen'}<Icon n="down" s={20} /></button>}
      {all && <div class="rest" id="mehr">
        {more.length > 0 && <section class="r-alt"><h2 class="sec">Oder lieber</h2><ul class="alts">{more.map(m => <li key={m.to}><a class="alt" href={`#${m.to}`} data-w={m.area ?? 'see'}>{m.area ? <AreaIcon a={m.area} s={28} /> : <Icon n={m.kind === 'review' ? 'loop' : m.kind === 'riff' ? 'reef' : m.kind === 'finale' ? 'moon' : m.kind === 'daily' ? 'calendar' : 'clipboard'} s={28} />}<span><b>{m.title}</b><small>{m.kind === 'daily' ? daily.name : m.sub}</small></span><span class="mins">{m.mins} min</span></a></li>)}</ul></section>}

        <section class="card depth"><div class="row"><h2>Wie tief bist du?</h2><b><Count to={Math.round(prog * 100)} suf=" %" /></b></div><p class="mut">Jede Säule ist ein Prüfungsbereich, so breit wie sein Anteil am Test.</p>
          <div class="cols">{EXAM_AREAS.map((x, i) => { const q = areaProgress(p, x.id); return <a key={x.id} href={`#/lernen/${x.id}`} class="col" data-w={x.id} style={{ flexGrow: Math.sqrt(x.n) }} aria-label={`${x.name}: ${pct(q)}`}><Grow v={Math.max(.03, q)} i={i} axis="y" /><AreaIcon a={x.id} s={22} /></a>; })}</div>
          {cur && nl && <div class="curpath" data-w={cur}><div class="row"><span><b>{AREA[cur].short}</b><small>Als Nächstes: {nl.lesson.title}</small></span><span class="mut">{nl.i} / {lessonsOf(cur).length}</span></div><Bar v={nl.i / lessonsOf(cur).length} /></div>}
        </section>

        <section class="card pulse-card">
          <div class="row"><div><h2>{p.streak.cur ? `${p.streak.cur} ${p.streak.cur === 1 ? 'Tag' : 'Tage'} Puls` : 'Dein Puls wartet'}</h2><p class="mut">{active ? 'Heute hast du schon gelernt.' : p.streak.cur ? 'Heute noch 5 Aufgaben, dann schlägt er weiter.' : '5 Aufgaben starten deine Serie.'}</p></div><a class="defis" href="#/shop" aria-label={`${p.streak.defis} Defis`}><Icon n="defi" s={20} /> {p.streak.defis}</a></div>
          <Pulse p={p} days={S.days} day={day} />
        </section>

        <a class="count" href="#/plan">{left >= 0 ? <><b class="huge2"><Count to={left} /></b><span><b>{left === 1 ? 'Tag' : 'Tage'} bis zum Test</b><small>{longDate(p.exam)}</small></span></> : <><Icon n="calendar" s={34} /><span><b>Testtermin eintragen</b><small>Dann plane ich deine Wochen.</small></span></>}<Icon n="chev" s={18} /></a>

        <section class="coach big"><Lotte mood={tips[0].mood} size={92} morph={p.avatar.morph} item={p.avatar.item} /><div><p>{inline(tips[0].text)}</p>{tips[0].to && <Btn small kind="soft" to={tips[0].to}>{tips[0].cta}</Btn>}</div></section>

        {(st.length > 0 || wk.length > 0) && <section class="card sw"><div class="row"><h2>Stärken und Baustellen</h2><a class="link" href="#/analyse">Analyse</a></div>{st.length > 0 && <ul>{st.map(s => <SkillRow key={s.skill} s={s} />)}</ul>}{wk.length > 0 && <ul>{wk.map(s => <SkillRow key={s.skill} s={s} />)}</ul>}</section>}
      </div>}
    </div>
  );
}
export const SkillRow = ({ s }: { s: { area: keyof typeof AREA; skill: string; m: number } }) => <li class="srow" data-w={s.area}><AreaIcon a={s.area} s={20} /><span>{CONTENT[s.area].skills[s.skill]}</span><i class="mini"><Grow v={s.m} /></i><b>{pct(s.m)}</b></li>;
