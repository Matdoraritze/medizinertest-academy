import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon, Pearl } from '../components/icons';
import { LiveLotte } from '../components/lotte';
import { DayList, skipEvening, useDay } from '../components/tag';
import { Bar, Btn, Bubbles, Ring, Sheet } from '../components/ui';
import { Sand, Scene, Waterline } from '../components/world';
import { levelOf, nextActivities, titleOf } from '../core/engine';
import { heutige } from '../core/aussagen';
import { dayNum } from '../core/bilder';
import { NEWS } from '../core/model';
import { weekWaiting } from '../core/week';
import { diffDays } from '../lib/date';
import { fmt, plural } from '../lib/format';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { canFeed, dayInput, dayOf, openExam, patch, today, useStore } from '../state/store';

const hello = (h: number) => (h < 5 ? 'Noch wach' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend');
export function useNext() { useStore(); return nextActivities(dayInput()); }
/** Anzeige über dem Wasser: Stufe, Serie, Perlen */
export function TopStats() {
  const { p } = useStore(), l = levelOf(p.xp);
  return <div class="top-stats"><span class="lv"><Ring v={l.into / l.need} size={44} w={5}><b>{l.level}</b></Ring><span><b>{titleOf(l.level)}</b><small>{fmt(p.xp)} XP</small></span></span><span class="pls"><a href="#/profil" class="pearls" data-fly="perlen" aria-label={`Lernserie: ${plural(p.streak.cur, 'Tag', 'Tage')}, zum Profil`}><Icon n="pulse" s={22} />{p.streak.cur}</a><a href="#/shop" class="pearls" data-fly="perlen" aria-label={`${p.pearls} Perlen, zum Shop`}><Pearl s={20} />{fmt(p.pearls)}</a></span></div>;
}
/** Einmalige Übersicht für alle, die schon mit einer früheren Fassung gelernt haben */
const FRESH: [string, string, string][] = [
  ['wind', 'Echtes Licht im Wasser', 'Die ganze App hat eine neue Tiefe. Unter „Profil“ wartet deine Tauchkarte bis zum Testtag.'],
  ['flask', 'Ausprobieren', 'In der Bibliothek: Körperreise, Fall-Detektiv, Kurven zeichnen, Stromkreis und Erbgang.'],
  ['film', 'Neue Filme und Modelle', 'Fünf Erklärfilme, dazu Auge, Ohr, Niere und Lunge in 3D.'],
  ['star', 'Aufgaben merken', 'Stern antippen und später wiederholen. Mit „Wahr oder falsch“ und den letzten 20 Aufgaben im Training.'],
  ['search', 'Suche und Fachwörter', 'Die Lupe unter „Lernen“ findet alles. Unterstrichene Fachwörter erklären sich beim Antippen.'],
];
/** Höchstens ein Hinweis auf einmal, der wichtigste zuerst */
function Notice({ eve, left }: { eve: boolean; left: number }) {
  const S = useStore(), { p } = S, day = today(), [open, set] = useState(false);
  const row = (icon: string, t: string, s: string, to: string) => <a class="alt feed" href={`#${to}`}><Icon n={icon} s={28} /><span><b>{t}</b><small>{s}</small></span><Icon n="chev" s={18} /></a>;
  if (p.count.answers && !p.rec[NEWS]) { const close = () => { set(false); patch({ rec: { ...p.rec, [NEWS]: 1 } }); };
    return <><button type="button" class="alt feed news-b" onClick={() => { play('tap'); set(true); }}><Icon n="spark" s={28} /><span><b>Neu in der Academy</b><small>Was sich geändert hat, in fünf Zeilen</small></span><Icon n="chev" s={18} /></button>
      {open && <Sheet label="Neu in der Academy" onClose={close}><div class="news"><h2>Neu in der Academy</h2><ul>{FRESH.map(([n, t, s]) => <li key={t}><Icon n={n} s={28} /><span><b>{t}</b><small>{s}</small></span></li>)}</ul></div><Btn full onClick={close}>Alles klar</Btn></Sheet>}</>; }
  if (left >= 0 && left <= 14) return row('flag', left === 0 ? 'Heute ist dein Test' : left === 1 ? 'Morgen ist dein Test' : `Noch ${left} Tage: Prüfungstag vorbereiten`, 'Checkliste, Zeitplan und Antwortbogen', '/pruefungstag');
  if (eve) { const oe = openExam(); return oe ? row('exam', 'Deine Simulation läuft noch', `${oe.title}, die Uhr steht so lange still`, `/exam/run/${oe.id}`) : null; }
  if (new Date().getHours() >= 18 && p.rec['abend:frage'] !== dayNum(day) && heutige(p, S.attempts, day).length) return row('bulb', 'Abendfrage', 'Was weißt du von heute noch? Zwei Minuten', '/abendfrage');
  if (weekWaiting(p, S.days, day)) return row('story', 'Dein Wochenrückblick', 'Was besser wurde und was als Nächstes kommt', '/woche');
  if (canFeed()) return row('fish', 'Futterzeit bei Lotte', 'Dein Lernen für heute zählt schon', '/aquarium');
  return null;
}
/** Das Licht über dem Wasser folgt der Uhrzeit */
const tageszeit = (h: number) => (h >= 5 && h < 11 ? 'morgen' : h >= 11 && h < 17 ? 'tag' : h >= 17 && h < 22 ? 'abend' : 'nacht');
/** Ziehen zum Tauchen: Beim Scrollen und beim Wischen nach unten bekommt das Wasser Tiefe */
function useTauchen() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || reduced()) return; let von: number | null = null, zug = 0, warte = 0;
    const setze = () => { warte = 0; el.style.setProperty('--roll', String(Math.max(0, Math.min(320, scrollY)))); el.style.setProperty('--zug', zug.toFixed(3)); };
    const bald = () => { warte ||= requestAnimationFrame(setze); };
    const start = (e: TouchEvent) => { von = scrollY <= 0 && e.touches.length === 1 ? e.touches[0].clientY : null; el.classList.remove('los'); };
    const zieh = (e: TouchEvent) => { if (von === null) return; zug = Math.max(0, Math.min(1, (e.touches[0].clientY - von) / 170)); bald(); };
    const ende = () => { if (von === null) return; von = null; if (zug > .55) play('drip'); zug = 0; el.classList.add('los'); bald(); };
    addEventListener('scroll', bald, { passive: true }); el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', zieh, { passive: true }); el.addEventListener('touchend', ende); el.addEventListener('touchcancel', ende);
    return () => { cancelAnimationFrame(warte); removeEventListener('scroll', bald); el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', zieh); el.removeEventListener('touchend', ende); el.removeEventListener('touchcancel', ende); };
  }, []);
  return ref;
}
export function Home() {
  const { p } = useStore(), { eve, v } = useDay(), day = today(), d = dayOf(day), s = v.steps[v.cur], left = p.exam ? diffDays(day, p.exam) : -1, fresh = p.count.answers === 0, w = eve ? 'see' : s?.area ?? 'see';
  const hero = useTauchen();
  return (
    <div class={`home ${eve ? 'eve' : ''}`}>
      <section class="dive-hero" ref={hero} data-w={w} data-tz={tageszeit(new Date().getHours())}>
        <div class="air"><span class="himmel" aria-hidden="true" /><TopStats /><p class="hi">{hello(new Date().getHours())}{p.name ? `, ${p.name}` : ''}{left > 0 && <small>Noch {left} {left === 1 ? 'Tag' : 'Tage'} bis zum Test</small>}</p></div>
        <div class="sea"><Scene w={w} licht={{ boden: .34, still: eve, netz: eve ? 0 : 1, strahl: eve ? 0 : .9 }} wide>{eve ? <span class="moon" /> : <Bubbles n={5} />}</Scene><Waterline />
          {s ? <div class="dh-l"><h1>{s.title}</h1><p class="sub">{s.sub}</p></div> : <div class="dh-l"><h1>{eve ? 'Feierabend' : 'Für heute geschafft'}</h1><p class="sub">{eve ? 'Schlaf festigt, was du heute gelernt hast.' : `${plural(d.n, 'Aufgabe', 'Aufgaben')}, ${fmt(d.xp)} XP`}</p></div>}
          <LiveLotte mood={eve ? 'sleep' : !s ? 'joy' : s.k === 'review' || s.k === 'fallen' ? 'think' : s.k === 'exam' || s.k === 'resume' ? 'focus' : 'happy'} size={172} morph={p.avatar.morph} item={p.avatar.item} />
          {s ? <Btn id="next" full to={s.to}>{fresh && v.cur === 0 ? 'Los geht’s' : s.k === 'resume' ? 'Fortsetzen' : 'Weiterlernen'} <span class="mins">{s.mins} min</span></Btn> : <Btn id="next" full kind="white" to={eve ? '/atmen' : '/play/zeit/10'}>{eve ? 'Eine Minute durchatmen' : 'Noch eine Runde'}</Btn>}<Sand /></div>
      </section>
      <section class="card tag-c"><div class="row"><h2>{eve ? 'Dein Abend' : 'Dein Tag'}</h2>{v.cur < 0 ? <small>alles geschafft</small> : <p class="zahl"><b>{v.left}</b> min übrig</p>}</div>
        <DayList v={v} />
        {!eve && <div class="tag-z"><p class="zahl"><b>{fmt(d.xp)}</b> von {fmt(p.goal)} XP <small>{d.xp >= p.goal ? 'Tagesziel erreicht' : 'Tagesziel'}</small></p><Bar v={d.xp / p.goal} label="Tagesziel" /></div>}</section>
      {eve ? <button type="button" class="link c" onClick={() => { play('tap'); skipEvening(); }}>Heute normal weiterlernen</button> : !fresh && v.cur >= 0 && <a class="link c" href="#/play/zeit/10">Nur zehn Minuten Zeit?</a>}
      <Notice eve={eve} left={left} />
    </div>
  );
}
