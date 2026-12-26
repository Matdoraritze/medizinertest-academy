import { useState } from 'preact/hooks';
import { AreaIcon, Icon, Pearl } from '../components/icons';
import { LiveLotte, Lotte } from '../components/lotte';
import { Medal } from '../components/party';
import { Bar, Btn, Bubbles, Count, Head, Sheet } from '../components/ui';
import { Port, Scene } from '../components/world';
import { AREA, AREAS } from '../core/areas';
import { areaProgress, levelOf, nextTitle, titleOf } from '../core/engine';
import { itemLock, MAX_DEFIS, SHOP, TROPHIES, type Item, type Trophy } from '../core/game';
import { stageOf, STAGES } from '../core/tank';
import { addDays, fromKey, longDate, monthName, weekStart } from '../lib/date';
import { duration, fmt, pct, soft } from '../lib/format';
import { lotteStep } from '../core/grow';
import { play } from '../lib/sound';
import { buy, canFeed, dayOf, doneExams, PULSE_MIN, today, useStore, wear } from '../state/store';

export function Profile() {
  const S = useStore(), { p } = S, l = levelOf(p.xp), nt = nextTitle(l.level), got = TROPHIES.filter(t => p.trophies[t.id]), next = TROPHIES.filter(t => !p.trophies[t.id] && !t.secret).map(t => { const [a, b] = t.prog(p, today()); return { t, q: a / b, a, b }; }).sort((x, y) => y.q - x.q).slice(0, 3), secs = [...S.days.values()].reduce((s, d) => s + d.secs, 0);
  return <div class="page prof">
    <section class="me"><div class="me-sc" data-w="see"><Scene w="see" rays wide><Bubbles n={4} /></Scene><LiveLotte size={176} morph={p.avatar.morph} item={p.avatar.item} /><a class="round" href="#/einstellungen" aria-label="Einstellungen"><Icon n="gear" s={22} /></a><a class="btn small b-white" href="#/shop">Lotte anpassen</a></div><h1>{p.name || 'Dein Profil'}</h1><p>{titleOf(l.level)}</p><div class="lvbar"><b>{l.level}</b><Bar v={l.into / l.need} label="Fortschritt zur nächsten Stufe" /><b>{l.level + 1}</b></div><small>Noch {fmt(l.need - l.into)} XP{nt ? `, ab Stufe ${nt[0]} bist du „${nt[1]}“` : ''}</small></section>
    <div class="tiles"><div><b><Count to={p.count.correct} /></b><small>richtig gelöst</small></div><div><b>{p.count.answers ? pct(p.count.correct / p.count.answers) : '–'}</b><small>Trefferquote</small></div><div><b>{secs < 60 ? '0 min' : duration(secs)}</b><small>gelernt</small></div><div><b>{p.streak.best}</b><small>längster Puls</small></div></div>
    <nav class="links"><a href="#/analyse"><Icon n="chart" /><span><b>Analyse</b><small>Stärken, Schwächen, Denkfehler</small></span><Icon n="chev" s={18} /></a><a href="#/plan"><Icon n="calendar" /><span><b>Lernplan</b><small>{p.exam ? `Test am ${longDate(p.exam)}` : 'Testtermin eintragen'}</small></span><Icon n="chev" s={18} /></a><a href="#/aquarium"><Icon n="fish" /><span><b>Lottes Aquarium</b><small>{STAGES[stageOf(p.count.lessons)].name}{canFeed() ? ', Futterzeit' : ''}</small></span><Icon n="chev" s={18} /></a><a href="#/shop"><Icon n="bag" /><span><b>Shop</b><small>Lotte, Designs und Defis</small></span><span class="pearls"><Pearl s={16} />{fmt(p.pearls)}</span></a></nav>
    <Calendar />
    <section class="card"><div class="row"><h2>Trophäen</h2><a class="link" href="#/trophaeen">{got.length} von {TROPHIES.length}</a></div>{got.length > 0 && <div class="medals">{got.slice(-6).reverse().map(t => <Medal key={t.id} t={t} size={56} />)}</div>}<p class="lab">Fast geschafft</p><ul class="nexts">{next.map(n => <li key={n.t.id}><Medal t={n.t} got={false} size={44} /><span><b>{n.t.name}</b><small>{n.t.text}</small><Bar v={n.q} /></span><small>{fmt(Math.min(n.a, n.b))}/{fmt(n.b)}</small></li>)}</ul></section>
    <section class="card"><h2>Persönliche Bestwerte</h2><ul class="bests"><li><span>Blitzrunde</span><b>{p.best.blitz || '–'}</b></li><li><span>Simulation</span><b>{p.best.exam ? pct(p.best.exam) : '–'}</b></li><li><span>Stärkster Tag</span><b>{p.best.day ? `${fmt(p.best.day)} XP` : '–'}</b></li><li><span>Richtige in Folge</span><b>{p.count.bestRun || '–'}</b></li><li><span>Volle Personenliste</span><b>{p.best.fakten ? pct(p.best.fakten) : '–'}</b></li><li><span>Konzentration</span><b>{p.best.konz ? pct(p.best.konz) : '–'}</b></li></ul></section>
    <section class="card"><h2>Fortschritt je Bereich</h2><ul class="aprog">{AREAS.filter(a => a.exam || areaProgress(p, a.id) > 0).map(a => <li key={a.id} style={{ '--h': a.hue } as Record<string, number>}><a href={`#/lernen/${a.id}`}><AreaIcon a={a.id} s={20} /><span>{AREA[a.id].short}</span><Bar v={areaProgress(p, a.id)} label={a.name} /><b>{pct(areaProgress(p, a.id))}</b></a></li>)}</ul></section>
    {doneExams().length > 0 && <Btn full kind="soft" to="/exam">Alle Simulationsergebnisse</Btn>}
  </div>;
}
/** Lernkalender: Monatsblatt, Füllung nach erreichtem Tagesziel */
function Calendar() {
  const S = useStore(), t = today(), [m, set] = useState(0), d0 = fromKey(t), first = new Date(d0.getFullYear(), d0.getMonth() + m, 1, 12), k0 = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}-01`, start = weekStart(k0), last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), [sel, setSel] = useState<string | null>(null);
  const cells = Array.from({ length: Math.ceil(((fromKey(k0).getDay() + 6) % 7 + last) / 7) * 7 }, (_, i) => addDays(start, i)), inM = (k: string) => k.slice(0, 7) === k0.slice(0, 7), act = cells.filter(k => inM(k) && dayOf(k).n >= PULSE_MIN).length, s = sel ? dayOf(sel) : null;
  return <section class="card cal"><div class="row"><h2>{monthName(first.getMonth())} {first.getFullYear()}</h2><div class="row"><button type="button" class="round plain" aria-label="Voriger Monat" onClick={() => set(m - 1)}><Icon n="left" s={18} /></button><button type="button" class="round plain" aria-label="Nächster Monat" disabled={m >= 0} onClick={() => set(m + 1)}><Icon n="right" s={18} /></button></div></div>
    <div class="cal-g" role="grid">{['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(w => <span key={w}>{w}</span>)}{cells.map(k => { const d = dayOf(k), q = Math.min(1, d.xp / S.p.goal); return <button type="button" key={k} class={`${inM(k) ? '' : 'oth'} ${k === t ? 'now' : ''} ${k === sel ? 'sel' : ''} ${S.p.streak.saved.includes(k) ? 'def' : ''}`} style={{ '--q': d.n ? .25 + q * .75 : 0 } as Record<string, number>} disabled={k > t} onClick={() => setSel(k === sel ? null : k)} aria-label={`${longDate(k)}: ${d.n} Aufgaben, ${d.xp} XP`}>{+k.slice(8)}</button>; })}</div>
    <p class="mut sm">{s && sel ? `${longDate(sel)}: ${s.n ? `${s.n} Aufgaben, ${pct(s.ok / s.n)} richtig, ${s.xp} XP, ${duration(s.secs)}` : S.p.streak.saved.includes(sel) ? 'vom Defi gerettet' : 'nicht gelernt'}` : `${act} ${act === 1 ? 'Lerntag' : 'Lerntage'} in diesem Monat`}</p></section>;
}

export function Trophies() {
  const { p } = useStore(), [t, set] = useState<Trophy | null>(null), got = TROPHIES.filter(x => p.trophies[x.id]).length;
  return <div class="page"><Head title="Trophäen" sub={`${got} von ${TROPHIES.length} gesammelt`} back="/profil" /><div class="tgrid">{TROPHIES.map(x => { const g = !!p.trophies[x.id], [a, b] = x.prog(p, today()), hid = x.secret && !g; return <button type="button" key={x.id} class={g ? 'got' : ''} onClick={() => set(x)}><Medal t={x} got={g} size={72} /><b>{hid ? 'Geheim' : soft(x.name)}</b>{!g && !hid ? <Bar v={a / b} /> : null}</button>; })}</div>
    {t && <Sheet label={t.name} onClose={() => set(null)}><div class="center"><Medal t={t} got={!!p.trophies[t.id]} size={120} />{t.secret && !p.trophies[t.id] ? <><h2>Geheime Trophäe</h2><p class="mut">Sie zeigt sich, wenn es so weit ist.</p></> : <><h2>{t.name}</h2><p>{t.text}</p>{p.trophies[t.id] ? <p class="mut">Erreicht am {longDate(p.trophies[t.id])}</p> : <p class="mut">{fmt(Math.min(...t.prog(p, today())))} von {fmt(t.prog(p, today())[1])}</p>}</>}</div><Btn full kind="soft" onClick={() => set(null)}>Schließen</Btn></Sheet>}</div>;
}

export function Shop() {
  const { p } = useStore(), [note, setNote] = useState('');
  const on = (i: Item) => { const [k, v] = i.id.split(':'); return k === 'theme' ? p.theme === v : p.avatar[k as 'morph'] === v; };
  const act = (i: Item) => { if (i.kind !== 'defi' && p.owned.includes(i.id)) { play('bubble'); wear(i.id); setNote(`${i.name} ausgewählt`); return; } if (buy(i.id)) { play('trophy'); if (i.kind !== 'defi') wear(i.id); setNote(`${i.name} gehört jetzt dir`); } };
  const Card = ({ i }: { i: Item }) => { const own = i.kind !== 'defi' && p.owned.includes(i.id), lock = own ? null : itemLock(p, i), sel = own && on(i), full = i.kind === 'defi' && p.streak.defis >= MAX_DEFIS, poor = !own && !lock && p.pearls < i.cost; const [k, v] = i.id.split(':');
    return <li class={`item ${sel ? 'sel' : ''} ${lock ? 'lk' : ''}`}><div class="pv">{k === 'morph' ? <Lotte still step={4} size={96} morph={v} /> : k === 'item' ? <Lotte still step={4} size={96} item={v} morph={p.avatar.morph} /> : k === 'theme' ? <span data-skin={v}><Port w="see" size={96} /></span> : <span class="medal t2" style={{ '--s': '72px' } as Record<string, string>}><Icon n="defi" s={34} /></span>}</div><b>{i.name}</b><small>{i.text}</small>{i.kind === 'defi' && <small>Du hast {p.streak.defis} von {MAX_DEFIS}</small>}
      {lock ? <span class="lkn"><Icon n="lock" s={15} />{lock}</span> : <button type="button" class={`btn small ${own ? 'b-soft' : 'b-main'}`} disabled={sel || poor || full} onClick={() => act(i)}>{sel ? 'Aktiv' : own ? 'Wählen' : full ? 'Voll' : <><Pearl s={16} /> {i.cost}</>}</button>}</li>; };
  const G = ({ t, k }: { t: string; k: Item['kind'] }) => <><h2 class="sec">{t}</h2><ul class="items">{SHOP.filter(i => i.kind === k).map(i => <Card key={i.id} i={i} />)}</ul></>;
  return <div class="page shop"><Head title="Shop" sub="Perlen verdienst du mit bestandenen Tests, Zielen und Trophäen." back="/profil"><span class="pearls"><Pearl s={20} />{fmt(p.pearls)}</span></Head><p class="sr" aria-live="polite">{note}</p>
    <div class="stage" data-w="see"><Scene w="see" rays wide><Bubbles n={4} /></Scene><LiveLotte size={190} morph={p.avatar.morph} item={p.avatar.item} /></div><G t="Für deinen Puls" k="defi" /><G t="Farbschläge" k="morph" /><p class="mut secp">Diese Farbschläge gibt es bei Axolotln wirklich. Und sie können verlorene Gliedmaßen nachwachsen lassen, so wie bei dir Wissen nachwächst.</p><G t="Accessoires" k="item" />{lotteStep(p) === 0 && <p class="mut secp">Im Ei trägt Lotte noch nichts. Bestehe deine erste Lektion, dann schlüpft sie.</p>}<G t="Designs" k="theme" /></div>;
}
