import { useMemo, useState } from 'preact/hooks';
import { LexCard } from '../components/lex';
import { Icon } from '../components/icons';
import { inline } from '../components/rich';
import { Btn, Head, Seg, Sheet } from '../components/ui';
import { CONTENT } from '../content';
import { BILD } from '../content/bilder';
import { ENTRY, LEX, lexSearch, type Entry, type Field, type Kind } from '../content/lexikon';
import { SUBJECTS, TOPICS, type Topic } from '../content/natwi/topics';
import { lessonState } from '../core/engine';
import { FILM, type FilmId } from '../core/films';
import { history, KNOW, knows, type Know } from '../core/topics';
import { play } from '../lib/sound';
import { useStore } from '../state/store';

const ICON: Record<Know, string> = { neu: 'dots', offen: 'x', geht: 'loop', sitzt: 'check' };
const Dot = ({ k }: { k: Know }) => <span class={`kn ${k}`}>{k !== 'neu' && <Icon n={ICON[k]} s={13} w={3} />}</span>;

export function Topics() {
  const S = useStore(), h = useMemo(() => history(S.attempts), [S.attempts.length]), [open, set] = useState<Topic | null>(null);
  const all = TOPICS.flatMap(t => t.points.map(p => knows(p.ids, h))), n = (k: Know) => all.filter(x => x === k).length;
  return <div class="page topics"><Head title="Themenkarte" back="/analyse" sub={`${n('sitzt')} von ${all.length} Punkten sitzen`} />
    <p class="mut secp">Die Karte ordnet die Naturwissenschaften nach den Gebieten, die in medizinischen Auswahltests üblich sind. Einen eigenen Stoffkatalog für den TMSnat gibt es bisher nicht.</p>
    <ul class="knl">{(['sitzt', 'geht', 'offen', 'neu'] as Know[]).map(k => <li key={k}><Dot k={k} />{KNOW[k]} <b>{n(k)}</b></li>)}</ul>
    {SUBJECTS.map(s => <section key={s.name} style={{ '--h': s.hue } as Record<string, number>}><h2 class="sec">{s.name}</h2><div class="tpg">{TOPICS.filter(t => t.subject === s.name).map(t => { const k = t.points.map(p => knows(p.ids, h)), ok = k.filter(x => x === 'sitzt').length; return <button type="button" key={t.id} class={`tp ${ok === k.length ? 'full' : ''}`} onClick={() => { play('tap'); set(t); }} aria-label={`${t.title}: ${ok} von ${k.length} Punkten sitzen`}><b>{t.title}</b><span class="kns">{k.map((x, i) => <Dot key={i} k={x} />)}</span></button>; })}</div></section>)}
    {open && <TopicSheet t={open} h={h} close={() => set(null)} />}</div>;
}
const FILM_OF: Record<string, FilmId[]> = { teilung: ['teilung'], nerven: ['aktion', 'muskel'], bewegung: ['steigung', 'wurf'], strom: ['strom'], saeure: ['phwert', 'puffer'], stoffwechsel: ['atmung', 'hemmung', 'zucker'], molgen: ['protein'], sinne: ['linse'] };
const BILD_OF: Record<string, string[]> = { zelle: ['zellstadt'], nerven: ['synapsenfaehre', 'hormonhafen'], optik: ['strahlenstrand'], molgen: ['dnabahnhof', 'mutationszoo'], einheiten: ['fuhrpark', 'vorsilbenturm'], potenzen: ['vorsilbenturm'], redox: ['redoxwerkstatt'], stoffwechsel: ['atmungswerk'], bindung: ['bindungsbasar'], organik: ['gruppenstrasse'], sinne: ['augenkino'], blut: ['blutkanal'] };
function TopicSheet({ t, h, close }: { t: Topic; h: Map<string, number[]>; close: () => void }) {
  const { p } = useStore(), ls = CONTENT.natwi.lessons, hue = SUBJECTS.find(s => s.name === t.subject)!.hue, fms = (FILM_OF[t.id] ?? []).map(id => FILM[id]), bds = (BILD_OF[t.id] ?? []).flatMap(id => BILD[id] ?? []);
  return <Sheet label={t.title} onClose={close}><div class="tps" style={{ '--h': hue } as Record<string, number>}><p class="crumb">{t.subject}</p><h2>{t.title}</h2>
    <ul class="tpl">{t.points.map(x => { const k = knows(x.ids, h); return <li key={x.name}><Dot k={k} /><span><b>{x.name}</b><small>{KNOW[k]}</small></span></li>; })}</ul>
    <Btn full to={`/play/topic/${t.id}`}>Gezielt üben</Btn>{fms.map(fm => <a key={fm.id} class="f-hint" href={`#/film/${fm.id}`}><Icon n="film" s={26} /><span>{fm.title}<small>Kurzer Film zum Schieben</small></span><Icon n="chev" s={18} /></a>)}{bds.map(bd => <a key={bd.id} class="f-hint" href={`#/bilder/${bd.id}`}><Icon n="palette" s={26} /><span>{bd.title}<small>Merkbild dazu</small></span><Icon n="chev" s={18} /></a>)}
    <h3>Zugehörige Lektionen</h3><div class="alts">{t.lessons.map(id => { const i = ls.findIndex(l => l.id === id), s = lessonState(p, 'natwi', i); const inner = <><span class="ai"><Icon n={s === 'locked' ? 'lock' : s === 'passed' ? 'check' : 'book'} s={22} /></span><span><b>{ls[i].title}</b><small>{s === 'locked' ? `Lektion ${i + 1}, noch gesperrt` : s === 'passed' ? 'Bestanden. Karten noch einmal ansehen' : `Lektion ${i + 1}`}</small></span></>; return s === 'locked' ? <div class="alt off" key={id}>{inner}</div> : <a class="alt" key={id} href={`#/lesson/natwi/${id}/learn`}>{inner}<Icon n="chev" s={18} /></a>; })}</div></div></Sheet>;
}

