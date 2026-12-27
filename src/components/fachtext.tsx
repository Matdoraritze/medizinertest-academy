import { useMemo } from 'preact/hooks';
import type { AreaId } from '../core/types';
import { fachTeile, neuFach } from '../core/fach';
import { play } from '../lib/sound';
import { zeigFach } from '../lib/fachzeig';
import type { Entry } from '../content/lexikon';
import { inline, Rich, type Setz } from './rich';

const Wort = ({ e, t, geh }: { e: Entry; t: string; geh?: (e: Entry) => void }) => geh ? <button type="button" class="fw" onClick={x => { x.stopPropagation(); play('bubble'); geh(e); }}>{t}</button>
  : <button type="button" class="fw" aria-haspopup="dialog" aria-expanded={false} onClick={x => { x.stopPropagation(); play('bubble'); zeigFach({ e, el: x.currentTarget }); }}>{t}</button>;
/** Nur in den Fächern, zu denen das Nachschlagewerk gehört */
export const mitFach = (a: AreaId) => a === 'natwi' || a === 'mednat' || a === 'quanti' || a === 'diagramme';
const vorn = (s: string) => s.match(/[(„»‚]+$/)?.[0].length ?? 0, hinten = (s: string) => s.match(/^[.,;:!?)“«‘]+/)?.[0].length ?? 0;
/** Ein Abschnitt, in dem jedes Fachwort höchstens einmal markiert wird. titel: Was in der Überschrift steht, wird nicht noch einmal erklärt.
 *  geh: Statt der Sprechblase wechselt die offene Karte zum Begriff, schon verlinkte bleiben gewöhnlicher Text */
export function fachSetz(titel = '', max = 6, geh?: (e: Entry) => void, ohne: string[] = []): Setz {
  const f = neuFach(titel); let k = 0; ohne.forEach(i => f.da.add(i));
  return s => {
    const l = fachTeile(s, f, max); if (l.every(x => typeof x === 'string')) return l as string[];
    // Klammern, Anführungszeichen und Satzzeichen bleiben beim Wort, sonst stünde „(“ allein am Zeilenende
    return l.map((x, i) => {
      if (typeof x === 'string') return x.slice(i ? hinten(x) : 0, i + 1 < l.length ? x.length - vorn(x) : undefined);
      const a = l[i - 1], b = l[i + 1], v = typeof a === 'string' ? a.slice(a.length - vorn(a)) : '', h = typeof b === 'string' ? b.slice(0, hinten(b)) : '', w = <Wort key={`w${k++}`} e={x.e} t={x.t} geh={geh} />;
      return v || h ? <span key={`n${k}`} class="fw-n">{v}{w}{h}</span> : w;
    });
  };
}
/** Text mit antippbaren Fachwörtern */
export const FachRich = ({ text, cls, titel, an = true }: { text: string; cls?: string; titel?: string; an?: boolean }) => <Rich text={text} cls={cls} setz={an ? fachSetz(titel) : undefined} />;
/** Eine Zeile mit antippbaren Fachwörtern, für Filme, Modelle und Bilder */
export function FachZeile({ t, titel = '', an = true, max = 3 }: { t: string; titel?: string; an?: boolean; max?: number }) { return useMemo(() => <>{inline(t, an ? fachSetz(titel, max) : undefined)}</>, [t, titel, an, max]); }
export { inline };
