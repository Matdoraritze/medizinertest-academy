import { BART } from '../components/bilder-art';
import { Icon } from '../components/icons';
import { Head } from '../components/ui';
import { BILDER } from '../content/bilder';
import { LEX } from '../content/lexikon';
import { bilderDue, bildState } from '../core/bilder';
import { FILMS } from '../core/films';
import { plural } from '../lib/format';
import { today, useStore } from '../state/store';
import { LearnTabs } from './learn';

const Thumb = ({ id, w }: { id: string; w: string }) => { const b = BILDER.find(x => x.id === id)!; return <span class="bl-th" data-w={w} aria-hidden="true"><svg viewBox="0 0 360 340" preserveAspectRatio="xMidYMid slice">{BART[id].back()}{b.spots.map(x => <g key={x.id}>{BART[id].on[x.id]()}</g>)}</svg></span>; };
/** Alles, was man außerhalb der Lernpfade zum Verstehen braucht, an einem Ort */
export function Bibliothek() {
  const { p } = useStore(), day = today(), due = bilderDue(p, day), show = [...due, ...BILDER.filter(b => !bildState(p, b.id).best), ...BILDER].filter((b, i, a) => a.indexOf(b) === i).slice(0, 3), seen = FILMS.filter(f => p.rec[`film:${f.id}`]).length;
  return <div class="page bibp"><Head title="Bibliothek" sub="Zum Verstehen, Merken und Nachschlagen" /><LearnTabs on="bib" />
    <a class="srch bib-s" href="#/lexikon"><Icon n="search" s={20} /><span>{LEX.length} Formeln und Begriffe durchsuchen</span></a>
    <a class="bib-b" href="#/bilder"><span class="bib-t">{show.map(b => <Thumb key={b.id} id={b.id} w={b.w} />)}</span><span class="bib-x"><b>Merkbilder</b><small>{BILDER.length} Szenen statt Listen{due.length ? `, ${due.length} heute fällig` : ''}</small></span><Icon n="chev" s={18} /></a>
    <div class="alts">
      <a class="alt" href="#/filme" data-w="see"><Icon n="film" s={28} /><span><b>Erklärfilme</b><small>{seen ? `${seen} von ${FILMS.length} gesehen` : `${plural(FILMS.length, 'Film', 'Filme')} zum Abspielen und Schieben`}</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/modelle" data-w="see"><Icon n="cube" s={28} /><span><b>3D-Modelle</b><small>Zelle, Herz, DNA und Moleküle zum Drehen</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/labor" data-w="see"><Icon n="flask" s={28} /><span><b>Teilchenlabor</b><small>Gas, Osmose und Gleichgewicht ausprobieren</small></span><Icon n="chev" s={18} /></a>
      <a class="alt" href="#/klassik" data-w="see"><Icon n="shelf" s={28} /><span><b>Klassik-Module</b><small>Teile des früheren TMS als Gehirntraining</small></span><Icon n="chev" s={18} /></a>
    </div></div>;
}
