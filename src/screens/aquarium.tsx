import { useEffect, useRef, useState } from 'preact/hooks';
import { BossArt } from '../components/bosses';
import { DekoArt } from '../components/deko';
import { Wasserlinie } from '../components/himmel';
import { Icon, Pearl } from '../components/icons';
import { Lotte } from '../components/lotte';
import { Leben } from '../components/meer';
import { inline } from '../components/rich';
import { Bar, Btn, Bubbles, Head, px, useWidth } from '../components/ui';
import { BRIDGES } from '../content/merken';
import { AREAS } from '../core/areas';
import { GROW, growNext, lotteStep } from '../core/grow';
import { BOSSES } from '../core/boss';
import { isPassed } from '../core/engine';
import { clampAt, DEKO, dekoLock, GUEST, guests, MEAL_PEARLS, owns, placed, posOf, slotsFree, stageOf, STAGES, type Deko, type Zone } from '../core/tank';
import type { AreaId } from '../core/types';
import { fmt, soft } from '../lib/format';
import { play } from '../lib/sound';
import { buyDeko, canFeed, dayOf, feed, moveDeko, patch, PULSE_MIN, state, today, toggleDeko, useStore } from '../state/store';
import { Tier } from '../components/karten';
import { gaeste } from '../core/album';
import { feierStufe } from '../state/settings';
import { useNext } from './home';

