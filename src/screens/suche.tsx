import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AreaIcon, Icon } from '../components/icons';
import { LexCard } from '../components/lex';
import { Btn, Head, Sheet } from '../components/ui';
import { lessonsOf } from '../content';
import { ENTRY, type Entry } from '../content/lexikon';
import { lessonState } from '../core/engine';
import { ART, hervor, suche, type Art, type Fund } from '../core/suche';
import { play } from '../lib/sound';
import { useStore } from '../state/store';

const IC: Record<Art, string> = { lektion: 'book', lex: 'book', film: 'film', bild: 'palette', modell: 'cube', probier: 'flask', app: 'layers' }, BEISPIEL = ['Osmose', 'Niere', 'Ohm', 'pH-Wert', 'Kopfrechnen', 'Testtag'];
// Die Suche bleibt stehen, wenn man aus einem Treffer zurückkommt
let zuletzt = '';
const Hell = ({ t, x }: { t: string; x: string[] }) => <>{hervor(t, x).map(([s, an], i) => (an ? <mark key={i}>{s}</mark> : s))}</>;
/** Eine Suche über Lektionen, Nachschlagewerk, Filme, Bilder, Modelle und alles, was die App kann */
export function Suche({ von }: { von?: string }) {
  const { p } = useStore(), [q, setQ] = useState(zuletzt), [mehr, setMehr] = useState<Art[]>([]), [auf, set] = useState<Entry | null>(null), feld = useRef<HTMLInputElement>(null), r = useMemo(() => suche(q), [q]), leer = q.trim().length < 2;
  useEffect(() => { zuletzt = q; setMehr([]); }, [q]);
  useEffect(() => { feld.current?.focus({ preventScroll: true }); }, []);
  const zu = (f: Fund) => f.art === 'lektion' && lessonState(p, f.area!, f.i!) === 'locked';
  const zeile = (f: Fund) => { const z = zu(f), in_ = <>{f.art === 'lektion' ? <span class="su-i"><AreaIcon a={f.area!} s={26} /></span> : <span class="su-i"><Icon n={IC[f.art]} s={26} /></span>}<span class="su-t"><b><Hell t={f.t} x={r.x} /></b><small>{z ? `Noch verschlossen. Zuerst: ${lessonsOf(f.area!)[f.i! - 1].title}` : f.stelle ? <Hell t={f.stelle} x={r.x} /> : f.s}</small></span><Icon n={z ? 'lock' : 'chev'} s={18} /></>;
    return f.art === 'lex' ? <button type="button" class="su-r" key={f.id} onClick={() => { play('tap'); feld.current?.blur(); set(ENTRY.get(f.id) ?? null); }}>{in_}</button> : <a class="su-r" key={f.id} href={`#${z ? `/lernen/${f.area}` : f.to}`} data-w={f.area ?? 'see'}>{in_}</a>; };
  return <div class="page suchp"><Head title="Suche" back={von === 'bibliothek' ? '/bibliothek' : '/lernen'} />
    <div class="srch gross"><Icon n="search" s={22} /><input ref={feld} type="search" value={q} placeholder="Begriff, Thema oder Funktion" aria-label="Alles durchsuchen" autocomplete="off" autocorrect="off" spellcheck={false} enterKeyHint="search" onInput={e => setQ(e.currentTarget.value)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />{q && <button type="button" class="round plain" aria-label="Suche leeren" onClick={() => { setQ(''); feld.current?.focus(); }}><Icon n="x" s={18} /></button>}</div>
    <p class="sr" role="status">{leer ? '' : `${r.n} Treffer`}</p>
    {leer ? <section class="su-leer"><p>Findet Lektionen, Formeln, Filme, Merkbilder, Modelle und jede Funktion der App. Kleine Tippfehler sind kein Problem.</p><div class="chips">{BEISPIEL.map(b => <button type="button" key={b} onClick={() => { play('tap'); setQ(b); }}>{b}</button>)}</div></section>
      : !r.n ? <div class="empty-l"><Icon n="search" s={44} /><p>Zu „{q.trim()}“ gibt es hier nichts. Versuche ein kürzeres Wort.</p><Btn kind="soft" small to="/themen">Alle Themen ansehen</Btn></div>
        : <>{r.statt && <p class="su-statt">Gesucht wird nach <b>{r.statt}</b>.</p>}{r.gruppen.map(g => { const all = mehr.includes(g.art) || g.l.length <= 5; return <section key={g.art} class="su-g"><h2 class="sec">{ART[g.art]}</h2><div class="su-l">{(all ? g.l : g.l.slice(0, 4)).map(zeile)}{!all && <button type="button" class="su-r su-m" onClick={() => { play('tap'); setMehr([...mehr, g.art]); }}>{g.l.length - 4} weitere zeigen</button>}</div></section>; })}</>}
    {auf && <Sheet label="Eintrag" onClose={() => set(null)}><LexCard key={auf.id} start={auf} /></Sheet>}</div>;
}
