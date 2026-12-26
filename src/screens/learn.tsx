import { useEffect, useRef, useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { Lotte } from '../components/lotte';
import { Stars } from '../components/result';
import { Bar, Btn, Bubbles, Head, Sheet, useWidth } from '../components/ui';
import { lessonsOf } from '../content';
import { BossArt } from '../components/bosses';
import { BOSSES } from '../core/boss';
import { SUBJECT } from '../content/natwi';
import { AREA, CLASSIC_AREAS, EXAM_AREAS } from '../core/areas';
import { areaMastery, areaProgress, lessonMins, lessonState, nextLesson } from '../core/engine';
import { lessonKey } from '../core/model';
import { passOf } from '../core/rounds';
import type { Area, AreaId } from '../core/types';
import { pct } from '../lib/format';
import { reduced } from '../state/settings';
import { today, useStore } from '../state/store';

function AreaCard({ a }: { a: Area }) {
  const { p } = useStore(), pr = areaProgress(p, a.id), n = nextLesson(p, a.id), m = areaMastery(p, a.id, today()), ls = lessonsOf(a.id).length, done = Math.round(pr * ls);
  return <a class="acard" href={`#/lernen/${a.id}`} style={{ '--h': a.hue } as Record<string, number>}><span class="ai"><AreaIcon a={a.id} s={28} /></span><span class="tx"><b>{a.name}</b><small>{pr === 1 ? 'Pfad abgeschlossen' : done ? `Als Nächstes: ${n!.lesson.title}` : a.blurb}</small><Bar v={pr} label={`${a.name}: ${done} von ${ls} Lektionen`} /></span><span class="rt">{a.exam ? <><b>{a.n}</b><small>Aufg.</small></> : null}{m !== null && <small class="m">{pct(m)}</small>}</span></a>;
}
export function Learn() {
  return <div class="page"><Head title="Lernen" sub="Sieben Bereiche, so wie sie der TMSnat ab Mai 2027 prüft" />
    <div class="quick"><a href="#/themen" style={{ '--h': 165 } as Record<string, number>}><span class="ai"><Icon n="map" s={26} /></span><b>Themenkarte</b><small>Was sitzt, was fehlt?</small></a><a href="#/lexikon" style={{ '--h': 262 } as Record<string, number>}><span class="ai"><Icon n="book" s={26} /></span><b>Nachschlagen</b><small>Formeln und Begriffe</small></a></div>
    <div class="acards">{EXAM_AREAS.map(a => <AreaCard key={a.id} a={a} />)}</div>
    <h2 class="sec">Klassik-Module</h2><p class="mut secp">Teile des früheren TMS, die im TMSnat nicht mehr vorkommen. Gut als Gehirntraining, aber für die neue Prüfung nicht nötig. Sie zählen deshalb nicht zum Gesamtfortschritt.</p>
    <div class="acards">{CLASSIC_AREAS.map(a => <AreaCard key={a.id} a={a} />)}</div></div>;
}

const ZONES = ['Ufer', 'Seerosen', 'Freiwasser', 'Dämmerzone', 'Grund'];
/** Lernpfad als Tauchgang: oben hell und flach, unten dunkel und tief */
export function AreaPath({ id }: { id: AreaId }) {
  const { p } = useStore(), a = AREA[id], ls = lessonsOf(id), cur = nextLesson(p, id)?.i ?? -1, [open, set] = useState<number | null>(null), [ref, W] = useWidth(360), at = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (cur > 1) at.current?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); else scrollTo(0, 0); }, [id]);
  const step = 132, amp = Math.min(96, W * .24), X = (i: number) => W / 2 + (i === ls.length - 1 ? 0 : Math.sin(i * 1.050 + .6) * amp), Y = (i: number) => 74 + i * step + (i === ls.length - 1 ? 26 : 0), H = Y(ls.length - 1) + 170;
  const seg = (i: number) => `M${X(i)} ${Y(i)}C${X(i)} ${Y(i) + step * .55} ${X(i + 1)} ${Y(i + 1) - step * .55} ${X(i + 1)} ${Y(i + 1)}`;
  return (
    <div class="dive" style={{ '--h': a.hue } as Record<string, number>}>
      <div class="dive-top"><a class="round" href="#/lernen" aria-label="Zurück zu allen Bereichen"><Icon n="left" s={22} /></a><div><h1>{a.name}</h1><p>{a.official}</p></div>{id === 'natwi' && <a class="round" href="#/themen" aria-label="Themenkarte"><Icon n="map" s={22} /></a>}</div>
      <div class="water" ref={ref} style={{ height: `${H}px` }}><Bubbles n={16} />
        <svg class="waves" viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14q37-14 75 0t75 0 75 0 75 0 75 0 75 0 75 0 75 0V0H0Z" /></svg>
        <svg class="rope" width={W} height={H} aria-hidden="true">{ls.slice(0, -1).map((_, i) => <path key={i} d={seg(i)} class={i < cur || cur < 0 ? 'done' : ''} />)}</svg>
        {ls.map((_, i) => i % Math.ceil(ls.length / 5) === 0 && i < ls.length - 1 && <span class="depthm" key={`d${i}`} style={{ top: `${Y(i) - 52}px` }}>{i * 5} m · {ZONES[Math.min(4, Math.floor(i / Math.ceil(ls.length / 5)))]}</span>)}
        {ls.map((l, i) => {
          const s = lessonState(p, id, i), st = p.lessons[lessonKey(id, l.id)], boss = l.id === 'boss', side = X(i) > W / 2 + 8 ? 'l' : 'r';
          return <div key={l.id} class={`nodew ${s} ${i === cur ? 'cur' : ''} ${boss ? 'boss' : ''}`} style={{ left: `${X(i)}px`, top: `${Y(i)}px` }}>
            <button type="button" ref={i === cur ? at : undefined} onClick={() => set(i)} aria-label={`${boss ? 'Finale' : `Lektion ${i + 1}`}: ${l.title}, ${s === 'locked' ? 'gesperrt' : s === 'passed' ? 'bestanden' : 'offen'}`}>{boss ? <BossArt area={id} size={104} still name={BOSSES[id].name} mood={s === 'passed' ? 'calm' : 'idle'} t={id === 'quanti' ? .5 : .1} /> : s === 'locked' ? <Icon n="lock" s={26} /> : s === 'passed' ? <Icon n="check" s={30} w={3.200} /> : <span class="num">{i + 1}</span>}</button>
            {s === 'passed' && <Stars n={st!.stars} />}
            <span class={`nl ${boss ? 'b' : side}`}><b>{boss ? BOSSES[id].name : l.title}</b>{boss && <small>{l.title}</small>}{id === 'natwi' && SUBJECT[l.id] && <small>{SUBJECT[l.id]}</small>}</span>
          </div>;
        })}
        {cur >= 0 && <div class="diver" style={{ left: `${Math.max(4, Math.min(W - 78, X(cur) + (X(cur) > W / 2 ? 40 : -114)))}px`, top: `${Y(cur) - 104}px` }}><Lotte size={74} morph={p.avatar.morph} item={p.avatar.item} mood="happy" /></div>}
      </div>
      {open !== null && <LessonSheet id={id} i={open} close={() => set(null)} />}
    </div>
  );
}
function LessonSheet({ id, i, close }: { id: AreaId; i: number; close: () => void }) {
  const { p } = useStore(), ls = lessonsOf(id), l = ls[i], s = lessonState(p, id, i), st = p.lessons[lessonKey(id, l.id)], boss = l.id === 'boss', base = `/lesson/${id}/${l.id}`;
  const ph: [string, string, string, boolean, string][] = [['A', 'Lernen', `${l.learn.length} Karten mit Beispielen und Verständnisfragen`, !!st?.learn, 'learn'], ['B', 'Üben', 'Leicht nach schwer, mit Erklärung zu jeder Antwort', !!st?.practice, 'practice'], ['C', 'Abschlusstest', `Mit Zeitlimit, ohne Hilfe. Bestanden ab ${pct(passOf(l))}`, !!st?.passed, 'test']];
  const next = st?.passed ? 'practice' : st?.practice ? 'test' : st?.learn ? 'practice' : 'learn';
  return <Sheet label={l.title} onClose={close}><div class="lsheet" style={{ '--h': AREA[id].hue } as Record<string, number>}>
    <span class="tag">{boss ? 'Finale' : `Lektion ${i + 1}`}{s !== 'locked' && ` · ca. ${lessonMins(id, l)} min`}</span>{boss && <div class="b-hero sm"><BossArt area={id} size={150} still name={BOSSES[id].name} mood={s === 'passed' ? 'calm' : 'idle'} t={.12} /></div>}<h2>{boss ? BOSSES[id].name : l.title}</h2><p class="mut">{boss ? `${l.title}: ${l.sub}` : l.sub}</p>
    {s === 'locked' ? <><div class="lockmsg"><Icon n="lock" /><p>Öffnet sich, sobald du <b>{ls[i - 1].title}</b> bestanden hast.</p></div><Btn full kind="soft" onClick={close}>Alles klar</Btn></>
      : boss ? <><p>{BOSSES[id].story} Aufgaben aus dem ganzen Pfad, mit Zeitlimit und ohne Hilfe. Bestanden ab {pct(passOf(l))}.{st && ` Bisher am besten: ${pct(st.best)}.`}</p><Btn full hue={AREA[id].hue} to={`${base}/test`}>{s === 'passed' ? 'Revanche' : 'Zum Bosskampf'}</Btn></>
        : <><ol class="phases">{ph.map(([c, n, d, ok, k]) => <li key={k} class={ok ? 'ok' : k === next ? 'nx' : ''}><a href={`#${base}/${k}`}><span>{ok ? <Icon n="check" s={18} w={3} /> : c}</span><div><b>{n}</b><small>{d}</small></div><Icon n="chev" s={18} /></a></li>)}</ol>
          {st && st.tries > 0 && <p class="mut sm">Bestes Testergebnis: {pct(st.best)} · {st.tries} {st.tries === 1 ? 'Versuch' : 'Versuche'}</p>}
          <Btn full hue={AREA[id].hue} to={`${base}/${next}`}>{st?.passed ? 'Noch einmal üben' : next === 'learn' ? 'Starten' : next === 'practice' ? 'Weiter mit Üben' : 'Zum Abschlusstest'}</Btn>
          {!st?.passed && next !== 'test' && <a class="link c" href={`#${base}/test`}>Kannst du schon? Direkt zum Abschlusstest</a>}</>}
  </div></Sheet>;
}
