import { useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { Solution, TaskView } from '../components/task';
import { inline } from '../components/rich';
import { Stern } from '../components/stern';
import { Btn, Head, Sheet } from '../components/ui';
import { skillName } from '../content';
import { AREA } from '../core/areas';
import type { Attempt } from '../core/model';
import { getTask, hasTask } from '../core/tasks';
import { duration, plural } from '../lib/format';
import { play } from '../lib/sound';
import { useStore } from '../state/store';

/** Die letzten Antworten, jede Aufgabe nur einmal, die neueste zuerst */
export function zuletzt(at: Attempt[], n = 20): Attempt[] { const da = new Set<string>(), out: Attempt[] = []; for (let i = at.length - 1; i >= 0 && out.length < n; i--) { const a = at[i]; if (da.has(a.task) || !hasTask(a.task)) continue; da.add(a.task); out.push(a); } return out; }
/** Aufgaben, die man sich gemerkt oder gerade gelöst hat: ansehen oder noch einmal rechnen */
export function Merkliste({ tab }: { tab?: string }) {
  const S = useStore(), zul = tab === 'zuletzt', [auf, set] = useState<{ id: string; c: number | null } | null>(null), [bleibt] = useState(() => S.p.stern.filter(hasTask));
  // Ein entfernter Stern lässt die Zeile stehen, bis man die Seite verlässt: So lässt er sich gleich wieder setzen
  const l = zul ? zuletzt(S.attempts).map(a => ({ id: a.task, a })) : bleibt.map(id => ({ id, a: undefined as Attempt | undefined })), sterne = S.p.stern.filter(hasTask).length;
  return <div class="page mlist"><Head title="Merkliste" sub="Aufgaben, die du noch einmal sehen willst" back="/training" />
    <nav class="seg ltabs" aria-label="Merkliste">{([['', 'Mit Stern'], ['zuletzt', 'Zuletzt gelöst']] as const).map(([k, t]) => <a key={k} href={`#/merkliste${k ? `/${k}` : ''}`} class={(tab ?? '') === k ? 'on' : ''} aria-current={(tab ?? '') === k ? 'page' : undefined}>{t}</a>)}</nav>
    {!l.length ? <div class="empty-l"><Icon n={zul ? 'clock' : 'star'} s={44} /><p>{zul ? 'Hier stehen die letzten 20 Aufgaben, die du gelöst hast.' : 'Tippe nach einer Antwort auf den Stern. Dann liegt die Aufgabe hier.'}</p><Btn small to="/play/zeit/10">Runde starten</Btn></div>
      : <>{!zul && sterne > 0 && <Btn full to="/play/stern">{sterne === 1 ? 'Gemerkte Aufgabe wiederholen' : `${Math.min(20, sterne)} Aufgaben wiederholen`}</Btn>}
        <ul class="ml-l">{l.map(({ id, a }) => { const t = getTask(id); return <li key={id} data-w={t.area}><button type="button" class="ml-b" onClick={() => { play('tap'); set({ id, c: a?.c ?? null }); }}>{a && <span class={`dot ${a.ok ? 'ok' : 'no'}`}><Icon n={a.ok ? 'check' : 'x'} s={14} w={3.5} /><span class="sr">{a.ok ? 'richtig' : 'falsch'}</span></span>}<span class="tx"><b>{inline((t.stem || t.ask || '').split('\n')[0])}</b><small>{AREA[t.area].short}, {skillName(t.area, t.skill)}{a ? `, ${duration(a.secs)}` : ''}</small></span></button><Stern id={id} /></li>; })}</ul>
        {zul && <p class="mut sm">{plural(l.length, 'Aufgabe', 'Aufgaben')}, die neueste oben. Merkaufgaben fehlen, weil sie ohne ihre Liste nicht lösbar sind.</p>}</>}
    {auf && <Sheet label="Lösung" onClose={() => set(null)}><div class="solv"><div class="solv-h"><h2>Lösung</h2><Stern id={auf.id} /></div><TaskView task={getTask(auf.id)} choice={auf.c} solved bare={!!getTask(auf.id).look} /><div class="solv-b ok"><Solution task={getTask(auf.id)} choice={auf.c} /></div><button type="button" class="btn b-soft full" onClick={() => set(null)}>Schließen</button></div></Sheet>}
  </div>;
}
