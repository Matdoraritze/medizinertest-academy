import { useState } from 'preact/hooks';
import { Icon, Pearl } from '../components/icons';
import { LiveLotte, Lotte } from '../components/lotte';
import { Medal } from '../components/party';
import { Pulse } from '../components/pulse';
import { Bar, Btn, Bubbles, Count, Head, Sheet } from '../components/ui';
import { Port, Scene } from '../components/world';
import { levelOf, nextTitle, titleOf } from '../core/engine';
import { itemLock, MAX_DEFIS, SHOP, TROPHIES, type Item, type Trophy } from '../core/game';
import { stageOf, STAGES } from '../core/tank';
import { longDate } from '../lib/date';
import { duration, fmt, pct, plural, soft } from '../lib/format';
import { lotteStep } from '../core/grow';
import { play } from '../lib/sound';
import { buy, canFeed, dayOf, PULSE_MIN, today, useStore, wear } from '../state/store';

export function Profile() {
  const S = useStore(), { p } = S, day = today(), l = levelOf(p.xp), nt = nextTitle(l.level), got = TROPHIES.filter(t => p.trophies[t.id]), secs = [...S.days.values()].reduce((s, d) => s + d.secs, 0), active = dayOf(day).n >= PULSE_MIN;
  const near = TROPHIES.filter(t => !p.trophies[t.id] && !t.secret).map(t => { const [a, b] = t.prog(p, day); return { t, q: a / b }; }).sort((x, y) => y.q - x.q)[0];
  return <div class="page prof">
    <section class="me"><div class="me-sc" data-w="see"><Scene w="see" rays wide><Bubbles n={4} /></Scene><LiveLotte size={176} morph={p.avatar.morph} item={p.avatar.item} /><a class="round" href="#/einstellungen" aria-label="Einstellungen"><Icon n="gear" s={22} /></a></div><h1>{p.name || 'Dein Profil'}</h1><p>{titleOf(l.level)}</p><div class="lvbar"><b>{l.level}</b><Bar v={l.into / l.need} label="Fortschritt zur nächsten Stufe" /><b>{l.level + 1}</b></div><small>Noch {fmt(l.need - l.into)} XP{nt ? `, ab Stufe ${nt[0]} bist du „${nt[1]}“` : ''}</small></section>
    <div class="tiles"><div><b><Count to={p.count.correct} /></b><small>richtig gelöst</small></div><div><b>{p.count.answers ? pct(p.count.correct / p.count.answers) : '–'}</b><small>Trefferquote</small></div><div><b>{secs < 60 ? '0 min' : duration(secs)}</b><small>gelernt</small></div><div><b>{p.streak.best}</b><small>längster Puls</small></div></div>
    <section class="card pulse-card"><div class="row"><div><h2>{p.streak.cur ? `${plural(p.streak.cur, 'Tag', 'Tage')} Puls` : 'Dein Puls wartet'}</h2><p class="mut">{active ? 'Heute hast du schon gelernt.' : p.streak.cur ? 'Heute noch 5 Aufgaben, dann schlägt er weiter.' : '5 Aufgaben starten deine Serie.'}</p></div><span class="defis" role="img" aria-label={plural(p.streak.defis, 'Defi', 'Defis')}><Icon n="defi" s={20} /> {p.streak.defis}</span></div><Pulse p={p} days={S.days} day={day} /></section>
    <nav class="links"><a href="#/analyse"><Icon n="chart" /><span><b>Analyse</b><small>Lernstand, Verlauf und Fehler</small></span><Icon n="chev" s={18} /></a><a href="#/plan"><Icon n="calendar" /><span><b>Lernplan</b><small>{p.exam ? `Test am ${longDate(p.exam)}` : 'Testtermin eintragen'}</small></span><Icon n="chev" s={18} /></a><a href="#/trophaeen"><Icon n="trophy" /><span><b>Trophäen</b><small>{got.length} von {TROPHIES.length}{near ? `, fast geschafft: ${near.t.name}` : ''}</small></span><Icon n="chev" s={18} /></a><a href="#/aquarium"><Icon n="fish" /><span><b>Lottes Aquarium</b><small>{STAGES[stageOf(p.count.lessons)].name}{canFeed() ? ', Futterzeit' : ''}</small></span><Icon n="chev" s={18} /></a><a href="#/shop"><Icon n="bag" /><span><b>Shop</b><small>Lotte, Designs und Defis</small></span><span class="pearls"><Pearl s={16} />{fmt(p.pearls)}</span></a></nav>
  </div>;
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