const FIELDS: Field[] = ['Mathematik', 'Physik', 'Chemie', 'Biologie', 'Medizin'];
export function Lexikon({ id }: { id?: string }) {
  const [q, setQ] = useState(''), [kind, setKind] = useState<Kind | ''>(''), [field, setField] = useState<Field | ''>(''), [open, set] = useState<Entry | null>(id ? ENTRY.get(id) ?? null : null), list = lexSearch(q, kind, field), grouped = !q.trim();
  const row = (e: Entry) => <button type="button" class="lexr" key={e.id} onClick={() => { play('tap'); set(e); }}><b>{inline(e.title)}</b>{e.formula ? <span class="fx">{inline(e.formula)}</span> : <small>{e.field}</small>}</button>;
  return <div class="page lexi"><Head title="Nachschlagen" back="/bibliothek" sub={`${LEX.length} Formeln, Einheiten und Begriffe`} />
    <div class="srch"><Icon n="search" s={20} /><input type="search" value={q} placeholder="Suchen, zum Beispiel Osmose" aria-label="Nachschlagewerk durchsuchen" autocomplete="off" autocorrect="off" spellcheck={false} enterKeyHint="search" onInput={e => setQ(e.currentTarget.value)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />{q && <button type="button" class="round plain" aria-label="Suche leeren" onClick={() => setQ('')}><Icon n="x" s={18} /></button>}</div>
    <Seg label="Art" opts={[['', 'Alles'], ['f', 'Formeln'], ['e', 'Einheiten'], ['b', 'Begriffe']]} v={kind} set={setKind} />
    <div class="chips fld">{FIELDS.map(f => <button type="button" key={f} aria-pressed={field === f} class={field === f ? 'on' : ''} onClick={() => { play('tap'); setField(field === f ? '' : f); }}>{f}</button>)}</div>
    <p class="sr" role="status">{list.length} Treffer</p>
    {!list.length ? <div class="empty-l"><p>{q.trim() ? <>Zu „{q.trim()}“ gibt es keinen Eintrag.</> : 'Dafür gibt es keinen Eintrag.'}</p><Btn kind="soft" small onClick={() => { setQ(''); setKind(''); setField(''); }}>Filter zurücksetzen</Btn></div>
      : grouped ? FIELDS.map(f => { const l = list.filter(e => e.field === f); return l.length > 0 && <section key={f}><h2 class="sec">{f}</h2><div class="lexl">{l.map(row)}</div></section>; }) : <div class="lexl">{list.map(row)}</div>}
    {open && <Sheet label="Eintrag" onClose={() => set(null)}><LexCard key={open.id} start={open} /></Sheet>}</div>;
}
