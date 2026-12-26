import { useEffect, useState } from 'preact/hooks';
import { isEve, type PlanView } from '../core/day';
import { dayNum } from '../core/bilder';
import type { DayStep } from '../core/model';
import { play } from '../lib/sound';
import { onSettings, setEvening, settings } from '../state/settings';
import { patch, planView, state, today, useStore } from '../state/store';
import { AreaIcon, Icon } from './icons';
import { Btn } from './ui';

const ICON: Record<DayStep['k'], string> = { resume: 'exam', review: 'loop', riff: 'reef', repair: 'target', lesson: 'learn', bild: 'palette', kur: 'pill', fallen: 'hook', daily: 'calendar', exam: 'exam', finale: 'moon', abend: 'moon', atmen: 'wind', frage: 'bulb' };
export const StepIcon = ({ s, n = 26 }: { s: DayStep; n?: number }) => (s.area ? <AreaIcon a={s.area} s={n} /> : <Icon n={ICON[s.k]} s={n} />);
/** Ist gerade Abend und der Abendmodus nicht für heute ausgeschaltet? */
export const evening = () => settings().abend !== 'aus' && isEve(new Date().getHours()) && state().p.rec['abend:aus'] !== dayNum(today());
function useClock() {
  const [, re] = useState(0); useStore();
  // Zum Abend und um Mitternacht wechselt der Plan von allein
  useEffect(() => { const off = onSettings(() => re(x => x + 1)), id = setInterval(() => re(x => x + 1), 60_000); return () => { off(); clearInterval(id); }; }, []);
}
export function useDay(): { eve: boolean; v: PlanView } { useClock(); const eve = evening(); return { eve, v: planView(eve) }; }
/** Stellt die ganze App auf Abend um, sobald es so weit ist */
export function useEvening() { useClock(); const ready = useStore().ready, eve = ready && evening(); useEffect(() => { if (ready) setEvening(eve); }, [eve, ready]); }
export const skipEvening = () => patch({ rec: { ...state().p.rec, 'abend:aus': dayNum(today()) } });
/** Der eine Knopf nach jeder Runde: führt zum nächsten Schritt des Tages */
export function DayNext({ kind = 'main', hue }: { kind?: 'main' | 'soft'; hue?: number }) {
  const { eve, v } = useDay(), s = v.steps[v.cur];
  return s ? <Btn full kind={kind} hue={hue} to={s.to}><span class="dn">Weiter<small>{s.title}</small></span></Btn> : <Btn full kind={kind} hue={hue} to="/">{eve ? 'Feierabend' : 'Fertig für heute'}</Btn>;
}
/** Schritte als Perlenschnur: geschafft, jetzt dran, kommt noch */
export function DayList({ v }: { v: PlanView }) {
  return <ol class="tagl">{v.steps.map((s, i) => {
    const st = v.ok[i] ? 'ok' : i === v.cur ? 'now' : '', body = <><i class="tg-p" aria-hidden="true">{v.ok[i] ? <Icon n="check" s={18} w={3} /> : i + 1}</i><span><b>{s.title}</b><small>{s.sub}</small></span><span class="mins">{v.ok[i] ? <span class="sr">geschafft</span> : `${s.mins} min`}</span></>;
    return <li key={s.to} class={st} aria-current={st === 'now' ? 'step' : undefined}>{st ? <div>{body}</div> : <a href={`#${s.to}`} onClick={() => play('tap')}>{body}</a>}</li>;
  })}</ol>;
}