/** Blickrichtung der Zeichnungen: nach links oder von oben gesehen */
const LINKS = ['kugelfisch', 'kalmar', 'blauwal', 'quastenflosser'], OBEN = ['rochen', 'schildkroete'];
interface Thing { key: string; name: string; zone: Zone; size: number; at: [number, number]; boss?: AreaId }
const HEIGHT = [300, 330, 365, 400, 435, 470];
/** Das Becken. Im Bearbeiten-Modus lassen sich alle Dinge mit Finger, Maus oder Pfeiltasten verschieben. */
export function Tank({ edit, onTap, meal = 0, mini }: { edit?: boolean; onTap?: (key: string) => void; meal?: number; mini?: boolean }) {
  const { p } = useStore(), st = stageOf(p.count.lessons), [ref, W] = useWidth(358), k = Math.min(1.7, W / 360) * (mini ? .8 : 1), H = Math.round((mini ? 190 : HEIGHT[st]) * (mini ? 1 : Math.min(1.35, Math.max(1, W / 480)))), air = Math.round(46 * k);
  const [drag, setDrag] = useState<{ key: string; at: [number, number] } | null>(null), from = useRef<{ x: number; y: number; at: [number, number]; r: DOMRect } | null>(null);
  const all = placed(p), things: Thing[] = [...all.filter(d => d.zone !== 'light').map(d => ({ key: d.id, name: d.name, zone: d.zone, size: d.size, at: d.at })), ...guests(p).map(a => ({ key: `boss-${a}`, name: BOSSES[a].name, boss: a, ...GUEST[a] })), { key: 'lotte', name: 'Lotte', zone: 'swim', size: 118, at: [50, 55] }];
  const lit = (id: string) => all.some(d => d.id === id);
  // Was neu dazugekommen ist, schwimmt oder sinkt einmal sichtbar herein
  const tiere = gaeste(p), offen = [...things.filter(t => t.key !== 'lotte').map(t => t.key), ...tiere.map(k => `karte-${k.id}`)].filter(key => p.rec[`aq:${key}`] === undefined), frisch = useRef(new Set<string>());
  offen.forEach(key => frisch.current.add(key));
  useEffect(() => { if (mini || !offen.length) return; if (feierStufe() >= 2) play('splash'); patch({ rec: { ...state().p.rec, ...Object.fromEntries(offen.map(key => [`aq:${key}`, 1])) } }); }, [offen.join()]);
  const rein = (key: string) => (!mini && feierStufe() >= 2 && frisch.current.has(key) ? 'rein' : '');
  const at = (t: Thing) => (drag?.key === t.key ? drag.at : posOf(p, t.key, t.zone, t.at));
  const down = (e: PointerEvent, t: Thing) => { if (!edit) return; const box = (e.currentTarget as Element).closest('.tank')!.getBoundingClientRect(); (e.currentTarget as Element).setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY, at: at(t), r: box }; setDrag({ key: t.key, at: at(t) }); };
  const move = (e: PointerEvent, t: Thing) => { const f = from.current; if (!f || drag?.key !== t.key) return; setDrag({ key: t.key, at: clampAt(t.zone, f.at[0] + (e.clientX - f.x) / f.r.width * 100, f.at[1] + (e.clientY - f.y) / f.r.height * 100) }); };
  const up = (t: Thing) => { if (from.current && drag?.key === t.key) { moveDeko(t.key, drag.at); play('tap'); } from.current = null; setDrag(null); };
  const keys = (e: KeyboardEvent, t: Thing) => { const d = ({ ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] } as Record<string, [number, number]>)[e.key]; if (!edit || !d) return; e.preventDefault(); const a = at(t); moveDeko(t.key, clampAt(t.zone, a[0] + d[0], a[1] + d[1])); };
  return <div class={`tank s${st} ${edit ? 'edit' : ''} ${mini ? 'mini-t' : ''}`} ref={ref} style={{ height: px(H), '--air': px(air) } as Record<string, string>}>
    <Scene st={st} mini={mini} rays={lit('strahlen')} glow={lit('funkeln')} />{!mini && <Bubbles n={8} />}{!mini && !edit && <Leben fische={3} oben={.3} unten={.7} />}
    {things.map((t, i) => { const [x, y] = at(t), near = t.zone === 'floor' ? .78 + (y - 74) / 24 * .34 : 1, s = Math.round(t.size * k * near), Tag = mini ? 'span' : 'button';
      return <Tag key={t.key} data-neu={rein(t.key) || undefined} {...(mini ? {} : { type: 'button' as const, 'aria-label': edit ? `${t.name} verschieben` : t.name, onClick: () => { if (!edit) onTap?.(t.key); }, onPointerDown: (e: PointerEvent) => down(e, t), onPointerMove: (e: PointerEvent) => move(e, t), onPointerUp: () => up(t), onPointerCancel: () => { from.current = null; setDrag(null); }, onKeyDown: (e: KeyboardEvent) => keys(e, t) })} data-thing={t.key} class={`thing z-${t.zone} ${t.key === 'lotte' ? 'is-l' : ''} ${drag?.key === t.key ? 'drag' : ''}`} style={{ left: `${x}%`, top: t.zone === 'top' ? px(air) : t.zone === 'swim' ? `max(${y}%, ${Math.round(air + s * .4)}px)` : `${y}%`, zIndex: t.key === 'lotte' ? 85 : t.zone === 'floor' ? Math.round(y) : 40, animationDelay: `${-i * 1.3}s` }}>
        <span class="drift" style={{ animationDelay: `${-i * 1.7}s` }}>{t.key === 'lotte' ? <Lotte size={s} morph={p.avatar.morph} item={p.avatar.item} mood={meal ? 'satt' : canFeed() ? 'hungrig' : 'happy'} still={mini} /> : t.boss ? <BossArt area={t.boss} mood="calm" t={t.boss === 'quanti' ? .3 : 1} size={s} still={mini} patches={Array(10).fill(true)} /> : <DekoArt id={t.key} size={s} />}</span></Tag>; })}
    {tiere.map((g, i) => <span key={g.id} class={`gast ${/qualle|unsterblich/.test(g.id) ? 'schwebt' : ''} ${rein(`karte-${g.id}`)}`} aria-hidden="true" style={{ top: `${12 + (i * 23) % 62}%`, left: `${8 + (i * 31) % 70}%`, animationDuration: `${24 + i * 5}s`, animationDelay: `${-i * 7}s` }}><span class={LINKS.includes(g.id) ? 'g-um' : OBEN.includes(g.id) ? 'g-dreh' : ''}><Tier id={g.id} w={Math.round((g.s === 3 ? 58 : 38) * k)} /></span></span>)}
    {meal > 0 && <div class="pellets" key={meal} aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${36 + (i * 37) % 30}%`, animationDelay: `${(i * 53 % 60) / 100}s` }} />)}</div>}
  </div>;
}
/** Lottes Weg vom Ei zum ausgewachsenen Axolotl. Was noch kommt, ist nur als Schatten zu sehen. */
export function Growth() {
  const { p } = useStore(), at = lotteStep(p), nx = growNext(p, today());
  return <section class="card growth"><h2>Lottes Entwicklung</h2><ol>{GROW.map((g, i) => <li key={g.name} class={i === at ? 'now' : i < at ? 'past' : 'later'} aria-current={i === at ? 'step' : undefined}><Lotte still step={i} size={58} morph={p.avatar.morph} /><small>{i > at ? <span class="sr">{g.name}, noch nicht erreicht</span> : g.name}</small></li>)}</ol>
    <p>{GROW[at].text}</p>{nx ? <><Bar v={nx.v / nx.need} label="Weg zur nächsten Entwicklungsstufe" /><p class="mut">{at === 0 ? 'Bestehe deine erste Lektion, dann schlüpft sie.' : `Sicheres Können: ${fmt(Math.round(nx.v * 1000) / 10)} % vom Prüfungsstoff. Ab ${fmt(nx.need * 100)} % wächst sie weiter.`}</p></> : <p class="mut">Größer wird sie nicht mehr. Halte dein Können frisch, dann bleibt sie munter.</p>}</section>;
}
/** Hintergrund, der mit jeder Ausbaustufe reicher wird */
function Scene({ st, rays, glow, mini }: { st: number; rays: boolean; glow: boolean; mini?: boolean }) {
  return <>{mini ? <svg class="t-wave" viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14q37-14 75 0t75 0 75 0 75 0 75 0 75 0 75 0 75 0V24H0Z" /></svg> : <Wasserlinie cls="t-wasser" hoch={64} mitte={28} />}
    <svg class="t-back" viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {st >= 3 && <path d="M0 150V84c20-22 44-30 66-12s34 4 54-14 44-14 62 6 40 18 58 0 42-26 62-10 38 20 58 6v90Z" fill="#0c3a55" opacity=".32" />}
      {st >= 1 && <g fill="none" stroke="#0f5a55" stroke-width="7" stroke-linecap="round" opacity=".45"><path d="M22 146c-8-26 8-40-2-70M38 146c6-22-6-34 2-56M322 146c-8-24 6-38-2-64M340 146c6-24-8-34 2-58" />{st >= 2 && <path d="M96 146c-6-20 6-30 0-50M110 146c5-26-7-36 2-62M246 146c-7-24 7-34-1-58M262 146c5-18-5-28 2-46" />}</g>}
      {st >= 2 && <g fill="#2b5163" opacity=".55"><path d="M128 150c0-22 14-34 32-34s34 14 34 34ZM196 150c0-14 10-22 22-22s24 8 24 22Z" /></g>}
      {st >= 4 && <g fill="none" stroke="#a8476f" stroke-width="8" stroke-linecap="round" opacity=".5"><path d="M64 146v-34M64 128 50 114V98M64 122l14-12V94M290 146v-40M290 126l-16-12V96M290 120l14-12V92" /></g>}
      {st >= 5 && <g fill="#8affe6">{[[40, 40], [92, 66], [150, 28], [214, 58], [268, 34], [330, 62], [120, 96], [238, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 + 1.6} class="glint" style={{ animationDelay: `-${i * .7}s` }} />)}</g>}
    </svg>
    {rays && <svg class="t-rays" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 0h12L6 100H-14ZM34 0h9L38 100H16ZM58 0h12L84 100H58ZM84 0h9l28 100H98Z" /></svg>}
    {glow && <div class="t-glow" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} class="glint" style={{ left: `${(i * 53 + 7) % 97}%`, top: `${18 + (i * 29) % 58}%`, animationDelay: `-${(i * .37).toFixed(2)}s` }} />)}</div>}
    <svg class="t-sand" viewBox="0 0 360 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22c40-16 84-10 126-2s86 8 130-4 76-10 104 0v64H0Z" fill="#d9bd8a" /><path d="M0 40c50-12 110-2 170 0s130-14 190-4v44H0Z" fill="#c7a871" /><g fill="#a88a57"><circle cx="40" cy="56" r="2" /><circle cx="98" cy="64" r="2.500" /><circle cx="170" cy="58" r="2" /><circle cx="232" cy="68" r="2.500" /><circle cx="300" cy="56" r="2" /></g></svg></>;
}

interface Say { h: string; t: string; key?: string; to?: string; cta?: string }
export function Aquarium() {
  const { p } = useStore(), st = stageOf(p.count.lessons), S = STAGES[st], nx = STAGES[st + 1], n = placed(p).length, next = useNext()[0], [edit, setEdit] = useState(false), [say, setSay] = useState<Say | null>(null), [meal, setMeal] = useState(0), last = useRef(-1), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!meal) return; const t = setTimeout(() => setMeal(0), 3200); return () => clearTimeout(t); }, [meal]);
  const hungry = canFeed(), fed = p.tank.fed === today(), open = PULSE_MIN - dayOf(today()).n;
  const tap = (key: string) => {
    play('bubble');
    if (key === 'lotte') { let i = 0; do i = Math.floor(Math.random() * BRIDGES.length); while (i === last.current); last.current = i; const b = BRIDGES[i]; setSay({ h: `„${b.hook}“`, t: `${b.ask} ${b.body}` }); return; }
    if (key.startsWith('boss-')) { const a = key.slice(5) as AreaId, b = BOSSES[a]; setSay({ h: b.name, t: `${b.name} ${b.home}.`, key, to: `/lesson/${a}/boss`, cta: 'Revanche' }); return; }
    const d = DEKO.find(x => x.id === key)!; setSay({ h: d.name, t: d.fact, key });
  };
  const give = () => { if (feed()) { play('bubble'); setMeal(m => m + 1); setSay({ h: 'Lecker!', t: `Lotte bedankt sich mit ${MEAL_PEARLS} Perlen. Gefüttert hast du sie jetzt an ${p.tank.meals + 1} ${p.tank.meals ? 'Tagen' : 'Tag'}.` }); } };
  const buy = (d: Deko) => { const r = buyDeko(d.id); if (!r) return; play('trophy'); setSay({ h: d.name, t: r === 'in' ? d.fact : `Das Becken ist voll, ${d.name} liegt im Lager. Nimm etwas heraus oder bestehe weitere Lektionen, dann wächst das Becken.`, key: d.id }); box.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  const flip = (key: string) => { play('tap'); if (!toggleDeko(key)) setSay({ h: 'Kein Platz mehr', t: 'Nimm zuerst etwas heraus. Mit weiteren bestandenen Lektionen wächst das Becken.' }); else if (say?.key === key) setSay(null); };
  const Card = ({ d }: { d: Deko }) => { const own = owns(p, d.id), lock = own ? null : dekoLock(p, d), inn = own && !p.tank.off.includes(d.id); return <li class={`item dk ${inn ? 'sel' : ''} ${lock ? 'lk' : ''}`}><div class="pv"><DekoArt id={d.id} size={84} /></div><b>{soft(d.name)}</b>{lock ? <span class="lkn"><Icon n="lock" s={14} />{lock}</span> : own ? <button type="button" class="btn small b-soft" onClick={() => flip(d.id)}>{inn ? 'Weglegen' : 'Einsetzen'}</button> : <button type="button" class="btn small b-main" disabled={p.pearls < d.cost} aria-label={`${d.name} für ${d.cost} Perlen kaufen`} onClick={() => buy(d)}><Pearl s={16} /> {d.cost}</button>}</li>; };
  return <div class="page aqua"><Head title="Aquarium" sub={`Lottes ${S.name}`} back="/profil"><span class="pearls" data-fly="perlen"><Pearl s={20} />{fmt(p.pearls)}</span></Head>
    <div ref={box}><Tank edit={edit} onTap={tap} meal={meal} /></div>
    <div class="t-acts"><Btn small kind={edit ? 'main' : 'soft'} onClick={() => { play('tap'); setEdit(!edit); setSay(null); }}>{edit ? 'Fertig' : 'Einrichten'}</Btn><span class="mut">{edit ? 'Zieh die Dinge an ihren Platz.' : `${n} von ${S.slots} Plätzen belegt`}</span></div>
    <section class="card t-say" aria-live="polite">{say ? <><h2>{say.h}</h2><p>{inline(say.t)}</p><div class="t-btns">{say.to && <Btn small kind="soft" to={say.to}>{say.cta}</Btn>}{say.key && <button type="button" class="link" onClick={() => flip(say.key!)}>{p.tank.off.includes(say.key) ? 'Einsetzen' : 'Herausnehmen'}</button>}<button type="button" class="link" onClick={() => setSay(null)}>Schließen</button></div></>
      : hungry ? <><h2>Futterzeit</h2><p>Du hast heute schon gelernt. Lotte freut sich auf ihr Futter.</p><Btn onClick={give}>Füttern</Btn></>
        : fed ? <><h2>Lotte ist satt</h2><p>Morgen gibt es wieder Futter. Tippe Lotte an, dann verrät sie dir eine Eselsbrücke.</p></>
          : <><h2>Noch {open} {open === 1 ? 'Aufgabe' : 'Aufgaben'} bis zum Futter</h2><p>Tippe Lotte an, dann verrät sie dir eine Eselsbrücke.</p><Btn small kind="soft" to={next.to}>{next.title}</Btn></>}</section>
    <Growth />
    {nx && <section class="card t-grow"><div class="row"><h2>Nächste Stufe: {nx.name}</h2><b>{p.count.lessons} / {nx.from}</b></div><Bar v={(p.count.lessons - S.from) / (nx.from - S.from)} label="Weg zur nächsten Stufe" /><p class="mut">Noch {nx.from - p.count.lessons} bestandene {nx.from - p.count.lessons === 1 ? 'Lektion' : 'Lektionen'}, dann wird das Becken größer und bekommt {nx.slots - S.slots} weitere Plätze.</p></section>}
    <h2 class="sec">Mitbewohner</h2><p class="mut secp">Wer besiegt ist, zieht ein.</p>
    <ul class="mates">{AREAS.map(a => { const won = isPassed(p, a.id, 'boss'), out = p.tank.off.includes(`boss-${a.id}`); return <li key={a.id} class={won ? (out ? 'out' : 'in') : 'lk'}><a href={won ? undefined : `#/lernen/${a.id}`} role={won ? 'button' : undefined} tabIndex={0} onClick={() => { if (won) flip(`boss-${a.id}`); }} onKeyDown={e => { if (won && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(`boss-${a.id}`); } }} aria-label={won ? `${BOSSES[a.id].name} ${out ? 'einsetzen' : 'herausnehmen'}` : `Unbekannt, wartet im Pfad ${a.name}`}><BossArt area={a.id} mood="calm" t={a.id === 'quanti' ? .3 : 1} size={74} still patches={Array(10).fill(true)} /><b>{won ? BOSSES[a.id].name : '???'}</b><small>{won ? (out ? 'zu Besuch weg' : 'wohnt hier') : a.short}</small></a></li>; })}</ul>
    {(['Pflanzen', 'Kulisse', 'Labor', 'Tiere', 'Licht'] as const).map(g => <div key={g}><h2 class="sec">{g}</h2><ul class="items dks">{DEKO.filter(d => d.group === g).map(d => <Card key={d.id} d={d} />)}</ul></div>)}
    {slotsFree(p) <= 0 && <p class="mut sm">Das Becken ist voll. Neue Stücke landen im Lager und warten dort.</p>}</div>;
}
