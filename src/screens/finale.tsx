import { useMemo, useState } from 'preact/hooks';
import { BlackoutArt } from '../components/blackout';
import { BossArt } from '../components/bosses';
import { FinaleRun, Lamps } from '../components/finale';
import { Icon } from '../components/icons';
import { KinoWarm } from '../components/kino';
import { Vorspann } from '../components/plakat';
import type { Outcome } from '../components/player';
import { ResultView } from '../components/result';
import { DayNext } from '../components/tag';
import { Btn } from '../components/ui';
import { AREA, EXAM_AREAS } from '../core/areas';
import { BOSSES } from '../core/boss';
import { allies, buildFinale, FINALE_PASS, finaleMins, type Lamp } from '../core/finale';
import { pct } from '../lib/format';
import { newSeed } from '../lib/rng';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { patch, recentTemplates, recentTexts, roundDone, state, useStore } from '../state/store';

const LT: Record<Lamp, string> = { an: 'brennt', halb: 'flackert', aus: 'dunkel' };
/** Der Endgegner: Vorstellung, Kampf, Auswertung */
export function FinaleScreen() {
  const { p } = useStore(), [run, setRun] = useState(0), [on, start] = useState(false), [out, setOut] = useState<{ o: Outcome; won: boolean; lamps: Lamp[]; xp: number; pearls: number; first: boolean } | null>(null), F = useMemo(() => buildFinale(newSeed(), recentTemplates(), recentTexts()), [run]), help = allies(p), best = p.rec['finale:best'] ?? 0, back = () => go('/exam');
  if (out) return <ResultView o={out.o} passed={out.won} need={FINALE_PASS} title={out.won ? 'Blackout ist besiegt' : 'Beim nächsten Mal wird es hell'} sub={out.won ? (out.first ? 'Er hat dir seine Leuchtangel dagelassen. Du findest sie im Shop bei Lottes Zubehör.' : 'Schon wieder. Er wird langsam handzahm.') : 'Übe zuerst die Bereiche, deren Licht dunkel geblieben ist.'} xp={out.o.xp + out.xp} pearls={out.pearls} record={out.first} actions={<>{out.won ? <DayNext /> : <Btn full to={`/lernen/${EXAM_AREAS.find(a => a.id === F.acts[Math.max(0, out.lamps.indexOf('aus'))].area)!.id}`}>{AREA[F.acts[Math.max(0, out.lamps.indexOf('aus'))].area].short} üben</Btn>}<Btn full kind="ghost" onClick={() => { setOut(null); start(false); setRun(run + 1); }}>Noch einmal antreten</Btn></>}>
    <section class="card"><h2>Deine sieben Lichter</h2><ul class="lampl">{F.acts.map((a, i) => { const rs = out.o.results.filter(r => r.area === a.area), ok = rs.filter(r => r.ok).length; return <li key={a.area} class={out.lamps[i]}><Lamps acts={[a.area]} st={[out.lamps[i]]} /><b>{AREA[a.area].short}</b><span>{ok} von {rs.length}, {LT[out.lamps[i]]}</span></li>; })}</ul></section></ResultView>;
  if (on) return <FinaleRun key={run} F={F} help={help} onExit={back} onDone={(o, won, lamps) => { const first = won && !state().p.rec['finale:won'], sh = Math.round(o.share * 100); if (sh > (state().p.rec['finale:best'] ?? 0)) patch({ rec: { ...state().p.rec, 'finale:best': sh } }); const r = roundDone('finale', o.results, won ? 1 : 0); setOut({ o, won, lamps, xp: r.xp, pearls: r.pearls, first }); scrollTo(0, 0); }} />;
  return <div class="intro bossi fini"><button type="button" class="round plain" aria-label="Zurück" onClick={back}><Icon n="x" /></button>
    <KinoWarm wer="blackout" /><Vorspann id="boss-finale" /><div class="b-hero" data-w="see"><BlackoutArt lit={.42} size={330} /><h1>Blackout</h1><p class="b-kind">Der Endgegner</p></div>
    <p>Er frisst Licht und lebt davon, dass du im Test plötzlich nichts mehr weißt. Sieben Akte, sieben Lichter, Reihenfolge wie am Testtag.</p>
    <ul class="facts"><li><Icon n="clock" /><span>{F.n} Aufgaben in etwa {finaleMins(F)} Minuten. Jeder Akt hat seine eigene Uhr.</span></li><li><Icon n="bulb" /><span>Jeder Treffer ist ein Lichtstrahl. Mit {F.need} wird es hell genug.</span></li><li><Icon n="target" /><span>Verlieren kannst du erst ganz am Ende. Bis dahin zählt jede Aufgabe.</span></li></ul>
    <div class="fin-help">{help.length ? <><p><b>{help.length === 7 ? 'Alle sieben Bosse kämpfen' : help.length === 1 ? 'Ein besiegter Boss kämpft' : `${help.length} besiegte Bosse kämpfen`} auf deiner Seite.</b> Jeder streicht dir einmal zwei falsche Antworten.</p><div>{help.map(a => <BossArt key={a} area={a} size={76} still mood="calm" name={BOSSES[a].name} />)}</div></> : <p><b>Noch kämpfst du allein.</b> Jeder Boss, den du am Ende eines Lernpfads besiegst, hilft dir hier einmal. Antreten kannst du trotzdem.</p>}</div>
    {best > 0 && <p class="tag">Bisher am besten: {pct(best / 100)}</p>}<Btn full onClick={() => { play('tap'); start(true); }}>Kampf beginnen</Btn></div>;
}
/** Eingang zum Endgegner auf Prüfungs- und Lernseite */
export function FinaleDoor() {
  const { p } = useStore(), won = !!p.rec['finale:won'], n = allies(p).length;
  return <a class="fdoor" href="#/play/finale" data-w="see"><BlackoutArt lit={.34} size={260} still /><span><b>{won ? 'Blackout, Revanche' : 'Der Endgegner'}</b><small>{won ? `Besiegt mit ${pct((p.rec['finale:best'] ?? 0) / 100)}` : `Sieben Akte, ein Gegner. ${n ? `${n} von 7 Bossen ${n === 1 ? 'hilft' : 'helfen'} dir` : 'Eine kurze Prüfung aus allen Bereichen'}`}</small></span></a>;
}
