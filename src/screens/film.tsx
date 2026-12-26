import { useState } from 'preact/hooks';
import { Check } from '../components/check';
import { Film } from '../components/film';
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
export const Filme = () => <div class="page"><Head title="Erklärfilme" back="/bibliothek" sub="Für die Stellen, an denen die meisten falsch abbiegen" /><p class="mut secp">Jeder Film läuft in Schritten. Danach schiebst du selbst am Regler und siehst, was passiert.</p><FilmList /></div>;
function FilmList() {
  const { p } = useStore();
  return <div class="alts">{FILMS.map(f => <a class="alt" key={f.id} href={`#/film/${f.id}`} data-w={f.w} onClick={() => play('tap')}><Icon n="film" s={28} /><span><b>{f.title}</b><small>{f.sub}</small></span><Icon n={p.rec[`film:${f.id}`] ? 'check' : 'chev'} s={18} /></a>)}</div>;
}
