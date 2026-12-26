import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon, Pearl } from '../components/icons';
import { Kopf, Weiter } from '../components/kopf';
import { Lotte } from '../components/lotte';
import { Stars } from '../components/result';
import { Bar, Btn, Bubbles, Head, Sheet, useWidth } from '../components/ui';
import { Fish, Port, Rays, Scene, Waterline } from '../components/world';
import { lessonsOf } from '../content';
import { BossArt } from '../components/bosses';
import { albSterne } from '../core/alb';
import { BOSSES } from '../core/boss';
import { SUBJECT } from '../content/natwi';
import { kannFrisch } from '../core/aussagen';
import { AREA, CLASSIC_AREAS, EXAM_AREAS } from '../core/areas';
import { areaMastery, areaProgress, isGap, lessonMins, lessonState, nextLesson } from '../core/engine';
import { lessonKey } from '../core/model';
import { BLOCKS, blockDone } from '../core/smart';
import { passOf } from '../core/rounds';
import type { Area, AreaId } from '../core/types';
import { pct } from '../lib/format';
import { irisMs } from '../lib/iris';
import { play } from '../lib/sound';
import { feierStufe, reduced } from '../state/settings';
import { patch, recentAreas, state, today, useStore } from '../state/store';
import { useNext } from './home';

/** Bullauge eines Bereichs: der Rand zeigt, wie viel vom Pfad geschafft ist */
function AreaPort({ a }: { a: Area }) {
  const { p } = useStore(), pr = areaProgress(p, a.id), ls = lessonsOf(a.id).length, done = Math.round(pr * ls), m = areaMastery(p, a.id, today());
  return <a class="acard port-l" href={`#/lernen/${a.id}`} data-w={a.id} data-grow={a.id} aria-label={`${a.name}: ${done} von ${ls} Lektionen${m === null ? '' : `, Beherrschung ${pct(m)}`}`}><Port w={a.id} size={136} v={pr} /><b>{a.short.replace(/(wissen|Grund|Text|Schlauch)(?=[a-zä])/, '$1\u00ad')}</b><small>{pr === 1 ? 'Pfad geschafft' : done ? <><em class="zn">{done}</em> von {ls}</> : `${ls} Lektionen`}</small></a>;
}
/** Zwei Türen auf der Lernseite: der Weg durch den Stoff und alles zum Nachschlagen */
export const LearnTabs = ({ on }: { on: 'pfade' | 'bib' }) => <nav class="seg ltabs" aria-label="Lernen">{([['pfade', '/lernen', 'Bereiche'], ['bib', '/bibliothek', 'Bibliothek']] as const).map(([k, to, l]) => <a key={k} href={`#${to}`} class={on === k ? 'on' : ''} aria-current={on === k ? 'page' : undefined}>{l}</a>)}</nav>;
export function Learn() {
  const { p } = useStore(), next = useNext().find(x => x.kind === 'lesson' && x.area && AREA[x.area].exam)?.area ?? recentAreas().find(x => AREA[x].exam) ?? 'natwi', a = AREA[next], n = nextLesson(p, a.id), ls = lessonsOf(a.id).length, done = BLOCKS.filter(b => blockDone(p, b.id)).length;
  return <div class="page learnp"><Kopf w={a.id} title="Lernen" sub="Sieben Bereiche wie im TMSnat" oben={<a class="round" href="#/suche" aria-label="Alles durchsuchen"><Icon n="search" s={22} /></a>}>
      <a class="acard feat kopf-u" href={`#/lernen/${a.id}`} data-w={a.id} data-grow={a.id}><span class="feat-t"><b>{a.name}</b><small>{n ? `Als Nächstes: ${n.lesson.title}` : 'Pfad geschafft'}</small><Bar v={(n?.i ?? ls) / ls} label={`${a.name}: ${n?.i ?? ls} von ${ls} Lektionen`} /></span><Weiter /></a></Kopf><LearnTabs on="pfade" />
    <div class="acards">{EXAM_AREAS.filter(x => x !== a).map(x => <AreaPort key={x.id} a={x} />)}</div>
    {done < BLOCKS.length && <a class="alt placel" href="#/play/einstufung" data-w="see"><Icon n="ruler" s={28} /><span><b>{done ? 'Einstufung fortsetzen' : 'Einstufungstest'}</b><small>{done ? `${done} von ${BLOCKS.length} Teilen fertig` : 'Lücken finden, Bekanntes überspringen'}</small></span><Icon n="chev" s={18} /></a>}</div>;
}
export function Classic() {
  return <div class="page learnp"><Head title="Klassik-Module" back="/bibliothek" sub="Vier Teile des früheren TMS" /><p class="mut secp">Im TMSnat kommen sie nicht mehr vor. Als Gehirntraining sind sie trotzdem gut. Zum Gesamtfortschritt zählen sie nicht.</p><div class="acards c4">{CLASSIC_AREAS.map(x => <AreaPort key={x.id} a={x} />)}</div></div>;
}

