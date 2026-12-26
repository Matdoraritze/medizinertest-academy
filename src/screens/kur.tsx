import { useMemo, useState } from 'preact/hooks';
import { Icon } from '../components/icons';
import { Practice, TestRun, type Outcome } from '../components/player';
import { ResultView } from '../components/result';
import { inline } from '../components/rich';
import { DayNext } from '../components/tag';
import { Btn, Head, Sheet } from '../components/ui';
import { topTraps, TRAPS } from '../core/coach';
import { trapFalls } from '../core/fallen';
import { CURABLE, fellIn, KUR_DAYS, KUR_N, kurOpen, kurPhase, kurPick, kurTask, kurTasks } from '../core/kur';
import type { Kur, KurEnd } from '../core/model';
import type { Trap } from '../core/types';
import { shortDate } from '../lib/date';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { kurDone, patch, recentTemplates, today, useStore } from '../state/store';
import { FallRun } from './fallen';
import { Gone } from './lesson';

const STEP = ['Messen', 'Regel', 'Mischen', 'Schwer', 'Messen'], WHY = ['Wie oft schnappt die Falle zu?', 'Die Falle an falschen Antworten erkennen', 'Die Regel zwischen anderen Aufgaben anwenden', 'Schwere Aufgaben, dieselbe Falle', 'Was hat sich verändert?'];
const times = (n: number) => (n === 0 ? 'kein einziges Mal' : n === 1 ? 'einmal' : `${n}-mal`);
/** Vorher und nachher nebeneinander, gezählt in Aufgaben statt in Prozent */
export function Compare({ e }: { e: KurEnd }) {
  const a = Math.round(e.before * KUR_N), b = Math.round(e.after * KUR_N), row = (l: string, n: number, d: string) => <li><b>{l}</b><span class="kv" aria-hidden="true">{Array.from({ length: KUR_N }, (_, i) => <i key={i} class={i < n ? 'x' : ''} />)}</span><small>{n} von {KUR_N} am {shortDate(d)}</small></li>;
  return <div class="kcmp"><ul>{row('Vorher', a, e.from)}{row('Nachher', b, e.to)}</ul><p>{b < a ? `Die Falle hat ${a - b === 1 ? 'einmal' : `${a - b}-mal`} seltener zugeschnappt.` : b === a && a === 0 ? 'Sie hat dich in keiner Messung erwischt. Such dir für die nächste Kur eine andere Falle.' : b === a ? 'Gleich oft wie am Anfang. Eine zweite Kur in zwei Wochen lohnt sich.' : 'Diesmal öfter als am Anfang. Lies die Regel noch einmal und wiederhole die Kur.'} Acht Aufgaben sind wenig, etwas Zufall steckt immer mit drin.</p></div>;
}
/** Läuft wie jede Runde auf einer eigenen Seite ohne Menüleiste */
export function KurRunScreen() {
  const { p } = useStore(), k = p.kur, [out, setOut] = useState<{ o: Outcome; xp: number; pearls: number; end: KurEnd | null; k: Kur; n: number; fell: number } | null>(null);
  if (out) { const { k: K, n: d, fell } = out, name = TRAPS[K.trap].name;
    return <ResultView o={out.o} title={d === 0 ? 'Gemessen' : out.end ? 'Kur geschafft' : `Tag ${d + 1} von ${KUR_DAYS} geschafft`} sub={d === 0 ? `„${name}“ hat ${times(fell)} zugeschnappt. Morgen lernst du die Regel dagegen.` : out.end ? `Fünf Tage gegen „${name}“` : d === 3 ? 'Morgen messen wir noch einmal.' : 'Morgen geht es weiter.'} xp={out.o.xp + out.xp} pearls={out.pearls} actions={<DayNext />}>{out.end && <section class="card"><h2>Vorher und nachher</h2><Compare e={out.end} /></section>}</ResultView>; }
  if (!k || !kurOpen(k, today())) return <Gone text={k ? 'Für heute ist die Kur geschafft. Morgen geht es weiter.' : 'Gerade läuft keine Kur.'} to="/kur" />;
  const n = k.days.length;
  return <Run k={k} n={n} exit={() => go('/kur')} done={(o, fell) => { const r = kurDone(o.results, { n: o.results.length, ok: o.results.filter(x => x.ok).length, fell }); play('pass'); setOut({ o, ...r, k, n, fell }); scrollTo(0, 0); }} />;
}
export function KurScreen() {
  const S = useStore(), { p } = S, day = today(), k = p.kur, [other, setOther] = useState(false), [stop, setStop] = useState(false), [sel, setSel] = useState<Trap | null>(null), top = topTraps(p, Date.now()), trap = k?.trap ?? sel ?? kurPick(top), T = TRAPS[trap], n = k?.days.length ?? 0, open = k ? kurOpen(k, day) : true;
  const last = p.kuren[p.kuren.length - 1], cnt = top.find(t => t.trap === trap)?.n ?? 0;
  return <div class="page kurp"><Head title="Fehlerkur" sub="Fünf Tage gegen eine einzige Falle" back="/training" />
    <section class="card kur-c"><h2>{T.name}</h2><p>{T.what}{!k && cnt > 0 ? ` Das ist dir in drei Wochen ${times(cnt)} passiert.` : ''}</p>
      <ol class="kurd">{STEP.map((s, i) => { const d = k?.days[i], now = !!k && i === n && open; return <li key={i} class={d ? 'ok' : now ? 'now' : ''} aria-current={now ? 'step' : undefined}><i class="tg-p" aria-hidden="true">{d ? <Icon n="check" s={18} w={3} /> : i + 1}</i><b>{s}</b><span class="sr">{d ? ', geschafft' : ''}</span></li>; })}</ol>
      {k ? open ? <><p class="kur-t"><b>{WHY[n]}.</b> {kurTask(n)}</p><Btn full to="/play/kur">Tag {n + 1} starten <span class="mins">8 min</span></Btn></> : <p class="kur-t"><b>Für heute geschafft.</b> Über Nacht setzt sich die Regel. Morgen folgt Tag {n + 1}: {STEP[n]}.</p>
        : <><Btn full onClick={() => { play('tap'); patch({ kur: { trap, start: day, days: [] } }); go('/play/kur'); }}>Kur beginnen <span class="mins">8 min</span></Btn><button type="button" class="link c" onClick={() => { play('tap'); setOther(true); }}>Andere Falle wählen</button></>}</section>
    {k && n > 0 && <section class="card"><h2>Die Regel</h2><p>{inline(T.fix)}</p></section>}
    {!k && last && <section class="card"><h2>Letzte Kur: {TRAPS[last.trap].name}</h2><Compare e={last} /></section>}
    {k && <button type="button" class="link c" onClick={() => setStop(true)}>Kur abbrechen</button>}
    {other && <Sheet label="Falle wählen" onClose={() => setOther(false)}><h2>Welche Falle?</h2><ul class="fallw">{[...CURABLE].sort((a, b) => (top.find(t => t.trap === b)?.n ?? 0) - (top.find(t => t.trap === a)?.n ?? 0)).map(t => <li key={t}><button type="button" aria-pressed={t === trap} class={t === trap ? 'on' : ''} onClick={() => { play('tap'); setSel(t); setOther(false); }}><span><b>{TRAPS[t].name}</b><small>{TRAPS[t].what}</small></span>{t === trap && <Icon n="check" s={20} w={3} />}</button></li>)}</ul></Sheet>}
    {stop && <Sheet label="Kur abbrechen?" onClose={() => setStop(false)}><h2>Kur wirklich abbrechen?</h2><p class="mut">Die bisherigen Tage dieser Kur gehen verloren. Deine Aufgaben und XP bleiben.</p><div class="stack"><Btn full onClick={() => setStop(false)}>Weitermachen</Btn><Btn full kind="ghost" onClick={() => { patch({ kur: null }); setStop(false); }}>Abbrechen</Btn></div></Sheet>}
  </div>;
}
function Run({ k, n, exit, done }: { k: Kur; n: number; exit: () => void; done: (o: Outcome, fell: number) => void }) {
  const falls = useMemo(() => (n === 1 ? trapFalls(k.trap, 6) : []), []), steps = useMemo(() => (n === 1 ? [] : kurTasks(k, n, recentTemplates())), []), [rule, seen] = useState(kurPhase(n) !== 'ueben'), T = TRAPS[k.trap], end = (o: Outcome) => done(o, fellIn(o.results, k.trap));
  if (!rule) return <div class="intro kur-i"><button type="button" class="round plain" aria-label="Zurück" onClick={exit}><Icon n="x" /></button><span class="tag">Tag {n + 1}: {STEP[n]}</span><h1>{T.name}</h1><p>{T.what}</p><div class="rule-card"><p class="rule">{inline(T.fix)}</p></div><p>{n === 1 ? 'Lotte ist sechsmal hineingetappt. Finde jedes Mal den Grund.' : n === 2 ? 'Nicht jede Aufgabe enthält die Falle. Genau das macht es schwer.' : 'Jetzt mit schweren Aufgaben. Nimm dir die Zeit für die Regel.'}</p><Btn full onClick={() => seen(true)}>Verstanden, los</Btn></div>;
  if (n === 1) return <FallRun falls={falls} mode="kur" onExit={exit} onDone={end} />;
  if (kurPhase(n) === 'ueben') return <Practice steps={steps} mode="kur" onExit={exit} onDone={end} />;
  return <TestRun steps={steps} secs={Math.ceil(steps.reduce((s, x) => s + (x.t === 'task' ? x.task.secs : 0), 0) * 1.5 / 30) * 30} mode="kur" name="Messung" onExit={exit} onDone={end} />;
}
