import { Component } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Icon } from './components/icons';
import { Lotte } from './components/lotte';
import { FachBlase } from './components/fachblase';
import { PartyHost } from './components/party';
import { useEvening } from './components/tag';
import { AREA } from './core/areas';
import { BILD } from './content/bilder';
import { FILM, type FilmId } from './core/films';
import type { AreaId } from './core/types';
import { lastScroll, runIris } from './lib/iris';
import { dirOf, usePath, type Dir } from './lib/router';
import { unsplash } from './lib/splash';
import { applyUpdate, onUpdate } from './pwa';
import { HoehleScreen } from './screens/hoehle';
import { useHimmel } from './components/himmel';
import { Stroemung } from './components/meer';
import { wurf, wurfVon } from './core/schatten';
import { Zeitraffer } from './screens/zeitraffer';
import { Montagsfilm } from './screens/montag';
import { PostScreen } from './screens/post';
import { TruheScreen } from './screens/truhe';
import { Aquarium } from './screens/aquarium';
import { Analysis } from './screens/analysis';
import { Plan } from './screens/plan';
import { ExamHub, ExamResult, ExamRun } from './screens/exam';
import { ExamDay } from './screens/examday';
import { Bibliothek } from './screens/bibliothek';
import { MODELL } from './core/modelle';
import { Bilder, BildScreen } from './screens/bilder';
import { Filme, FilmScreen } from './screens/film';
import { Home } from './screens/home';
import { KurScreen } from './screens/kur';
import { AreaPath, Classic, Learn } from './screens/learn';
import { CalcHub } from './screens/calc';
import { Gone, LessonScreen } from './screens/lesson';
import { Labor } from './screens/labor';
import { Modelle, ModellScreen } from './screens/modelle';
import { Bridges, MemoHub } from './screens/merken';
import { Merkliste } from './screens/merkliste';
import { Suche } from './screens/suche';
import { Onboarding } from './screens/onboarding';
import { Profile, Shop } from './screens/profile';
import { Sammlung } from './screens/sammlung';
import { RoundScreen } from './screens/round';
import { Reef } from './screens/reef';
import { Settings } from './screens/settings';
import { Breathe } from './screens/smart';
import { Ausprobieren } from './screens/ausprobieren';
import { FallScreen, Faelle } from './screens/faelle';
import { Kurven, KurveScreen } from './screens/kurven';
import { ReiseScreen } from './screens/reise';
import { Formeln, FormelScreen, FormelUeben } from './screens/formeln';
import { Klein, KleinRaten } from './screens/klein';
import { Theater, TheaterScreen } from './screens/theater';
import { WandelScreen, Wandeln } from './screens/wandel';
import { Roentgen, RoentgenSuche } from './screens/roentgen';
import { Abendfrage } from './screens/abendfrage';
import { Frisch, Wahr } from './screens/wahr';
import { Woche } from './screens/woche';
import { TempoHub } from './screens/tempo';
import { Lexikon, Topics } from './screens/themen';
import { FreeTraining, Training } from './screens/training';
import { download } from './state/backup';
import { dueReviews, useStore } from './state/store';