const ZONES = ['Ufer', 'Seerosen', 'Freiwasser', 'Dämmerzone', 'Grund'];
/** Felsvorsprung am Rand mit dem, was in dieser Tiefe wächst */
const LEDGE = 'M0 26C40 12 92 14 118 40c16 18 6 40-22 50-34 14-66 10-96 30Z';
function Ledge({ y, right, z }: { y: number; right: boolean; z: number }) {
  return <svg class={`ledge ${right ? 'r' : ''} z${z}`} style={{ top: `${y}px` }} viewBox="0 -90 140 210" aria-hidden="true">
    {z < 2 ? <g class="sway2" style={{ transformOrigin: '40px 20px' }}><path class="lg-l" d="M34 22C20-6 44-24 32-62c18 22 12 44 14 84ZM52 22c-4-20 14-32 8-56 18 18 8 40 4 56ZM18 24C10 6 18-8 10-26c14 12 14 34 18 50Z" /></g>
      : z === 2 ? <g fill="none" class="lg-c" stroke-linecap="round"><path d="M44 24V-14M44 4 24-16V-34M44-6l18-16V-42M24-16 10-26M62-22l14-8" stroke-width="9" /><path d="M86 30V6M86 16 98 4" stroke-width="7" /></g>
        : <g><path class="lg-m" d="M30 26C30 6 40-8 54-8S78 6 78 24ZM74 30c0-10 6-18 14-18s14 8 14 20Z" /><g class="lg-g"><circle cx="46" cy="6" r="4" /><circle cx="60" cy="0" r="3" /><circle cx="64" cy="14" r="4" /><circle cx="90" cy="22" r="3" /></g></g>}
    <path class="lg-r" d={LEDGE} /><path class="lg-t" d="M0 26C40 12 92 14 118 40c-30-14-80-14-118 2Z" /></svg>;
}
/** Lernpfad als Tauchgang: Über Wasser hell, mit jeder Lektion tiefer und dunkler. Geschafftes reiht sich zur Perlenkette. */
export function AreaPath({ id }: { id: AreaId }) {
  const { p } = useStore(), a = AREA[id], ls = lessonsOf(id), cur = nextLesson(p, id)?.i ?? -1, [open, set] = useState<number | null>(null), [ref, W] = useWidth(360), at = useRef<HTMLButtonElement>(null);
  // Eine frisch geschaffte Lektion fädelt ihre Perle sichtbar auf
  const [neu] = useState(() => (feierStufe() >= 2 ? (p.rec[`perle:${id}`] ?? 0) - 1 : -1)), [da, setDa] = useState(neu < 0), perle = useRef<HTMLSpanElement>(null), ziel = neu >= 0 ? neu : cur;
  // Erst die Seite, dann abtauchen bis zur aktuellen Lektion
  useEffect(() => { if (ziel < 2) { scrollTo(0, 0); return; } const ms = irisMs(), dive = (smooth: boolean) => at.current?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' }); if (!ms || reduced()) { dive(!reduced() && scrollY < 10); return; } const t = setTimeout(() => dive(true), ms); return () => clearTimeout(t); }, [id]);
  const n = ls.length, step = 136, amp = Math.min(100, W * .24), X = (i: number) => W / 2 + (i === n - 1 ? 0 : Math.sin(i * 1.050 + .6) * amp), Y = (i: number) => 104 + i * step + (i === n - 1 ? 56 : 0), H = Y(n - 1) + 250, z = (i: number) => Math.min(4, Math.floor(i / Math.ceil(n / 5)));
  const seg = (i: number) => `M${X(i)} ${Y(i)}C${X(i)} ${Y(i) + step * .55} ${X(i + 1)} ${Y(i + 1) - step * .55} ${X(i + 1)} ${Y(i + 1)}`;
  // Punkt auf dem Seil vor Lektion j, t von 0 bis 1
  const punkt = (j: number, t: number): [number, number] => { if (j === 0) return [X(0), t * Y(0)]; const u = 1 - t, b = (p0: number, c0: number, c1: number, p1: number) => u * u * u * p0 + 3 * u * u * t * c0 + 3 * u * t * t * c1 + t * t * t * p1; return [b(X(j - 1), X(j - 1), X(j), X(j)), b(Y(j - 1), Y(j - 1) + step * .55, Y(j) - step * .55, Y(j))]; };
  const weg = useRef(punkt); weg.current = punkt;
  useEffect(() => {
    if (p.rec[`perle:${id}`]) patch({ rec: { ...state().p.rec, [`perle:${id}`]: 0 } });
    if (neu < 0) return; let lauf: Animation | undefined;
    const t = setTimeout(() => {
      play('thread');
      lauf = perle.current?.animate(Array.from({ length: 25 }, (_, k) => { const [x, y] = weg.current(neu, k / 24); return { transform: `translate(${x}px,${y}px)`, opacity: 1 }; }), { duration: 1300, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'both' });
      if (lauf) lauf.onfinish = () => setDa(true);
    }, irisMs() + 700);
    return () => { clearTimeout(t); lauf?.cancel(); };
  }, []);
  return (
    <div class="dive" data-w={id}>
      <div class="dive-top"><a class="round" href={a.exam ? '#/lernen' : '#/klassik'} aria-label="Zurück zu allen Bereichen"><Icon n="left" s={22} /></a><div><h1>{a.name}</h1><p>{a.official}</p></div>{id === 'natwi' ? <a class="round" href="#/themen" aria-label="Themenkarte"><Icon n="map" s={22} /></a> : null}</div>
      <div class="water" ref={ref} style={{ height: `${H}px` }}><Waterline /><Rays /><Bubbles n={7} />
        <div class="ledges" aria-hidden="true">{ls.map((_, i) => i > 0 && i < n - 1 && i % 2 === 1 && <Ledge key={i} y={Y(i) - 40} right={X(i) < W / 2 ? W > 560 : W <= 560} z={z(i)} />)}</div>
        <div class="shoal" style={{ top: `${H * .3}px` }} aria-hidden="true"><svg viewBox="-30 -30 160 80">{[[0, 0, 1], [38, -14, .8], [44, 16, .9], [82, 2, .7], [92, -20, .6]].map(([x, y, s], i) => <Fish key={i} x={x} y={y} s={s} c="fsh" />)}</svg></div>
        <div class="shoal b" style={{ top: `${H * .58}px` }} aria-hidden="true"><svg viewBox="-30 -30 160 80">{[[0, 0, 1.2], [46, 14, .9], [70, -12, .8]].map(([x, y, s], i) => <Fish key={i} x={x} y={y} s={s} c="fsh" />)}</svg></div>
        <div class="glim" style={{ top: `${H * .66}px` }} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 9) % 97}%`, top: `${(i * 53 + 11) % 98}%`, animationDelay: `${-(i * .83) % 6}s` }} />)}</div>
        <Scene w={id} cls="lair" />
        <svg class="rope" width={W} height={H} aria-hidden="true">{ls.slice(0, -1).map((_, i) => <path key={i} d={seg(i)} class={i < cur || cur < 0 ? 'done' : ''} />)}</svg>
        {ls.map((_, i) => i % Math.ceil(n / 5) === 0 && i < n - 1 && <span class={`depthm ${W < 700 && i > 0 && (X(i - 1) + X(i)) / 2 < W / 2 ? 'r' : ''}`} key={`d${i}`} style={{ top: `${Y(i) - 66}px` }}>{i * 5} m, {ZONES[z(i)]}</span>)}
        {ls.map((l, i) => {
          const s = lessonState(p, id, i), st = p.lessons[lessonKey(id, l.id)], boss = l.id === 'boss', side = X(i) > W / 2 + 8 ? 'l' : 'r';
          return <div key={l.id} class={`nodew ${s} ${i === cur ? 'cur' : ''} ${boss ? 'boss' : ''} ${i === neu ? (da ? 'neu' : 'kommt') : ''}`} style={{ left: `${X(i)}px`, top: `${Y(i)}px` }}>
            <button type="button" ref={i === ziel ? at : undefined} onClick={() => { play('bubble'); set(i); }} aria-label={`${boss ? 'Finale' : `Lektion ${i + 1}`}: ${l.title}, ${s === 'locked' ? 'gesperrt' : s === 'passed' ? 'bestanden' : 'offen'}`}>{boss ? <BossArt area={id} size={150} still name={BOSSES[id].name} {...(s === 'passed' && !albSterne(p, id) ? { alb: 'gestalt' as const } : { mood: s === 'passed' ? 'calm' as const : 'idle' as const })} t={id === 'quanti' ? .5 : .1} /> : <span class="num">{i + 1}</span>}</button>
            <span class={`nl ${boss ? 'b' : side}`}><b>{boss ? BOSSES[id].name : l.title}</b>{boss && <small>{s !== 'passed' ? l.title : albSterne(p, id) ? 'Auch als Albtraum besiegt' : 'Als Albtraum zurück'}</small>}{id === 'natwi' && SUBJECT[l.id] && <small>{SUBJECT[l.id]}</small>}{s === 'passed' && <Stars n={st!.stars} />}</span>
          </div>;
        })}
        {neu >= 0 && !da && <span class="perle-lauf" ref={perle} aria-hidden="true"><Pearl s={32} /></span>}
        {cur >= 0 && cur < n - 1 && <div class="diver" style={{ left: `${Math.max(4, Math.min(W - 88, X(cur) + (X(cur) > W / 2 ? 44 : -130)))}px`, top: `${Y(cur) - 112}px` }}><Lotte size={84} morph={p.avatar.morph} item={p.avatar.item} mood="happy" /></div>}
      </div>
      {open !== null && <LessonSheet id={id} i={open} close={() => set(null)} />}
    </div>
  );
}
function LessonSheet({ id, i, close }: { id: AreaId; i: number; close: () => void }) {
  const { p } = useStore(), ls = lessonsOf(id), l = ls[i], s = lessonState(p, id, i), st = p.lessons[lessonKey(id, l.id)], boss = l.id === 'boss', base = `/lesson/${id}/${l.id}`;
  const ph: [string, string, string, boolean, string][] = [['A', 'Lernen', `${l.learn.length} Karten mit Beispielen und Verständnisfragen`, !!st?.learn, 'learn'], ['B', 'Üben', 'Leicht nach schwer, mit Erklärung zu jeder Antwort', !!st?.practice, 'practice'], ['C', 'Abschlusstest', `Mit Zeitlimit, ohne Hilfe. Bestanden ab ${pct(passOf(l))}`, !!st?.passed, 'test']];
  const next = st?.passed ? 'practice' : st?.practice ? 'test' : st?.learn ? 'practice' : 'learn';
  return <Sheet label={l.title} onClose={close}><div class="lsheet" data-w={id}>
    <span class="tag">{boss ? 'Finale' : `Lektion ${i + 1}`}{s !== 'locked' && `, etwa ${lessonMins(id, l)} min`}</span>{isGap(p, id, l) && <span class="tag gapt">Lücke aus der Einstufung</span>}{boss && <div class="b-hero sm"><Scene w={id} /><BossArt area={id} size={150} still name={BOSSES[id].name} {...(s === 'passed' && !albSterne(p, id) ? { alb: 'gestalt' as const } : { mood: s === 'passed' ? 'calm' as const : 'idle' as const })} t={.12} /></div>}<h2>{boss ? BOSSES[id].name : l.title}</h2><p class="mut">{boss ? `${l.title}: ${l.sub}` : l.sub}</p>
    {s === 'locked' ? <><div class="lockmsg"><Icon n="lock" /><p>Öffnet sich, sobald du <b>{ls[i - 1].title}</b> bestanden hast.</p></div><Btn full kind="soft" onClick={close}>Alles klar</Btn></>
      : boss ? <><p>{BOSSES[id].story} Aufgaben aus dem ganzen Pfad, mit Zeitlimit und ohne Hilfe. Bestanden ab {pct(passOf(l))}.{st && ` Bisher am besten: ${pct(st.best)}.`}</p>{s === 'passed' ? <><p class="alb-n"><Icon n="moon" s={18} />{albSterne(p, id) ? 'Den Albtraum hast du auch besiegt.' : `${BOSSES[id].name} ist als Albtraum zurück: nur schwere Aufgaben und neue Angriffe.`}</p><Btn full hue={AREA[id].hue} to={`/play/alb/${id}`}>{albSterne(p, id) ? 'Noch einmal in den Albtraum' : 'Zum Albtraum-Boss'}</Btn><Btn full kind="ghost" to={`${base}/test`}>Ersten Kampf wiederholen</Btn></> : <Btn full hue={AREA[id].hue} to={`${base}/test`}>Zum Bosskampf</Btn>}</>
        : <><ol class="phases">{ph.map(([c, n, d, ok, k]) => <li key={k} class={ok ? 'ok' : k === next ? 'nx' : ''}><a href={`#${base}/${k}`}><span>{ok ? <Icon n="check" s={18} w={3} /> : c}</span><div><b>{n}</b><small>{d}</small></div><Icon n="chev" s={18} /></a></li>)}</ol>
          {st && st.tries > 0 && <p class="mut sm">Bestes Testergebnis: {pct(st.best)}, {st.tries} {st.tries === 1 ? 'Versuch' : 'Versuche'}</p>}
          <Btn full hue={AREA[id].hue} to={`${base}/${next}`}>{st?.passed ? 'Noch einmal üben' : next === 'learn' ? 'Starten' : next === 'practice' ? 'Weiter mit Üben' : 'Zum Abschlusstest'}</Btn>
          {st?.passed && kannFrisch(`${id}/${l.id}`) && <Btn full kind="soft" to={`/play/frisch/${id}/${l.id}`}>In 60 Sekunden auffrischen</Btn>}
          {!st?.passed && next !== 'test' && <a class="link c" href={`#${base}/test`}>Kannst du schon? Direkt zum Abschlusstest</a>}</>}
  </div></Sheet>;
}
