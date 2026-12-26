// Entwicklungswerkzeug: zeigt alle Experimente, Aufgabentypen und Zustände auf einen Blick (npm run gallery)
import { render } from 'preact';
import '@fontsource-variable/gabarito/index.css';
import '@fontsource-variable/atkinson-hyperlegible-next/index.css';
import '../../src/styles/base.css';
import '../../src/styles/ui.css';
import '../../src/styles/play.css';
import '../../src/styles/screens.css';
import '../../src/styles/plus.css';
import '../../src/styles/film.css';
import { Draw } from '../../src/components/figure';
import { Solution, TaskView } from '../../src/components/task';
import { WIDGETS } from '../../src/components/widgets';
import '../../src/content';
import { AREA } from '../../src/core/areas';
import { getTask, templates } from '../../src/core/tasks';
import type { AreaId, Task } from '../../src/core/types';

const q = new URLSearchParams(location.search), kind = q.get('k') ?? 'widgets', area = q.get('a') as AreaId;
document.documentElement.dataset.mode = q.get('m') ?? 'light'; document.documentElement.dataset.motion = 'less';
const Cell = ({ n, h, children }: { n: string; h: number; children: preact.ComponentChildren }) => <section style={{ '--h': h, width: '390px', padding: '14px 18px', border: '1px dashed var(--line)' } as Record<string, string | number>}><small>{n}</small>{children}</section>;
/** ?t=natwi/bw-hoch,… zeigt genau diese Vorlagen */
const only = q.get('t') ? new Set(q.get('t')!.split(',')) : null;
function View() {
  if (kind === 'widgets') return <>{Object.entries(WIDGETS).map(([k, W]) => <Cell key={k} n={k} h={215}><div class="lc"><W /></div></Cell>)}</>;
  if (kind === 'look') { const [a, b] = (q.get('r') ?? '0-999').split('-').map(Number), all = templates().map(t => getTask(`${t.id}#${q.get('s') ?? 3}`)).filter(t => t.look && (!only || only.has(t.tpl))).flatMap(t => t.look!.steps.map((s, i) => ({ t, s, i }))); return <>{all.slice(a, b).map(({ t, s, i }) => <section key={t.id + i} style={{ width: `${q.get('w') ?? 330}px`, padding: '8px', background: 'var(--card)' }}><small>{t.tpl} {s.head}: {s.t.slice(0, 90)}</small><Draw f={t.figure!} look={s} lk={i} /></section>)}</>; }
  const seen = new Set<string>(), T: Task[] = [];
  for (const t of only ? templates() : templates(area)) { const task = getTask(`${t.id}#${q.get('s') ?? 3}`), f = task.figure ? task.figure.k + ('name' in task.figure ? task.figure.name : '') : task.options.some(o => o.fig) ? 'optfig' : task.statements ? 'stmts' : 'plain'; if (only ? only.has(t.id) : q.get('all') || !seen.has(f)) { seen.add(f); T.push(task); } }
  const [from, to] = (q.get('r') ?? '0-99').split('-').map(Number);
  return <>{T.slice(from, to).map(t => { const bad = t.options.findIndex(o => !o.ok); return <Cell key={t.id} n={t.id} h={AREA[t.area].hue}><TaskView task={t} choice={q.get('done') ? bad : null} solved={!!q.get('done')} choose={() => { }} />{q.get('done') && <div class="solv-b no"><Solution task={t} choice={bad} /></div>}</Cell>; })}</>;
}
render(<div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-start', padding: '10px' }}><View /></div>, document.getElementById('app')!);
