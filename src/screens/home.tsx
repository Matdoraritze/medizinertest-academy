import { CLAUDE } from '../lib/host';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Algen, useAlgen } from '../components/algen';
import { Flasche } from '../components/flasche';
import { Icon, Pearl } from '../components/icons';
import { gefuehlHeute } from '../core/gefuehle';
import { HimmelBild, Spiegel, Wasserlinie, lichtVon, useHimmel } from '../components/himmel';
import { LiveLotte } from '../components/lotte';
import { DayList, skipEvening, useDay } from '../components/tag';
import { Bar, Btn, Bubbles, Ring, Sheet } from '../components/ui';
import { Sand, Scene } from '../components/world';
import { levelOf, nextActivities, titleOf } from '../core/engine';
import { heutige } from '../core/aussagen';
import { dayNum } from '../core/bilder';
import { NEWS } from '../core/model';
import { anLand } from '../core/post';
import { truhen } from '../core/hoehle';
import { weekWaiting } from '../core/week';
import { diffDays, fromKey } from '../lib/date';
import { fmt, plural } from '../lib/format';
import { beiKippen } from '../lib/kippen';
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
  ['heart', 'Lotte ist jetzt wirklich da', 'Dreh sie, tippe sie an, sie schaut deinem Finger nach. 30 Gefühle warten darauf, dass du sie siehst.'],
  ['chest', 'Lottes Zuhause', 'Unter „Profil“: eine Höhle mit 24 Stücken, die du dir erlernst. Nach drei Lerntagen in einer Woche wartet eine Schatztruhe.'],
  ['sun', 'Der Himmel von jetzt', 'Sonne und Mond stehen so, wie sie gerade wirklich stehen.' + (CLAUDE ? '' : ' Kippst du das Handy, schwappt das Wasser.')],
  ['bolt', 'Bosse zum Fürchten', 'Jeder Boss hat ein Filmplakat und taucht in 3D aus dem Dunkeln auf.'],
  ['star', 'Große Momente', 'Zeitlupe nach einer fehlerfreien Runde, ein Schwarm formt dein Ergebnis, und deine Perlen rollen im Glas.'],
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
  if (fromKey(day).getDay() === 1 && p.count.answers && p.rec.montag !== dayNum(day)) return row('film', 'Montagsfilm', 'Zehn Sekunden Vorschau auf deine Woche', '/montag');
  if (truhen(p, S.days, day).length) return row('chest', 'Deine Schatztruhe ist da', 'Drei Lerntage geschafft. Sie wartet am Meeresgrund', '/truhe');
  if (weekWaiting(p, S.days, day)) return row('story', 'Dein Wochenrückblick', 'Was besser wurde und was als Nächstes kommt', '/woche');
  if (canFeed()) return row('fish', 'Futterzeit bei Lotte', 'Dein Lernen für heute zählt schon', '/aquarium');
  return null;
}
/** Das Licht über dem Wasser folgt der Uhrzeit */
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
    const kipp = beiKippen((x, y) => { el.classList.add('kippt'); el.style.setProperty('--kx', x.toFixed(3)); el.style.setProperty('--ky', y.toFixed(3)); });
    addEventListener('scroll', bald, { passive: true }); el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', zieh, { passive: true }); el.addEventListener('touchend', ende); el.addEventListener('touchcancel', ende);
    return () => { kipp(); cancelAnimationFrame(warte); removeEventListener('scroll', bald); el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', zieh); el.removeEventListener('touchend', ende); el.removeEventListener('touchcancel', ende); };
  }, []);
  return ref;
}
export function Home() {
  const { p } = useStore(), { eve, v } = useDay(), day = today(), d = dayOf(day), s = v.steps[v.cur], left = p.exam ? diffDays(day, p.exam) : -1, fresh = p.count.answers === 0, w = eve ? 'see' : s?.area ?? 'see';
  const { days } = useStore(), post = useMemo(() => anLand(p, days, day), [p.rec, days, day]), hero = useTauchen(), [alge, klar] = useAlgen(), [blank, setBlank] = useState(false), jetzt = new Date(), z = useHimmel(), dunkel = z.h < -1, hell = Math.round(z.licht * 5) / 5, gef = gefuehlHeute({ stunde: jetzt.getHours(), monat: jetzt.getMonth(), abend: eve, pause: p.streak.last && !d.n ? diffDays(p.streak.last, day) : 0, bis: left, ziel: d.xp >= p.goal, fertig: !s, puls: p.streak.cur, schritt: s?.k, boss: !!s?.to.endsWith('/boss'), tag: jetzt.getDate() });
  return (
    <div class={`home ${eve ? 'eve' : ''} ${dunkel ? 'nachts' : ''}`}>
      <section class="dive-hero" ref={hero} data-w={w} data-tz={z.teil}>
        <div class={`air ${z.farben.hell ? 'hell' : ''}`}><HimmelBild z={z} /><TopStats /><p class="hi">{hello(new Date().getHours())}{p.name ? `, ${p.name}` : ''}{left > 0 && <small>Noch {left} {left === 1 ? 'Tag' : 'Tage'} bis zum Test</small>}</p></div>
        <div class={`sea ${alge ? 'zu' : ''}`}><Scene w={w} licht={{ boden: .34, still: eve, netz: eve ? 0 : .35 + .65 * hell, strahl: eve ? 0 : .3 + .6 * hell }} leben={eve ? {} : { fische: 4, oben: .44, unten: .74 }} wide>{!eve && <Bubbles n={5} />}</Scene><Spiegel z={z} />{post && <a class="po-w" href={`#/post/${post}`} aria-label="Flaschenpost von Lotte öffnen"><i><Flasche w={36} /></i><span>Post für dich</span></a>}<Wasserlinie />
          {s ? <div class="dh-l"><h1>{s.title}</h1><p class="sub">{s.sub}</p></div> : <div class="dh-l"><h1>{eve ? 'Feierabend' : 'Für heute geschafft'}</h1><p class="sub">{eve ? 'Schlaf festigt, was du heute gelernt hast.' : `${plural(d.n, 'Aufgabe', 'Aufgaben')}, ${fmt(d.xp)} XP`}</p></div>}
          <LiveLotte mood={blank ? 'begeistert' : gef} size={172} morph={p.avatar.morph} item={p.avatar.item} licht={lichtVon(z)} />
          {s ? <Btn id="next" full to={s.to}>{fresh && v.cur === 0 ? 'Los geht’s' : s.k === 'resume' ? 'Fortsetzen' : 'Weiterlernen'} <span class="mins">{s.mins} min</span></Btn> : <Btn id="next" full kind="white" to={eve ? '/atmen' : '/play/zeit/10'}>{eve ? 'Eine Minute durchatmen' : 'Noch eine Runde'}</Btn>}{alge > 0 && <Algen tage={alge} fertig={() => { setBlank(true); setTimeout(() => setBlank(false), 6000); klar(); }} />}<Sand /></div>
      </section>
      <section class="card tag-c"><div class="row"><h2>{eve ? 'Dein Abend' : 'Dein Tag'}</h2>{v.cur < 0 ? <small>alles geschafft</small> : <p class="zahl"><b>{v.left}</b> min übrig</p>}</div>
        <DayList v={v} />
        {!eve && <div class="tag-z"><p class="zahl"><b>{fmt(d.xp)}</b> von {fmt(p.goal)} XP <small>{d.xp >= p.goal ? 'Tagesziel erreicht' : 'Tagesziel'}</small></p><Bar v={d.xp / p.goal} label="Tagesziel" /></div>}</section>
      {eve ? <button type="button" class="link c" onClick={() => { play('tap'); skipEvening(); }}>Heute normal weiterlernen</button> : !fresh && v.cur >= 0 && <a class="link c" href="#/play/zeit/10">Nur zehn Minuten Zeit?</a>}
      <Notice eve={eve} left={left} />
    </div>
  );
}
