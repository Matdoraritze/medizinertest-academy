import { useState } from 'preact/hooks';
import { LiveLotte } from '../components/lotte';
import { Bubbles, Btn } from '../components/ui';
import { Rays, Scene, Waterline } from '../components/world';
import { NEWS } from '../core/model';
import { diffDays } from '../lib/date';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { patch, startExam, state, today } from '../state/store';
import { GOALS } from './settings';

export function Onboarding() {
  const [i, set] = useState(0), [name, setName] = useState(''), t = today(), [exam, setExam] = useState(t < '2027-05-08' ? '2027-05-08' : ''), [goal, setGoal] = useState(60), next = () => { play('bubble'); set(i + 1); scrollTo(0, 0); };
  const done = (check: boolean) => { patch({ name: name.trim(), exam, goal, onboarded: true, rec: { ...state().p.rec, [NEWS]: 1 } }); void navigator.storage?.persist?.().catch(() => { }); play('pass'); if (check) go(`/exam/run/${startExam('check').id}`); else go('/', true); };
  const left = exam ? diffDays(t, exam) : 0;
  return <div class="onb" data-w="see" style={{ '--i': i } as Record<string, number>}><div class="onb-bg" aria-hidden="true"><div class="onb-col"><span class="sun" /><div class="onb-w"><Rays /><Scene w="see" cls="lair" /></div><Waterline /></div></div>{i > 0 && <Bubbles n={9} />}<div class={`onb-l st${i}`}><LiveLotte key={i} size={210} mood={['happy', 'think', 'focus', 'joy'][i] as 'happy'} /></div><div class="onb-in" key={i}>
    {i === 0 && <><h1>Hallo, ich bin Lotte.</h1><p>Bei mir wachsen Beine nach. Bei dir Wissen. Zusammen tauchen wir durch alle sieben Bereiche des TMSnat.</p><label class="field"><span class="sr">Dein Name</span><input value={name} maxLength={24} placeholder="Wie heißt du? (freiwillig)" autocomplete="given-name" onInput={e => setName(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && next()} /></label><Btn full kind="white" onClick={next}>Los geht’s</Btn><small>Ohne Konto. Alles bleibt auf diesem Gerät.</small></>}
    {i === 1 && <><h1>Wann ist dein Test?</h1><p>Der alte TMS lief im November 2026 aus. Der Nachfolger TMSnat startet am 8. und 9. Mai 2027.</p><label class="field"><span class="sr">Testtermin</span><input type="date" value={exam} min={t} onInput={e => setExam(e.currentTarget.value)} /></label>{left > 0 && <p class="tag">Noch {left} Tage</p>}<Btn full kind="white" onClick={next}>Weiter</Btn><button type="button" class="link" onClick={() => { setExam(''); next(); }}>Weiß ich noch nicht</button></>}
    {i === 2 && <><h1>Wie viel am Tag?</h1><p>Lieber wenig und oft. Du kannst das jederzeit ändern.</p><div class="goals" role="radiogroup" aria-label="Tagesziel">{GOALS.map(([v, n, m]) => <button type="button" role="radio" aria-checked={goal === v} class={goal === v ? 'on' : ''} key={v} onClick={() => { play('tap'); setGoal(v); }}><b>{n}</b><span>etwa {m}</span><small>{v} XP</small></button>)}</div><Btn full kind="white" onClick={next}>Weiter</Btn></>}
    {i === 3 && <><h1>So läuft es</h1><ol class="how"><li><b>Lernen</b> Kurze Karten, Beispiele, Experimente zum Anfassen.</li><li><b>Üben</b> Mit Erklärung zu jeder Antwort.</li><li><b>Test</b> Erst wenn du bestehst, geht es tiefer.</li></ol><Btn full kind="white" onClick={() => done(false)}>Erste Lektion starten</Btn><button type="button" class="link" onClick={() => done(true)}>Erst prüfen, wo ich stehe (29 min)</button></>}
    <div class="dots" aria-hidden="true">{[0, 1, 2, 3].map(k => <i key={k} class={k === i ? 'on' : ''} />)}</div></div></div>;
}
