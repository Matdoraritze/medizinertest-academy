import type { AreaId } from '../core/types';
import { fachTeile, neuFach } from '../core/fach';
import { play } from '../lib/sound';
import { zeigFach } from '../lib/fachzeig';
import type { Entry } from '../content/lexikon';
import { inline, Rich, type Setz } from './rich';

const Wort = ({ e, t }: { e: Entry; t: string }) => <button type="button" class="fw" aria-haspopup="dialog" aria-expanded={false} onClick={x => { x.stopPropagation(); play('bubble'); zeigFach({ e, el: x.currentTarget }); }}>{t}</button>;
/** Nur in den Fächern, zu denen das Nachschlagewerk gehört */
export const mitFach = (a: AreaId) => a === 'natwi' || a === 'mednat' || a === 'quanti' || a === 'diagramme';
/** Ein Abschnitt, in dem jedes Fachwort höchstens einmal markiert wird. titel: Was in der Überschrift steht, wird nicht noch einmal erklärt */
export function fachSetz(titel = '', max = 4): Setz { const f = neuFach(titel); let k = 0; return s => fachTeile(s, f, max).map(x => (typeof x === 'string' ? x : <Wort key={`w${k++}`} e={x.e} t={x.t} />)); }
/** Text mit antippbaren Fachwörtern */
export const FachRich = ({ text, cls, titel, an = true }: { text: string; cls?: string; titel?: string; an?: boolean }) => <Rich text={text} cls={cls} setz={an ? fachSetz(titel) : undefined} />;
export { inline };