const TABS: [string, string, string, RegExp][] = [['/', 'home', 'Heute', /^\/(woche)?$/], ['/lernen', 'learn', 'Lernen', /^\/(lernen|bibliothek|klassik|lexikon|filme?|bilder|modelle?|labor|suche|ausprobieren|kurven|faelle|reise|roentgen|klein|wandel|formeln|theater)(\/|$)/], ['/training', 'training', 'Training', /^\/(training|kopfrechnen|tempo|merken|merkliste|atmen|kur)(\/|$)/], ['/exam', 'exam', 'Prüfung', /^\/(exam|pruefungstag)/], ['/profil', 'profile', 'Profil', /^\/(profil|shop|aquarium|trophaeen|analyse|themen|riff|plan|einstellungen)/]];
function route(p: string): [preact.ComponentChildren, boolean, string] {
  const s = p.split('/').slice(1);
  switch (s[0]) {
    case '': return [<Home />, true, 'Heute'];
    case 'lernen': return s[1] ? AREA[s[1] as AreaId] ? [<AreaPath key={s[1]} id={s[1] as AreaId} />, true, AREA[s[1] as AreaId].name] : [<Gone text="Diesen Bereich gibt es nicht." to="/lernen" />, true, 'Lernen'] : [<Learn />, true, 'Lernen'];
    case 'lesson': return AREA[s[1] as AreaId] ? [<LessonScreen area={s[1] as AreaId} id={s[2]} phase={s[3]} />, false, 'Lektion'] : [<Gone text="Diese Lektion gibt es nicht." to="/lernen" />, true, 'Lernen'];
    case 'abendfrage': return [<Abendfrage />, false, 'Abendfrage'];
    case 'play': if (s[1] === 'wahr') return [<Wahr />, false, 'Wahr oder falsch']; if (s[1] === 'frisch') return [<Frisch key={p} area={s[2] as AreaId} id={s[3]} />, false, 'Auffrischen'];
      return [<RoundScreen key={p} kind={s[1]} args={s.slice(2)} />, false, 'Training'];
    case 'training': return s[1] === 'frei' ? [<FreeTraining />, true, 'Eigene Runde'] : [<Training />, true, 'Training'];
    case 'exam': return s[1] === 'run' ? [<ExamRun key={s[2]} id={s[2]} />, false, 'Simulation'] : s[1] === 'result' ? [<ExamResult key={s[2]} id={s[2]} />, true, 'Auswertung'] : [<ExamHub />, true, 'Prüfung'];
    case 'pruefungstag': return [<ExamDay />, true, 'Prüfungstag'];
    case 'profil': return [<Profile />, true, 'Profil'];
    case 'trophaeen': return [<Sammlung />, true, 'Sammlung'];
    case 'aquarium': return [<Aquarium />, true, 'Lottes Aquarium'];
    case 'hoehle': return [<HoehleScreen />, true, 'Lottes Zuhause'];
    case 'post': return [<PostScreen key={s[1]} so={s[1] ?? ''} />, false, 'Flaschenpost'];
    case 'montag': return [<Montagsfilm />, false, 'Montagsfilm'];
    case 'truhe': return [<TruheScreen />, false, 'Schatztruhe'];
    case 'shop': return [<Shop />, true, 'Shop'];
    case 'analyse': return [<Analysis />, true, 'Analyse'];
    case 'plan': return [<Plan />, true, 'Tauchkarte'];
    case 'themen': return [<Topics />, true, 'Themenkarte'];
    case 'bibliothek': return [<Bibliothek />, true, 'Bibliothek'];
    case 'klassik': return [<Classic />, true, 'Klassik-Module'];
    case 'filme': return [<Filme />, true, 'Erklärfilme'];
    case 'lexikon': return [<Lexikon key={s[1]} id={s[1]} />, true, 'Nachschlagen'];
    case 'kopfrechnen': return [<CalcHub />, true, 'Kopfrechnen'];
    case 'tempo': return [<TempoHub />, true, 'Tempotraining'];
    case 'merken': return s[1] === 'bruecken' ? [<Bridges />, true, 'Eselsbrücken'] : [<MemoHub />, true, 'Merktechniken'];
    case 'bilder': return s[1] ? [<BildScreen key={s[1]} id={s[1]} />, true, BILD[s[1]]?.title ?? 'Merkbild'] : [<Bilder />, true, 'Merkbilder'];
    case 'modelle': return s[1] ? [<ModellScreen key={s[1]} id={s[1]} />, true, MODELL[s[1]]?.title ?? '3D-Modell'] : [<Modelle />, true, '3D-Modelle'];
    case 'labor': return [<Labor key={s[1]} id={s[1]} />, true, 'Labor'];
    case 'woche': return [<Woche />, false, 'Wochenrückblick'];
    case 'ausprobieren': return [<Ausprobieren />, true, 'Ausprobieren'];
    case 'kurven': return s[1] ? [<KurveScreen key={s[1]} id={s[1]} />, false, 'Kurve zeichnen'] : [<Kurven />, true, 'Kurve zeichnen'];
    case 'faelle': return s[1] ? [<FallScreen key={s[1]} id={s[1]} />, false, 'Fall-Detektiv'] : [<Faelle />, true, 'Fall-Detektiv'];
    case 'reise': return [<ReiseScreen key={s[1]} id={s[1]} />, false, 'Körperreise'];
    case 'wandel': return s[1] ? [<WandelScreen key={s[1]} id={s[1]} />, true, 'Gesund und krank'] : [<Wandeln />, true, 'Gesund und krank'];
    case 'theater': return s[1] ? [<TheaterScreen key={s[1]} id={s[1]} />, true, 'Lottes Theater'] : [<Theater />, true, 'Lottes Theater'];
    case 'formeln': return s[1] === 'ueben' ? [<FormelUeben />, false, 'Formeln umstellen'] : s[1] ? [<FormelScreen key={s[1]} id={s[1]} />, true, 'Formeln umstellen'] : [<Formeln />, true, 'Formeln umstellen'];
    case 'klein': return s[1] === 'schaetzen' ? [<KleinRaten />, false, 'Größen schätzen'] : [<Klein />, true, 'Reise ins Kleine'];
    case 'roentgen': return s[1] === 'suche' ? [<RoentgenSuche />, false, 'Röntgenblick'] : [<Roentgen />, true, 'Röntgenblick'];
    case 'suche': return [<Suche von={s[1]} />, true, 'Suche'];
    case 'merkliste': return [<Merkliste key={s[1] ?? ''} tab={s[1]} />, true, 'Merkliste'];
    case 'atmen': return [<Breathe />, true, 'Durchatmen'];
    case 'kur': return [<KurScreen />, true, 'Fehlerkur'];
    case 'riff': return s[1] === 'zeitraffer' ? [<Zeitraffer />, false, 'Riff im Zeitraffer'] : [<Reef />, true, 'Gedächtnisriff'];
    case 'film': return [<FilmScreen key={s[1]} id={s[1] as FilmId} />, true, FILM[s[1] as FilmId]?.title ?? 'Film'];
    case 'einstellungen': return [<Settings />, true, 'Einstellungen'];
    default: return [<Gone text="Diese Seite gibt es nicht." to="/" />, true, 'Nicht gefunden'];
  }
}
/** Fängt unerwartete Fehler ab, damit niemand vor einer leeren Seite sitzt und der Lernstand sicher bleibt. */
export class Guard extends Component<{ children: preact.ComponentChildren }, { e?: Error }> {
  static getDerivedStateFromError(e: Error) { return { e }; }
  render() {
    if (!this.state.e) return this.props.children;
    unsplash(); return <div class="gone"><Lotte mood="sad" size={140} step={4} /><h1>Da ist etwas schiefgelaufen</h1><p>Dein Lernstand ist gespeichert. Lade die Seite neu, um weiterzumachen.</p><button type="button" class="btn b-main" onClick={() => { location.hash = '#/'; location.reload(); }}>Neu laden</button><button type="button" class="link" onClick={() => void download().catch(() => { })}>Lernstand sichern</button><small>{this.state.e.message}</small></div>;
  }
}
/** Richtung und Länge aller Schatten: jede Minute nach dem echten Sonnenstand */
function useSchatten() {
  const z = useHimmel(), w = wurfVon(z); useLayoutEffect(() => { Object.assign(wurf, w); const s = document.documentElement.style; s.setProperty('--sx', String(w.x)); s.setProperty('--sl', String(w.l)); s.setProperty('--sa', String(w.a)); }, [w.x, w.l, w.a]);
}
export function App() {
  useEvening(); useSchatten();
  const S = useStore(), p = usePath(), [upd, setUpd] = useState(false), first = S.ready && !S.p.onboarded, [view, tabs, title] = S.ready && !first ? route(p) : [null, false, 'Willkommen'];
  const was = useRef<{ p: string; dir: Dir | 'ab' | 'auf' }>({ p, dir: '' }); if (was.current.p !== p) { const a = TABS.findIndex(t => t[0] === was.current.p), b = TABS.findIndex(t => t[0] === p); was.current = { p, dir: a >= 0 && b >= 0 ? (b > a ? 'ab' : 'auf') : dirOf(was.current.p, p) }; }
  useEffect(() => onUpdate(() => setUpd(true)), []);
  const view$ = useRef<HTMLDivElement>(null);
  useEffect(() => { document.title = `${title} · Medizinertest Academy`; }, [title]);
  useLayoutEffect(() => { scrollTo(0, was.current.dir === 'bwd' && p !== '/' ? lastScroll(p) : 0); runIris(view$.current); }, [p]);
  // Nach dem Einstieg wechselt die Ansicht, ohne dass sich die Adresse ändert
  useLayoutEffect(() => { scrollTo(0, 0); }, [first]);
  useEffect(() => { if (S.ready) unsplash(first); }, [S.ready]);
  if (!S.ready) return <div class="boot" />;
  const due = dueReviews().length;
  return <div class={`app ${tabs ? 'tabs' : 'full'}`}>
    {tabs && <nav class="tabbar" aria-label="Hauptnavigation"><a href="#/" class="logo"><Lotte still step={4} size={42} morph={S.p.avatar.morph} /><b>Medizinertest<br />Academy</b></a><i class="tperle" aria-hidden="true" style={{ '--i': TABS.findIndex(t => t[3].test(p)) } as Record<string, number>} />{TABS.map(([to, ic, l, re]) => { const on = re.test(p); return <a key={to} href={`#${to}`} class={on ? 'on' : ''} aria-current={on ? 'page' : undefined}><span class="ti"><Icon n={ic} s={26} w={on ? 2.500 : 2} />{to === '/training' && due > 0 && <em>{due > 9 ? '9+' : due}</em>}</span><span>{l}</span></a>; })}</nav>}
    <div ref={view$} class={`view ${was.current.dir}`} key={first ? 'onb' : p.split('/').slice(0, 5).join('/')}>{S.error && <p class="warn top-warn" role="alert">{S.error}</p>}{first ? <Onboarding /> : view}</div>
    {!first && tabs && <Stroemung />}{!first && <><FachBlase /><PartyHost /></>}
    {upd && tabs && <div class="upd"><span>Eine neue Version ist da.</span><button type="button" class="btn b-white small" onClick={applyUpdate}>Aktualisieren</button></div>}
  </div>;
}
