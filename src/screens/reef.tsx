import { useMemo, useState } from 'preact/hooks';
import { CoralArt, kindOf } from '../components/coral';
import { Icon } from '../components/icons';
import { Btn, Head, Sheet } from '../components/ui';
import { AREA, CLASSIC_AREAS, EXAM_AREAS } from '../core/areas';
import { bilderDue } from '../core/bilder';
import { corals, fading, type Coral, type Fresh } from '../core/engine';
import { raffer } from '../core/zeitraffer';
import { diffDays, longDate } from '../lib/date';
import { pct, plural } from '../lib/format';
import { play } from '../lib/sound';
import { today, useStore } from '../state/store';

const STATE: Record<Fresh, string> = { neu: 'noch nicht geübt', frisch: 'frisch', blass: 'verblasst', bleich: 'fast vergessen' };
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} und ${xs[xs.length - 1]}`);
/** Wo man genau dieses Thema übt */
const refresh = (c: Coral) => (c.area === 'fakten' || c.area === 'figuren' || c.area === 'konz' ? `/play/free/${c.area}/2/10/0` : `/play/skill/${c.area}/${c.skill}`);
export function Reef() {
  const { p, days, attempts } = useStore(), day = today(), film = useMemo(() => !!raffer(p, days, attempts, day), [day]), [open, set] = useState<Coral | null>(null), fade = fading(p, day), areas = [...EXAM_AREAS, ...CLASSIC_AREAS].map(a => ({ a, c: corals(p, a.id, day) })).filter(x => x.a.exam || x.c.some(c => c.n)), all = areas.flatMap(x => x.c), fresh = all.filter(c => c.f === 'frisch').length, begun = all.filter(c => c.n).length, pics = bilderDue(p, day);
  return <div class="page reefp"><Head title="Gedächtnisriff" back="/analyse" sub="Jede Koralle ist ein Thema. Was du lange nicht geübt hast, verliert Farbe." />
    <section class="card reef-t">{!begun ? <><h2>Hier wächst bald dein Riff</h2><p>Sobald du ein Thema übst, treibt seine Koralle aus. Je besser du es kannst, desto größer wird sie.</p><Btn full to="/lernen">Erste Lektion wählen</Btn></>
      : fade.length ? <><h2>{fade.length === 1 ? 'Ein Thema verblasst' : `${fade.length} Themen verblassen`}</h2><p>{fade.some(c => c.f === 'bleich') ? `Am dringendsten: ${list(fade.slice(0, 3).map(c => c.name))}.` : `${list(fade.slice(0, 3).map(c => c.name))} ${fade.length === 1 ? 'ist' : 'sind'} heute dran.`}</p>{fade.some(c => !['fakten', 'text'].includes(c.area)) ? <Btn full to="/play/riff">Auffrischen</Btn> : <Btn full to={refresh(fade[0])}>{fade[0].name} auffrischen</Btn>}</>
        : <><h2>Alles frisch</h2><p>{plural(fresh, 'Thema leuchtet', 'Themen leuchten')}. Hier gibt es heute nichts zu tun.</p></>}</section>
    {film && <a class="alt" href="#/riff/zeitraffer"><Icon n="film" s={28} /><span><b>Riff im Zeitraffer</b><small>Vier Wochen Lernen in zehn Sekunden</small></span><Icon n="chev" s={18} /></a>}
    {pics.length > 0 && <a class="alt" href={`#/play/bild/${pics[0].id}`} data-w={pics[0].w}><Icon n="palette" s={28} /><span><b>Merkbild {pics[0].title}</b><small>Heute zum Abfragen fällig</small></span><Icon n="chev" s={18} /></a>}
    <ul class="reef-l">{(['frisch', 'blass', 'bleich'] as Fresh[]).map(f => <li key={f}><CoralArt kind={0} m={.9} v={f === 'frisch' ? 1 : f === 'blass' ? .4 : .05} />{STATE[f]}</li>)}</ul>
    {areas.map(({ a, c }) => <section key={a.id} class="reefb" data-w={a.id}><h2>{a.short}</h2><div class="reef-g">{c.map(x => <button type="button" key={x.skill} class={`rc ${x.f}`} aria-label={`${x.name}: ${STATE[x.f]}${x.n ? `, Beherrschung ${pct(x.m)}` : ''}`} onClick={() => { play('bubble'); set(x); }}><CoralArt kind={kindOf(x.area + x.skill)} m={x.m} v={x.v} neu={!x.n} /><span>{x.name}</span></button>)}</div></section>)}
    {open && <Sheet label={open.name} onClose={() => set(null)}><div class="reef-s" data-w={open.area}><div class="reef-a"><CoralArt kind={kindOf(open.area + open.skill)} m={open.m} v={open.v} neu={!open.n} /></div><h2>{open.name}</h2><p class="mut">{AREA[open.area].name}</p>
      {open.n ? <p>{open.f === 'frisch' ? `Frisch bis ${longDate(open.due!)}.` : open.f === 'blass' ? 'Heute ist ein guter Tag zum Auffrischen.' : 'Schon länger überfällig. Fang mit leichten Aufgaben an.'} Du beherrschst es zu etwa {pct(open.m)} und hast es {diffDays(open.last!, day) === 0 ? 'heute' : diffDays(open.last!, day) === 1 ? 'gestern' : `vor ${diffDays(open.last!, day)} Tagen`} zuletzt geübt.</p> : <p>Noch keine Aufgabe dazu gelöst.</p>}
      <Btn full to={refresh(open)}>{open.f === 'frisch' ? 'Trotzdem üben' : open.n ? 'Auffrischen' : 'Ausprobieren'}</Btn></div></Sheet>}</div>;
}
