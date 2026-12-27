import { useState } from 'preact/hooks';
import { Check } from '../components/check';
import { Film, filmSecs, Standbild } from '../components/film';
import { Icon } from '../components/icons';
import { Btn, Head } from '../components/ui';
import { FILM, FILMS, type FilmId } from '../core/films';
import { play } from '../lib/sound';
import { patch, useStore } from '../state/store';
import { Gone } from './lesson';

export function FilmScreen({ id }: { id: FilmId }) {
  const f = FILM[id], { p } = useStore(), [ok, set] = useState(false);
  if (!f) return <Gone text="Diesen Film gibt es nicht." to="/filme" />;
  const seen = () => { if (!p.rec[`film:${id}`]) patch({ rec: { ...p.rec, [`film:${id}`]: 1 } }); };
  return <div class="page filmp" data-w={f.w}><Head title={f.title} back="/filme" sub={f.sub} />
    <section class="card"><Film id={id} onEnd={seen} /></section>
    <section class="card film-q"><h2>Jetzt du</h2><Check key={id} page c={{ ...f.check, a: 0 }} seed={id.length * 11} ok={() => { set(true); seen(); }} />{ok && <Btn full to={f.practice}>{f.label}</Btn>}</section>
  </div>;
}
/** Im Regal nach Fach sortiert, damit achtzehn Filme übersichtlich bleiben */
const REGAL: [string, FilmId[]][] = [['Körper', ['herz', 'gefaess', 'sauerstoff', 'niere', 'zucker', 'muskel', 'impfung', 'aktion', 'linse']], ['Zelle und Stoffwechsel', ['teilung', 'protein', 'atmung', 'hemmung']], ['Physik, Chemie und Diagramme', ['wurf', 'strom', 'phwert', 'puffer', 'steigung']]];
const dauer = (id: FilmId) => `${filmSecs(id)} Sekunden`;
export function Filme() {
  const { p } = useStore(), seen = (id: FilmId) => !!p.rec[`film:${id}`], n = FILMS.filter(f => seen(f.id)).length, next = REGAL.flatMap(r => r[1]).find(id => !seen(id)), F = next && FILM[next];
  return <div class="page"><Head title="Erklärfilme" back="/bibliothek" sub={n ? `${n} von ${FILMS.length} gesehen` : 'Für die Stellen, an denen die meisten falsch abbiegen'} />
    {F && <a class="kino" href={`#/film/${F.id}`} data-w={F.w} onClick={() => play('tap')}><Standbild id={F.id} /><i class="kino-p" aria-hidden="true"><Icon n="play" s={30} fill /></i><span><b>{F.title}</b><small>{F.sub}, {dauer(F.id)}</small></span></a>}
    {REGAL.map(([t, l]) => <section class="regal" key={t}><h2>{t}</h2><div>{l.filter(id => id !== next).map(id => { const f = FILM[id]; return <a key={id} href={`#/film/${id}`} data-w={f.w} onClick={() => play('tap')}><span class="kino-b"><Standbild id={id} />{seen(id) && <i class="kino-ok"><Icon n="check" s={15} w={3} /><span class="sr">gesehen</span></i>}</span><b>{f.title}</b><small>{f.sub}</small></a>; })}</div></section>)}</div>;
}
