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
