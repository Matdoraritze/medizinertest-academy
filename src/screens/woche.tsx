import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { CoralArt, kindOf } from '../components/coral';
import { AreaIcon, Icon } from '../components/icons';
import { LiveLotte } from '../components/lotte';
import { inline } from '../components/rich';
import { Btn } from '../components/ui';
import { Scene, type WorldId } from '../components/world';
import { EXAM_AREAS } from '../core/areas';
import { dayNum } from '../core/bilder';
import { corals, fading } from '../core/engine';
import { GROW, growNext, lotteStep } from '../core/grow';
import { buildWeek, reviewWeek, weekCount } from '../core/week';
import { Erfolg } from '../components/erfolg';
import { TRAPS } from '../core/coach';
import { diffDays, shortDate, weekday, weekStart } from '../lib/date';
import { duration, pct, plural } from '../lib/format';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { reduced } from '../state/settings';
import { hold, patch, state, today } from '../state/store';
import { Gone } from './lesson';
import { useNext } from './home';

interface Part { w: WorldId; h: string; p: ComponentChildren; v: ComponentChildren }
/** Wochenrückblick: fünf Bilder, die von selbst weiterlaufen oder per Tipp */
export function Woche() {
  const S = state(), day = today(), last = reviewWeek(day), cur = weekCount(S.days, last) ? last : weekStart(day), W = useMemo(() => buildWeek(S.days, S.attempts, cur, day), [cur]), running = W.to > day, acts = useNext();
  const [i, set] = useState(0), [stop, setStop] = useState(reduced()), less = reduced();
  useEffect(() => { hold(true); return () => hold(false); }, []); useEffect(() => { if (W.n) patch({ rec: { ...state().p.rec, 'woche:gesehen': dayNum(cur) } }); }, []);
  const p = S.p, all = EXAM_AREAS.flatMap(a => corals(p, a.id, day)).filter(c => c.n), fade = fading(p, day), fresh = all.length - fade.length, max = Math.max(1, ...W.per.map(x => x.n)), top = W.per.reduce((a, b) => (b.n > a.n ? b : a)), left = p.exam ? diffDays(day, p.exam) : 0;
  const lesson = acts.find(a => a.kind === 'lesson'), grow = growNext(p, day), few = W.n < 10, d = W.n - W.prev, step = lotteStep(p);
  const show = [...fade.slice(0, 3), ...all.filter(c => c.f === 'frisch').sort((x, y) => y.m - x.m).slice(0, 6 - Math.min(3, fade.length))];
  const parts: Part[] = [
    { w: 'see', h: few ? (running ? 'Deine Woche bisher' : 'Eine kurze Woche') : `${plural(W.n, 'Aufgabe', 'Aufgaben')} an ${plural(W.active, 'Tag', 'Tagen')}`, p: few ? `${plural(W.n, 'Aufgabe', 'Aufgaben')} an ${plural(W.active, 'Tag', 'Tagen')}. Auch kleine Wochen halten Wissen frisch.` : `Das waren ${duration(W.secs)} Übung.${W.prev >= 10 ? (d > 0 ? ` ${plural(d, 'Aufgabe', 'Aufgaben')} mehr als in der Woche davor.` : d < 0 ? ` In der Woche davor waren es ${W.prev}.` : ' Genau so viel wie in der Woche davor.') : ''}`,
      v: <div class="wo-bars">{W.per.map((x, k) => <div key={x.day} class={x === top && x.n && W.per.filter(y => y.n === x.n).length === 1 ? 'top' : ''}><b>{x.n || ''}</b><i style={{ '--v': `${x.n / max * 100}%`, '--d': `${k * 80}ms` } as Record<string, string>} class={x.n ? '' : 'nil'} /><small>{weekday(x.day)}</small></div>)}</div> },
    W.better.length ? { w: W.better[0].area, h: W.better.length === 1 ? 'Ein Thema ist gewachsen' : `${W.better.length === 2 ? 'Zwei' : 'Drei'} Themen sind gewachsen`, p: 'So sicher warst du vor der Woche, und so sicher bist du danach.', v: <ul class="wo-up">{W.better.map((x, k) => <li key={x.name} style={{ '--a': `${(x.a ?? 0) * 100}%`, '--b': `${x.b * 100}%`, '--d': `${200 + k * 220}ms` } as Record<string, string>}><span><AreaIcon a={x.area} s={20} />{x.name}</span><b>{x.a === null ? 'neu' : pct(x.a)} <Icon n="right" s={16} w={2.6} /><span class="sr">jetzt</span> {pct(x.b)}</b><i><em /><u /></i></li>)}</ul> }
      : { w: 'natwi', h: few ? 'Der Anfang ist gemacht' : 'Du hast gehalten, was du kannst', p: few ? 'Ab etwa zehn Aufgaben zu einem Thema sehe ich, was sich bewegt.' : 'Kein Thema ist sprunghaft besser geworden, das ist normal. Neues lernst du in den Lektionen, nicht in der Wiederholung.', v: <LiveLotte mood="focus" size={210} morph={p.avatar.morph} item={p.avatar.item} /> },
    W.stuck || W.trap ? { w: W.stuck?.area ?? 'muster', h: W.stuck ? 'Hier hakt es noch' : 'Eine Falle kam öfter vor', p: W.stuck ? <><b>{W.stuck.name}</b>: {W.stuck.ok} von {W.stuck.n} Aufgaben waren richtig.</> : 'Inhaltlich hakt gerade nichts. Aber an einer Stelle bist du mehrmals hängen geblieben.', v: W.trap ? <div class="wo-trap"><b>{TRAPS[W.trap.trap].name}</b><span class="n">{W.trap.n}×</span><p>{TRAPS[W.trap.trap].what} {inline(TRAPS[W.trap.trap].fix)}</p></div> : <div class="wo-dots" role="img" aria-label={`${W.stuck!.ok} richtig, ${W.stuck!.n - W.stuck!.ok} falsch`}>{Array.from({ length: Math.min(24, W.stuck!.n) }, (_, k) => <i key={k} class={k < Math.round(W.stuck!.ok / W.stuck!.n * Math.min(24, W.stuck!.n)) ? 'ok' : ''} style={{ '--d': `${k * 50}ms` } as Record<string, string>}><Icon n={k < Math.round(W.stuck!.ok / W.stuck!.n * Math.min(24, W.stuck!.n)) ? 'check' : 'x'} s={18} w={2.8} /></i>)}</div> }
      : { w: 'konz', h: 'Nichts hängt fest', p: few ? 'Für ein Urteil war die Woche zu kurz. Das ist kein Problem.' : 'Bei keinem Thema lagst du öfter daneben. Trau dich an schwerere Aufgaben.', v: <LiveLotte mood="joy" size={210} morph={p.avatar.morph} item={p.avatar.item} /> },
    { w: 'mednat', h: !fade.length ? 'Dein Riff leuchtet' : fade.length === 1 ? 'Ein Thema verblasst' : `${fade.length} Themen verblassen`, p: `${fresh ? `${plural(fresh, 'Thema ist', 'Themen sind')} frisch.` : 'Gerade ist kein Thema frisch.'}${W.fixed ? ` ${plural(W.fixed, 'alter Fehler sitzt', 'alte Fehler sitzen')} jetzt.` : ''}${fade.length ? ` Am dringendsten ist ${fade[0].name}.` : ''}`, v: <ul class="wo-reef">{show.map((c, k) => <li key={c.area + c.skill} style={{ '--d': `${k * 110}ms` } as Record<string, string>}><CoralArt kind={kindOf(c.area + c.skill)} m={c.m} v={c.v} /><small>{c.name}</small></li>)}</ul> },
    { w: 'see', h: running ? 'So geht es weiter' : 'Deine neue Woche', p: `${left > 0 ? `Noch ${plural(left, 'Tag', 'Tage')} bis zum Test. ` : ''}Das bringt dir jetzt am meisten.`, v: <div class="wo-next"><LiveLotte mood="happy" size={132} morph={p.avatar.morph} item={p.avatar.item} /><p class="wo-g">{grow ? `Lotte jetzt: ${GROW[step].name}. Als Nächstes: ${grow.step.name}` : 'Lotte ist ausgewachsen'}</p><div class="alts">
      {fade.length > 0 && <a class="alt" href="#/play/riff"><Icon n="reef" s={26} /><span><b>Riff auffrischen</b><small>{fade.slice(0, 2).map(c => c.name).join(', ')}</small></span><Icon n="chev" s={18} /></a>}
      {W.stuck && W.stuck.area !== 'fakten' && W.stuck.area !== 'figuren' && <a class="alt" href={`#/play/skill/${W.stuck.area}/${W.stuck.skill}`}><Icon n="target" s={26} /><span><b>{W.stuck.name}</b><small>Gezielt üben, was hakt</small></span><Icon n="chev" s={18} /></a>}
      {lesson && <a class="alt" href={`#${lesson.to}`}><Icon n="learn" s={26} /><span><b>{lesson.title}</b><small>{lesson.sub}</small></span><Icon n="chev" s={18} /></a>}
      <Erfolg W={W} cls="btn b-white full" />{!lesson && !fade.length && !W.stuck && <a class="alt" href="#/exam"><Icon n="clipboard" s={26} /><span><b>Volle Simulation</b><small>Zeigt, was wirklich sitzt</small></span><Icon n="chev" s={18} /></a>}</div></div> },
  ];
  const N = parts.length, step2 = (k: number) => { if (k < 0) return; if (k >= N) { go('/'); return; } play(k === N - 1 ? 'pearl' : 'bubble'); set(k); };
  useEffect(() => { const f = (e: KeyboardEvent) => { if (document.querySelector('.sheet')) return; if (e.key === 'ArrowRight') step2(i + 1); else if (e.key === 'ArrowLeft') step2(i - 1); else if (e.key === 'Escape') go('/'); else if (e.key === ' ' && !(e.target as HTMLElement).closest('button,a')) { e.preventDefault(); setStop(s => !s); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  if (!W.n) return <Gone text="Noch gibt es nichts zurückzublicken. Nach deiner ersten Lernwoche erzähle ich dir hier, was sich getan hat." to="/" />;
  const c = parts[i], end = i === N - 1;
  return <div class={`woche ${stop ? 'halt' : ''}`} data-w={c.w}><Scene key={`${i}`} w={c.w} rays wide cls="wo-sc" />
    <button type="button" class="wo-tap l" aria-label="Zurück" disabled={i === 0} onClick={() => step2(i - 1)} tabIndex={-1} /><button type="button" class="wo-tap r" aria-label="Weiter" disabled={end} onClick={() => step2(i + 1)} tabIndex={-1} />
    <header><div class="wo-seg" role="img" aria-label={`Bild ${i + 1} von ${N}`}>{parts.map((_, k) => <i key={k} class={k < i ? 'full' : k === i ? 'now' : ''}><em key={i} onAnimationEnd={() => { if (k === i && !end) step2(i + 1); }} /></i>)}</div>
      <div class="wo-top"><span>{running ? `Seit ${shortDate(W.from)}` : `${shortDate(W.from)} bis ${shortDate(W.to)}`}</span>{!less && !end && <button type="button" class="round" aria-label={stop ? 'Weiterlaufen lassen' : 'Anhalten'} aria-pressed={stop} onClick={() => { play('tap'); setStop(!stop); }}><Icon n={stop ? 'play' : 'pause'} s={20} /></button>}<a class="round" href="#/" aria-label="Rückblick schließen"><Icon n="x" /></a></div></header>
    <main key={i} aria-live="polite"><h1>{c.h}</h1><p class="wo-p">{c.p}</p><div class="wo-v">{c.v}</div></main>
    <footer><Btn full kind="white" onClick={() => step2(i + 1)}>{end ? 'Fertig' : 'Weiter'}</Btn></footer></div>;
}
