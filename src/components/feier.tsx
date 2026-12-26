import { useEffect, useRef, useState } from 'preact/hooks';
import { play } from '../lib/sound';
import { feierStufe } from '../state/settings';
import { CoralArt } from './coral';
import { Fish } from './world';
import type { AreaId } from '../core/types';

/* Kleine Feiern nach richtigen Antworten. Sie liegen über der Aufgabe, fangen keine Tipps ab und gehen von allein. */

/** Bei 3, 5 und jeder vollen Fünf ab 10 rollt eine Welle */
export const welle = (n: number) => n === 3 || n === 5 || (n >= 10 && n % 5 === 0);
/** Weg nach `ms`: true, solange die Szene läuft */
function useKurz(an: boolean, ms: number) {
  const [on, set] = useState(an);
  useEffect(() => { if (!an) return; const t = setTimeout(() => set(false), ms); return () => clearTimeout(t); }, []);
  return on;
}

/** Zähler für Treffer in Folge. Er wächst mit und zerplatzt bei einem Fehler in Blasen. */
export function Kombo({ n }: { n: number }) {
  const was = useRef(n), [burst, set] = useState(0);
  useEffect(() => { const vorher = was.current; was.current = n; if (vorher >= 2 && !n && feierStufe() >= 2) { set(vorher); setTimeout(() => play('burst'), 260); } }, [n]);
  useEffect(() => { if (!burst) return; const t = setTimeout(() => set(0), 800); return () => clearTimeout(t); }, [burst]);
  if (burst && !n) return <span class="kombo pop" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--a': `${i * 45}deg` } as Record<string, string>} />)}<b>{burst}</b></span>;
  if (n < 2) return null;
  return <span class="kombo" key={n} style={{ '--s': `${Math.min(1.24, 1 + (n - 2) * .03)}` } as Record<string, string>} role="img" aria-label={`${n} richtig in Folge`}><b>{n}</b></span>;
}

/** Serien-Welle: Das Wasser wird heller, ein Schwarm zieht vorbei, der Ton steigt */
export function Welle({ n }: { n: number }) {
  const stufe = n >= 10 ? 3 : n >= 5 ? 2 : 1, voll = feierStufe() === 3, on = useKurz(feierStufe() >= 2 && welle(n), voll ? 2600 : 2000);
  useEffect(() => { if (!on) return; const t = setTimeout(() => play('wave', 0, stufe * 3 - 3), 240); return () => clearTimeout(t); }, []);
  if (!on) return null;
  const fische = [0, 4, 7, 12][stufe] + (voll ? 6 : 0);
  return <div class={`welle w${stufe} ${voll ? 'voll' : ''}`}><div class="we-w" aria-hidden="true" /><svg class="we-f" viewBox="0 0 400 120" aria-hidden="true">{Array.from({ length: fische }, (_, i) => <g key={i} class="we-1" style={{ animationDelay: `${(i * 67 % 300) / 1000}s` }}><Fish x={30 + (i * 83) % 300} y={18 + (i * 47) % 84} s={.7 + (i % 3) * .18} c="we-i" flip /></g>)}</svg><p role="status"><b>{n}</b> in Folge</p></div>;
}

/** Schnell und richtig: ein Delfin springt über den Bildschirm */
export function Delfin() {
  const on = useKurz(feierStufe() >= 2, 1500);
  useEffect(() => { if (on) play('dolphin'); }, []);
  if (!on) return null;
  return <div class="delfin"><div class="df-x"><div class="df-y"><svg viewBox="-6 -4 132 70" width="132" height="70" aria-hidden="true">
    <path class="df-b" d="M2 30c3 1 6 3 9 6C22 17 45 8 66 10c19 2 33 10 41 20l12 2c3 1 3 5 0 5l-14 2c-11 9-29 12-47 9-17-3-31-4-43 0L12 60l2-14L0 40c3-1 6-1 9 0-1-4-4-7-7-10Z" />
    <path class="df-b" d="M48 13C52 2 63-1 73 1c-6 3-9 8-9 13ZM60 46c-2 9-9 14-17 14 5-4 6-9 6-13Z" />
    <path class="df-u" d="M28 41c14 3 28 8 46 7 14-1 24-6 31-10l-12 8c-16 8-40 5-65-5Z" />
    <circle class="df-e" cx="96" cy="27" r="2.600" /></svg></div></div><p role="status">Blitzschnell</p></div>;
}

