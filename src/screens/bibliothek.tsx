import { BART } from '../components/bilder-art';
import { Icon } from '../components/icons';
import { Kopf } from '../components/kopf';
import { BILDER } from '../content/bilder';
import { LEX } from '../content/lexikon';
import { bilderDue, bildState } from '../core/bilder';
import { FILMS } from '../core/films';
import { plural } from '../lib/format';
import { today, useStore } from '../state/store';
import { LearnTabs } from './learn';

const Thumb = ({ id, w }: { id: string; w: string }) => { const b = BILDER.find(x => x.id === id)!; return <span class="bl-th" data-w={w} aria-hidden="true"><svg viewBox="0 0 360 340" preserveAspectRatio="xMidYMid slice">{BART[id].back()}{b.spots.map(x => <g key={x.id}>{BART[id].on[x.id]()}</g>)}</svg></span>; };
const Zeile = ({ icon, t, s, to }: { icon: string; t: string; s: string; to: string }) => <a class="alt" href={`#${to}`} data-w="see"><Icon n={icon} s={28} /><span><b>{t}</b><small>{s}</small></span><Icon n="chev" s={18} /></a>;
/** Alles, was man außerhalb der Lernpfade zum Verstehen braucht, an einem Ort */
export function Bibliothek() {
  const { p } = useStore(), day = today(), due = bilderDue(p, day), show = [...due, ...BILDER.filter(b => !bildState(p, b.id).best), ...BILDER].filter((b, i, a) => a.indexOf(b) === i).slice(0, 3), seen = FILMS.filter(f => p.rec[`film:${f.id}`]).length;
  return <div class="page bibp"><Kopf w="text" cls="flach" title="Bibliothek"><a class="srch gross kopf-u" href="#/suche/bibliothek"><Icon n="search" s={22} /><span>Alles durchsuchen</span></a></Kopf><LearnTabs on="bib" />
    <a class="bib-b" href="#/bilder"><span class="bib-t">{show.map(b => <Thumb key={b.id} id={b.id} w={b.w} />)}</span><span class="bib-x"><b>Merkbilder</b><small>{BILDER.length} Szenen statt Listen{due.length ? `, ${due.length} heute fällig` : ''}</small></span><Icon n="chev" s={18} /></a>
    <div class="alts">
      <Zeile icon="film" t="Erklärfilme" s={seen ? `${seen} von ${FILMS.length} gesehen` : `${plural(FILMS.length, 'Film', 'Filme')} zum Abspielen und Schieben`} to="/filme" />
      <Zeile icon="cube" t="3D-Modelle" s="Organe, Zelle und Moleküle zum Drehen" to="/modelle" />
      <Zeile icon="flask" t="Ausprobieren" s="Röntgenblick, Reisen, Labore und Fälle" to="/ausprobieren" />
      <Zeile icon="book" t="Nachschlagewerk" s={`${LEX.length} Formeln und Begriffe`} to="/lexikon" />
      <Zeile icon="shelf" t="Klassik-Module" s="Teile des früheren TMS als Gehirntraining" to="/klassik" />
    </div></div>;
}
