import { useMemo, useState } from 'preact/hooks';
import { BossRun } from '../components/bossfight';
import { BossArt } from '../components/bosses';
import { KinoWarm } from '../components/kino';
import { Icon } from '../components/icons';
import type { Outcome } from '../components/player';
import { ResultView } from '../components/result';
import { DayNext } from '../components/tag';
import { Btn } from '../components/ui';
import { Scene } from '../components/world';
import { ABWEHR, ALB, albOffen, albSecs, albSteps, albSterne, ALB_PASS, HIEB } from '../core/alb';
import { AREA } from '../core/areas';
import { BOSSES } from '../core/boss';
import { practisable } from '../core/rounds';
import type { AreaId } from '../core/types';
import { duration, pct } from '../lib/format';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { albDone, recentTemplates, state, type TestResult } from '../state/store';
import { Gone } from './lesson';

/** Ein besiegter Boss kehrt als Albtraum zurück: Vorstellung, Kampf, Auswertung */
export function AlbScreen({ id }: { id: string }) {
  if (!(id in ALB)) return <Gone text="Diesen Albtraum gibt es nicht." to="/lernen" />;
  if (!albOffen(state().p, id as AreaId)) return <Gone text={`Besiege zuerst ${BOSSES[id as AreaId].name} am Ende des Pfads. Danach öffnet sich der Albtraum.`} to={`/lernen/${id}`} />;
  return <Alb key={id} a={id as AreaId} />;
}
function Alb({ a }: { a: AreaId }) {
  const [run, setRun] = useState(0), [on, start] = useState(false), [out, setOut] = useState<{ o: Outcome; r: TestResult } | null>(null), steps = useMemo(() => albSteps(a, recentTemplates()), [run]), secs = albSecs(steps), B = BOSSES[a], N = ALB[a], hue = AREA[a].hue, home = `/lernen/${a}`;
  const again = () => { setOut(null); start(false); setRun(run + 1); scrollTo(0, 0); };
  if (out) { const { o, r } = out, open = state().p; return <ResultView hue={hue} w={a} o={o} passed={r.passed} stars={r.stars} need={ALB_PASS} xp={o.xp + r.xp} pearls={r.pearls} record={r.best && !r.first} art={<BossArt area={a} size={210} name={B.name} {...(r.passed ? { mood: 'calm' as const } : { alb: 'gestalt' as const })} t={a === 'quanti' ? 0 : r.passed ? 1 : .2} patches={Array(10).fill(r.passed)} />}
    title={r.passed ? 'Der Albtraum ist vorbei' : 'Noch nicht aufgewacht'} sub={r.passed ? (r.first && open.trophies.alb1 && Object.keys(open.rec).filter(k => k.startsWith('alb:')).length === 1 ? 'Lotte kann jetzt die Sternenhaut tragen. Du findest sie im Shop.' : `${B.name} schläft wieder ruhig.`) : `Zum Aufwachen brauchst du ${pct(ALB_PASS)}. Schwere Aufgaben kannst du vorher in Ruhe üben.`}
    actions={r.passed ? <><DayNext hue={hue} /><Btn full kind="ghost" to={home}>Zum Pfad</Btn></> : <><Btn full hue={hue} onClick={again}>Noch einmal</Btn><Btn full kind="soft" to={practisable(a) ? `/play/free/${a}/3/10/0` : home}>{practisable(a) ? 'Schwere Aufgaben üben' : 'Zum Pfad'}</Btn></>} />; }
  if (on) return <BossRun key={run} alb area={a} h={hue} steps={steps} secs={secs} pass={ALB_PASS} onExit={() => go(home)} onDone={(o, bonus) => { setOut({ o, r: albDone(a, o.share, o.results, bonus) }); scrollTo(0, 0); }} />;
  const n = steps.filter(s => s.t === 'task' && !s.filler).length, need = Math.ceil(n * ALB_PASS - 1e-9), memo = steps.find(s => s.t === 'persons' || s.t === 'figures') as { n: number; secs: number; t: string } | undefined, grids = steps.filter(s => s.t === 'grid') as { secs: number }[], best = albSterne(state().p, a);
  return <div class="intro bossi albi" style={{ '--h': hue } as Record<string, number>}><button type="button" class="round plain" aria-label="Zurück" onClick={() => go(home)}><Icon n="x" /></button>
    <KinoWarm wer={a} /><div class="b-hero" data-w={a}><Scene w={a} cls="lair" /><span class="alb-s" aria-hidden="true"><BossArt area={a} size={330} still alb="schatten" /></span><BossArt area={a} size={330} name={B.name} alb="gestalt" t={.12} dreh /><h1>{B.name}</h1><b class="b-kind">Albtraum: {N.kind}</b></div><p>{N.story}</p>
    <ul class="facts">{grids.length ? <><li><Icon n="loop" /><span><b>Drei Raster, drei Regeln.</b> Nach jedem Raster musst du dich umstellen.</span></li><li><Icon n="clock" /><span>Die Uhr wird kürzer: {grids.map(g => g.secs).join(', ').replace(/, (\d+)$/, ' und $1')} Sekunden.</span></li><li><Icon n="heart" /><span>Besiegt ab <b>{pct(ALB_PASS)}</b> der möglichen Punkte.</span></li></>
      : <>{memo && <li><Icon n="eye" /><span><b>{memo.n} {memo.t === 'persons' ? 'Personen' : 'Figuren'}</b> in {duration(memo.secs)} einprägen, dann beginnt der Kampf.</span></li>}<li><Icon n="bolt" /><span><b>Schlag:</b> Ein Balken läuft ab. Wer vorher richtig antwortet, kontert und gewinnt {ABWEHR} Sekunden. Sonst sind {HIEB} Sekunden weg.</span></li>{a !== 'muster' && <li><Icon n="eye" /><span><b>Schleier:</b> Die Antworten sind verdeckt. Such erst selbst nach dem Ergebnis, dann deck sie auf.</span></li>}<li><Icon n="heart" /><span><b>{n} schwere Aufgaben</b> in {secs / 60} Minuten. Mit {need} Treffern endet der Albtraum, beim {n - need + 1}. Fehler der Kampf.</span></li></>}</ul>
    {best > 0 && <p class="tag">Bisher: {best} von 3 Sternen</p>}<Btn full hue={hue} onClick={() => { play('tap'); start(true); }}>In den Albtraum</Btn></div>;
}
