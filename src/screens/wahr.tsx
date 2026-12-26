import { useEffect, useRef, useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Tauchraum } from '../components/tauchraum';
import { Btn, Ring } from '../components/ui';
import { lessonOf } from '../content';
import { merksatz, type Aussage } from '../content/aussagen';
import { AREA } from '../core/areas';
import { frisch, lektOf, ziehe } from '../core/aussagen';
import type { AreaId } from '../core/types';
import { newSeed } from '../lib/rng';
import { play } from '../lib/sound';
import { ausMerken, drillDone, state, today } from '../state/store';
import { DrillEnd } from './calc';
import { Gone } from './lesson';

type Antwort = [Aussage, boolean];
/** Karte, die dem Finger folgt: nach rechts wahr, nach links falsch */
function Karte({ a, wahl, tipp }: { a: Aussage; wahl: boolean | null; tipp: (wahr: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null), cb = useRef(tipp); cb.current = tipp; const { area, l } = lektOf(a), ok = wahl === a.ok, zu = wahl !== null;
  useEffect(() => {
    const el = ref.current; if (!el || zu) return; let id = -1, x0 = 0, y0 = 0, t0 = 0, dx = 0, zieht = false;
    const setze = () => { el.style.setProperty('--x', `${dx}px`); el.style.setProperty('--n', String(Math.max(-1, Math.min(1, dx / 110)))); };
    const los = (e: PointerEvent) => { if (id >= 0 || e.button || e.clientX < 26) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; dx = 0; zieht = false; el.classList.remove('frei'); };
    const geht = (e: PointerEvent) => { if (e.pointerId !== id) return; const ax = e.clientX - x0, ay = e.clientY - y0; if (!zieht) { if (Math.abs(ax) < 8) return; if (Math.abs(ay) > Math.abs(ax) * 1.3) { id = -1; return; } zieht = true; el.setPointerCapture(id); } dx = ax; setze(); };
    const ende = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; el.classList.add('frei'); const flott = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .5 && Math.abs(dx) > 44, weit = Math.abs(dx) > Math.min(130, innerWidth * .27), r = dx > 0; dx = 0; setze(); if (e.type === 'pointerup' && (flott || weit)) cb.current(r); };
    el.addEventListener('pointerdown', los); el.addEventListener('pointermove', geht); el.addEventListener('pointerup', ende); el.addEventListener('pointercancel', ende);
    return () => { el.removeEventListener('pointerdown', los); el.removeEventListener('pointermove', geht); el.removeEventListener('pointerup', ende); el.removeEventListener('pointercancel', ende); };
  }, [a.id, zu]);
  return <div class={`wf-k ${zu ? (ok ? 'ok' : 'no') : ''}`} ref={ref} data-noswipe><p class="wf-t"><AreaIcon a={area} s={20} />{l.title}</p><p class="wf-s">{inline(a.t)}</p>
    {!zu && <><span class="wf-st r" aria-hidden="true">wahr</span><span class="wf-st l" aria-hidden="true">falsch</span></>}
    {zu && <div class={`bild-a ${ok ? 'ok' : 'no'}`} role="status"><b><Icon n={ok ? 'check' : 'x'} s={20} w={3} />{ok ? `Richtig, das ist ${a.ok ? 'wahr' : 'falsch'}` : `Nein, das ist ${a.ok ? 'wahr' : 'falsch'}`}</b><p>{inline(a.warum)}</p></div>}</div>;
}
/** Eine Runde. sek: Wer auffrischt, hat eine Minute; die laufende Karte darf man immer zu Ende bringen */
function Spiel({ list, titel, raus, sek, ende }: { list: Aussage[]; titel: string; raus: string; sek?: number; ende: (l: Antwort[], secs: number) => void }) {
  const [i, setI] = useState(0), [wahl, setWahl] = useState<boolean | null>(null), [rest, setRest] = useState(sek ?? 0), log = useRef<Antwort[]>([]), t0 = useRef(Date.now()), a = list[i];
  useEffect(() => { if (!sek) return; const h = setInterval(() => setRest(Math.max(0, Math.ceil(sek - (Date.now() - t0.current) / 1000))), 250); return () => clearInterval(h); }, []);
  const tipp = (w: boolean) => { if (wahl !== null) return; const ok = w === a.ok; log.current.push([a, ok]); setWahl(w); play(ok ? 'right' : 'wrong'); };
  const next = () => { if (wahl === null) return; if (i + 1 < list.length && !(sek && rest <= 0)) { setWahl(null); setI(i + 1); scrollTo(0, 0); play('tap'); return; } ende(log.current, Math.min(600, (Date.now() - t0.current) / 1000)); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (document.querySelector('.sheet') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowLeft') tipp(false); else if (e.key === 'ArrowRight') tipp(true); else if (e.key === 'Enter' && wahl !== null && !(e.target as HTMLElement).closest('button,a')) next(); else return; e.preventDefault(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  return <Tauchraum w={lektOf(a).area} h={titel} v={(i + (wahl !== null ? 1 : 0)) / list.length} cls="wf" raus={raus} frag={i > 0} tag={sek ? <span class="wf-u" role="timer" aria-label={`Noch ${rest} Sekunden`}><Ring v={rest / sek} size={46} w={5}><b>{rest}</b></Ring></span> : <span class="tag">{i + 1} von {list.length}</span>}
    dock={wahl === null ? <><button type="button" class="btn wf-b" onClick={() => tipp(false)}><Icon n="left" s={22} />Falsch</button><button type="button" class="btn wf-b" onClick={() => tipp(true)}>Wahr<Icon n="right" s={22} /></button></> : <Btn full onClick={next}>{i + 1 < list.length && !(sek && rest <= 0) ? 'Weiter' : 'Auswerten'}</Btn>}>
    <main class="play-main"><div class="wf-h" key={a.id}>{i + 1 < list.length && <i class="wf-x x1" />}{i + 2 < list.length && <i class="wf-x x2" />}<Karte a={a} wahl={wahl} tipp={tipp} /></div></main></Tauchraum>;
}
type Ende = { l: Antwort[]; xp: number; pearls: number; record: boolean };
const fertig = (key: string, l: Antwort[], secs: number): Ende => { const good = l.filter(x => x[1]).length; ausMerken(l.map(([a, ok]) => [a.id, ok])); const r = drillDone(key, Math.round(good / Math.max(1, l.length) * 100), { xp: good * 2, n: l.length, ok: good, secs }); play(good / l.length >= .8 ? 'pass' : 'pearl'); return { l, ...r }; };
const Saetze = ({ t, l }: { t: string; l: Aussage[] }) => <section class="card wf-l"><h2>{t}</h2><ul>{l.map(a => <li key={a.id}><Icon n="check" s={20} w={2.6} /><p>{inline(merksatz(a))}</p></li>)}</ul></section>;

/** Zwölf Aussagen quer durch alles Gelernte */
export function Wahr() {
  const [n, set] = useState(0); return <Runde key={n} neu={() => set(n + 1)} />;
}
function Runde({ neu }: { neu: () => void }) {
  const [list] = useState(() => ziehe(state().p, today(), newSeed())), [end, set] = useState<Ende | null>(null);
  if (!end) return <Spiel list={list} titel="Wahr oder falsch" raus="/training" ende={(l, s) => set(fertig('wahr', l, s))} />;
  const good = end.l.filter(x => x[1]).length, bad = end.l.filter(x => !x[1]).map(x => x[0]);
  return <DrillEnd title={`${good} von ${end.l.length}`} sub={bad.length ? 'Was daneben ging, kommt morgen zuerst wieder.' : 'Keine einzige Aussage hat dich hereingelegt.'} {...end} mood={good / end.l.length >= .8 ? 'wow' : 'happy'} stats={[]} actions={<><DayNext /><Btn full kind="soft" onClick={neu}>Noch eine Runde</Btn></>}>{bad.length > 0 && <Saetze t="So stimmt es" l={bad} />}</DrillEnd>;
}
/** Eine bestandene Lektion in einer Minute wieder wach machen */
export function Frisch({ area, id }: { area: AreaId; id: string }) {
  const l = AREA[area] && lessonOf(area, id), k = `${area}/${id}`, [n, setN] = useState(0), [end, set] = useState<Ende | null>(null), [list, setL] = useState(() => frisch(state().p, k, newSeed()));
  if (!l || !list.length) return <Gone text="Zu dieser Lektion gibt es nichts aufzufrischen." to="/lernen" />;
  if (!end) return <Spiel key={n} list={list} titel={`${l.title} auffrischen`} raus={`/lernen/${area}`} sek={60} ende={(x, s) => set(fertig(`frisch:${k}`, x, s))} />;
  const good = end.l.filter(x => x[1]).length;
  return <DrillEnd hue={AREA[area].hue} title={good === end.l.length ? 'Sitzt noch' : `${good} von ${end.l.length}`} sub={`${l.title}: das Wichtigste auf einen Blick.`} {...end} mood={good === end.l.length ? 'wow' : 'happy'} stats={[]} actions={<><DayNext />{good < end.l.length && <Btn full kind="soft" to={`/lesson/${area}/${id}/practice`}>Richtig üben</Btn>}<Btn full kind="ghost" onClick={() => { setL(frisch(state().p, k, newSeed())); set(null); setN(n + 1); }}>Noch einmal</Btn></>}><Saetze t="Das solltest du wissen" l={list} /></DrillEnd>;
}