/** Comeback: Die bleiche Koralle zerbricht, eine neue wächst */
export function Comeback({ area, kind }: { area: AreaId; kind: number }) {
  const an = feierStufe() >= 2;
  useEffect(() => { const t = setTimeout(() => play('comeback'), 380); return () => clearTimeout(t); }, []);
  return <div class={`comeback ${an ? 'an' : ''}`} data-w={area}>
    <div class="cb-a" aria-hidden="true">{an && [1, 2, 3].map(i => <span key={i} class={`cb-s cbs${i}`}><CoralArt kind={kind} m={.7} v={0} /></span>)}<span class="cb-n"><CoralArt kind={kind} m={.9} v={1} /></span></div>
    <p><b>Comeback!</b>Das war früher falsch. Jetzt sitzt es.</p></div>;
}

/* ── Ende einer Runde ── */

/** Zählt hoch und lässt dabei jeden Schritt ein wenig höher klingen */
export function Zaehlen({ to, pre = '', ab = 0, ton }: { to: number; pre?: string; /** Halbtöne, bei denen die Leiter beginnt */ ab?: number; ton: boolean }) {
  const [v, set] = useState(feierStufe() ? 0 : to);
  useEffect(() => {
    if (!feierStufe()) { set(to); return; } let k = 0; const schritte = Math.max(1, Math.min(12, to)), ms = Math.min(1000, 120 + schritte * 75);
    const id = setInterval(() => { k++; set(Math.round(to * k / schritte)); if (ton && to > 0) play('count', 0, ab + k); if (k >= schritte) clearInterval(id); }, ms / schritte);
    return () => clearInterval(id);
  }, [to]);
  return <span class="cnt">{pre}{v.toLocaleString('de-DE')}</span>;
}

/** Die Muschel nach jeder Runde: antippen, dann zeigt sie, was drin ist */
export function Muschel({ onOpen }: { onOpen: () => void }) {
  const [auf, set] = useState(false), t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const open = () => { if (auf) return; set(true); play('shell'); t.current = window.setTimeout(onOpen, 520); };
  return <button type="button" class={`muschel ${auf ? 'auf' : ''}`} onClick={open}><svg viewBox="0 0 160 116" width="132" height="96" aria-hidden="true">
    <g class="ms-in"><circle cx="80" cy="66" r="15" /><circle class="ms-gl" cx="74" cy="60" r="4" /></g>
    <g class="ms-top"><path d="M14 62C14 24 46 6 80 6s66 18 66 56Z" /><path class="ms-l" d="M80 8v52M52 14l12 46M108 14 96 60M28 32l24 28M132 32l-24 28" /></g>
    <path class="ms-bot" d="M14 64h132c0 30-30 48-66 48S14 94 14 64Z" /></svg><span>Muschel öffnen</span></button>;
}

/** Wie Lotte auf das Ergebnis reagiert: je drei Varianten fürs Tanzen, Staunen und Trösten */
export const REAKTION = {
  tanz: { mood: 'joy', say: ['Tanz mit mir!', 'Alles richtig. Wow!', 'Das war perfekt!'] },
  staun: { mood: 'wow', say: ['Oh, stark!', 'Schau dich an!', 'Das sitzt!'] },
  trost: { mood: 'sad', say: ['Ich bleib bei dir.', 'Jeder Fehler zählt mit.', 'Morgen sitzt mehr.'] },
} as const;
export type Reaktion = keyof typeof REAKTION;
export const reaktion = (share: number, passed?: boolean): Reaktion => (passed === false || (passed === undefined && share < .6) ? 'trost' : share >= .999 ? 'tanz' : 'staun');
