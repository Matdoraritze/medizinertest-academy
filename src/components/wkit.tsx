import type { ComponentChildren } from 'preact';
import { fmt } from '../lib/format';
import { play } from '../lib/sound';
import { inline } from './rich';

/* Bausteine für die Grafiken zum Ausprobieren */
export function Slider({ label, v, set, min, max, step = 1, show }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number; show?: string }) {
  return <label class="slider"><span><b>{inline(label)}</b><output>{show ?? fmt(v)}</output></span><input type="range" min={min} max={max} step={step} value={v} aria-label={label.replace(/[*^~]/g, '')} aria-valuetext={(show ?? fmt(v)).replace(/[*^~]/g, '')} style={{ '--p': `${(v - min) / (max - min) * 100}%` } as Record<string, string>} onInput={e => set(+e.currentTarget.value)} /></label>;
}
export const Out = ({ children, big, tone }: { children: ComponentChildren; big?: string; tone?: 'g' | 'b' }) => <div class={`out ${tone ?? ''}`}>{big && <b>{big}</b>}<span>{children}</span></div>;
export const Bars = ({ rows }: { rows: [string, number, string, string?][] }) => <div class="wbars">{rows.map(([l, v, t, c]) => <div key={l}><span>{l}</span><i><em style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, background: c }} /></i><b>{t}</b></div>)}</div>;
/** Schrittweise durch eine Grafik blättern */
export const Stepper = ({ i, set, n, title }: { i: number; set: (i: number) => void; n: number; title: string }) => <div class="wstep"><button type="button" class="btn b-soft small" disabled={!i} onClick={() => { play('tap'); set(i - 1); }}>Zurück</button><b>{title}</b><button type="button" class="btn b-soft small" disabled={i === n - 1} onClick={() => { play('tap'); set(i + 1); }}>Weiter</button></div>;
/** Antippbarer Teil einer Zeichnung, auch mit der Tastatur */
export const Part = ({ on, pick, name, children, x }: { on: boolean; pick: () => void; name: string; children: ComponentChildren; x?: string }) => <g role="button" tabIndex={0} aria-label={name} aria-pressed={on} class={`pt ${on ? 'on' : ''} ${x ?? ''}`} onClick={() => { play('tap'); pick(); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>{children}</g>;
