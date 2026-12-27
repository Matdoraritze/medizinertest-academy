import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { sandZeilen } from '../core/sand';
import { stepsOf, type Solve } from '../core/steps';
import { Sand } from './sand';
import type { Task } from '../core/types';
import { play } from '../lib/sound';
import { mark, ripple } from '../lib/fx';
import { Figure, Passage } from './figure';
import { FilmHint } from './filmhint';
import { LexHint } from './lex';
import { Icon } from './icons';
import { LookWay, TubeWay } from './look';
import { fachSetz, mitFach } from './fachtext';
import { inline, Rich } from './rich';
import { Btn, Seg } from './ui';

const L = ['A', 'B', 'C', 'D', 'E', 'F'], ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** Darstellung einer Aufgabe. solved: Lösung einblenden */
export function TaskView({ task: t, choice, choose, solved, start = 'text', bare, cut, zu }: { /** steht statt der Antworten da, solange sie verdeckt sind */ zu?: ComponentChildren; /** gestrichene Antworten */ cut?: number[]; start?: 'text' | 'frage'; /** Abbildung weglassen, weil der Lösungsweg sie zeigt */ bare?: boolean; task: Task; choice: number | null; choose?: (i: number) => void; solved?: boolean }) {
  const [pane, show] = useState<'text' | 'frage'>(start), at = useRef(0), passage = t.figure?.k === 'passage' ? t.figure : null, pid = passage?.id;
  const qref = useRef<HTMLDivElement>(null);
  const last = useRef(pid);
  // Beim Zurückwechseln landet man wieder an der Stelle, an der man gelesen hat
  const setPane = (v: 'text' | 'frage') => { if (v === pane) return; if (v === 'frage') at.current = scrollY; show(v); requestAnimationFrame(() => scrollTo(0, v === 'text' ? at.current : 0)); };
  useEffect(() => { if (last.current !== pid) { last.current = pid; at.current = 0; show('text'); } }, [pid]);
  useEffect(() => {
    if (!choose || solved || zu) return;
    const k = (e: KeyboardEvent) => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return; const i = /^[1-5]$/.test(e.key) ? +e.key - 1 : L.indexOf(e.key.toUpperCase()); if (i >= 0 && i < t.options.length && !cut?.includes(i)) { play('tap'); choose(i); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [t.id, solved, choose, cut, !!zu]);
  const figs = t.options.some(o => o.fig), short = !figs && t.options.every(o => o.t.length <= 2), okFig = t.options[t.answer].fig;
  const spots = okFig?.k === 'pattern' && okFig.crop ? [okFig.crop] : undefined;
  const q = (
    <div class="q" ref={qref}>
      {!passage && !bare && t.figure && <Figure f={t.figure} solved={solved} spots={spots} />}
      {t.stem && <Rich text={t.stem} cls="stem" />}
      {t.statements && <ol class="stmts">{t.statements.map((s, i) => <li key={i}><b>{ROM[i]}</b><span>{inline(s)}</span></li>)}</ol>}
      {t.ask && <Rich text={t.ask} cls="ask" />}
      {zu ?? <div class={`opts ${figs ? 'figs' : short ? 'short' : ''}`} role="radiogroup" aria-label="Antworten">
        {t.options.map((o, i) => {
          const st = solved ? (o.ok ? 'ok' : i === choice ? 'no' : 'off') : i === choice ? 'sel' : '';
          return <button type="button" key={i} role="radio" aria-checked={i === choice} class={`opt ${st} ${cut?.includes(i) ? 'cut' : ''}`} disabled={solved || !choose || cut?.includes(i)} onClick={e => { play('tap'); mark(e); ripple(e.currentTarget); choose?.(i); }}>
            {o.fig ? <><Figure f={o.fig} solved={solved} small /><span class="ol">{o.t}</span></> : <><span class="ol">{solved && o.ok ? <Icon n="check" s={18} w={3} /> : solved && i === choice ? <Icon n="x" s={18} w={3} /> : short ? o.t : L[i]}</span>{!short && <span class="ot">{inline(o.t)}</span>}</>}
            {solved && (o.ok || i === choice) && <span class="sr">{o.ok ? ' – richtig' : ' – deine Antwort, falsch'}</span>}
          </button>;
        })}
      </div>}
    </div>
  );
  if (!passage) return <div class="task" data-task={t.id}>{q}</div>;
  return <div class={`task two p-${pane}`} data-task={t.id}><div class="paneseg"><Seg label="Ansicht" opts={[['text', 'Text'], ['frage', 'Frage']]} v={pane} set={setPane} /></div><div class="pane-t"><Passage f={passage} /><button type="button" class="toq" onClick={() => setPane('frage')}>Zur Frage <Icon n="right" s={18} /></button></div><div class="pane-q">{q}</div></div>;
}
/** Rechenweg zum Aufdecken: vor jedem Schritt erst selbst überlegen */
function Steps({ s, all, right }: { s: Solve; all: boolean; right?: string }) {
  const [n, set] = useState(all ? s.steps.length : 0), done = n >= s.steps.length, nx = s.steps[n];
  const sand = sandZeilen(s, n), [malen, setMalen] = useState(!all);
  return <div class="way"><div class="row"><b>Rechenweg</b>{!done && <button type="button" class="link" onClick={() => set(s.steps.length)}>Alles zeigen</button>}</div>
    {!done && !n && <p class="mut sm">Decke Schritt für Schritt auf und überlege vorher selbst, was kommt.</p>}
    {sandZeilen(s, s.steps.length).length > 0 && (malen ? <Sand zeilen={sand} /> : <button type="button" class="link sd-k" onClick={() => setMalen(true)}><Icon n="edit" s={18} />Lotte zeichnet es dir auf</button>)}
    <ol class="exs">{s.steps.slice(0, n).map((x, i) => <li key={i}><Rich text={x.label && !x.text.startsWith(x.label) ? `**${x.label}:** ${x.text}` : x.text.replace(/^([^:*]{3,40}): /, (m, l: string) => (x.label === l ? `**${l}:** ` : m))} /></li>)}</ol>
    {!done ? <Btn full small kind="white" onClick={() => { play('bubble'); set(n + 1); }}>{`Schritt ${n + 1} zeigen${nx.label ? `: ${nx.label}` : ''}`}</Btn> : <>{right && <div class="why r"><b>Richtig</b><Rich text={right} /></div>}{s.note && <Rich text={s.note} />}</>}</div>;
}
/** Lösungsteil einer Aufgabe: warum falsch, warum richtig */
export function Solution({ task: t, choice }: { task: Task; choice: number | null }) {
  const o = choice === null ? undefined : t.options[choice], right = t.options[t.answer], plainOpt = !right.fig && right.t.length > 2, way = stepsOf(t), setz = mitFach(t.area) ? fachSetz(t.stem.slice(0, 400)) : undefined;
  if (t.look) return <div class="sol">{o && !o.ok && o.why && !/^Aussage (I{1,3}|IV) ist/.test(o.why) && <div class="why"><b>Deine Wahl</b><Rich text={o.why} setz={setz} /></div>}{!o?.ok && plainOpt && <div class="why r"><b>Richtig</b><Rich text={right.t} /></div>}<LookWay key={t.id} t={t} choice={choice} />{o && !o.ok && <FilmHint tpl={t.tpl} />}<LexHint task={t} /></div>;
  if (way) return <div class="sol">{o && !o.ok && o.why && <div class="why"><b>Deine Wahl</b><Rich text={o.why} setz={setz} /></div>}<Steps key={t.id} s={way} all={!!o?.ok} right={o?.ok ? undefined : right.t} />{o && !o.ok && <FilmHint tpl={t.tpl} />}<LexHint task={t} /></div>;
  return <div class="sol">{o && !o.ok && o.why && <div class="why"><b>Deine Wahl</b><Rich text={o.why} setz={setz} /></div>}{!o?.ok && plainOpt && <div class="why r"><b>Richtig</b><Rich text={right.t} /></div>}{t.figure?.k === 'tube' && <TubeWay key={t.id} f={t.figure} />}<Rich text={t.explain} setz={setz} />{o && !o.ok && <FilmHint tpl={t.tpl} />}<LexHint task={t} /></div>;
}
