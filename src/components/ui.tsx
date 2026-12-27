import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { reduced } from '../state/settings';
import { play } from '../lib/sound';
import { go } from '../lib/router';
import { Icon } from './icons';

/** Preact 11 ergänzt keine Einheiten mehr */
export const px = (n: number) => `${n}px`;
type BtnP = { children: ComponentChildren; kind?: 'main' | 'soft' | 'ghost' | 'white' | 'bad'; onClick?: (e: MouseEvent) => void; to?: string; disabled?: boolean; full?: boolean; small?: boolean; hue?: number; id?: string; label?: string; autoFocus?: boolean };
/** Taster mit spürbarer Kante. Mit `to` wird daraus ein echter Link. */
export function Btn({ children, kind = 'main', onClick, to, disabled, full, small, hue, id, label, autoFocus }: BtnP) {
  const cls = `btn b-${kind} ${full ? 'full' : ''} ${small ? 'small' : ''} ${hue !== undefined ? 'hued' : ''}`, style = hue !== undefined ? { '--h': hue } as Record<string, number> : undefined;
  if (to && !disabled) return <a id={id} class={cls} style={style} href={`#${to}`} aria-label={label} onClick={onClick}>{children}</a>;
  return <button id={id} type="button" class={cls} style={style} disabled={disabled} onClick={onClick} aria-label={label} autofocus={autoFocus}>{children}</button>;
}
/** Meldet, sobald ein Element zum ersten Mal zu sehen ist: Diagramme bauen sich erst vor den Augen auf */
export function useSeen(): [(e: Element | null) => void, boolean] {
  const [seen, set] = useState(reduced), io = useRef<IntersectionObserver | undefined>(undefined);
  const ref = useRef((e: Element | null) => { io.current?.disconnect(); if (!e) return; io.current = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { io.current?.disconnect(); requestAnimationFrame(() => set(true)); } }, { threshold: .15 }); io.current.observe(e); });
  return [ref.current, seen];
}
/** Balken, der von null auf seinen Wert wächst; i staffelt mehrere nebeneinander */
export function Grow({ v, i = 0, axis = 'x', cls }: { v: number; i?: number; axis?: 'x' | 'y'; cls?: string }) {
  const [ref, seen] = useSeen(), s = `${seen ? Math.max(0, Math.min(1, v)) * 100 : 0}%`;
  return <em ref={ref} class={`gro ${cls ?? ''}`} style={{ [axis === 'x' ? 'width' : 'height']: s, transitionDelay: `${i * 60}ms` }} />;
}
export function Ring({ v, size = 64, w = 7, children, cls }: { v: number; size?: number; w?: number; children?: ComponentChildren; cls?: string }) {
  const r = (size - w) / 2, c = 2 * Math.PI * r, [ref, seen] = useSeen();
  return <div ref={ref} class={`ring ${cls ?? ''}`} style={{ width: px(size), height: px(size) }}><svg width={size} height={size} aria-hidden="true"><circle class="ring-bg" cx={size / 2} cy={size / 2} r={r} stroke-width={w} /><circle class="ring-fg" cx={size / 2} cy={size / 2} r={r} stroke-width={w} stroke-dasharray={`${c}`} style={{ opacity: v > 0 ? 1 : 0, strokeDashoffset: px(c * (1 - (seen ? Math.min(1, Math.max(0, v)) : 0))) }} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></svg><div class="ring-in">{children}</div></div>;
}
export function Bar({ v, label, cls }: { v: number; label?: string; cls?: string }) {
  const [ref, seen] = useSeen();
  return <div ref={ref} class={`bar ${cls ?? ''}`} role="progressbar" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? 'Fortschritt'}><i style={{ width: `${seen ? Math.max(v > 0 ? 3 : 0, Math.min(1, v) * 100) : 0}%` }} /></div>;
}
/** Zahl, die sichtbar hochzählt */
export function Count({ to, from = 0, pre = '', suf = '' }: { to: number; from?: number; pre?: string; suf?: string }) {
  const [v, set] = useState(reduced() ? to : from), [ref, seen] = useSeen(), at = useRef(from);
  useEffect(() => { if (reduced()) { set(to); return; } if (!seen) return; const a = at.current; let id = 0; const t0 = performance.now(), f = (t: number) => { const x = Math.min(1, (t - t0) / 900); at.current = Math.round(a + (to - a) * (1 - (1 - x) ** 3)); set(at.current); if (x < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [to, seen]);
  return <span ref={ref} class="cnt">{pre}{v.toLocaleString('de-DE')}{suf}</span>;
}
/** Blatt von unten; lässt sich auf dem Telefon nach unten wegziehen */
/** Fokus festhalten, Escape schließt, der Hintergrund rollt nicht. Vor dem ersten Bild, damit Escape vom ersten Moment an wirkt. */
export function useDialog(ref: RefObject<HTMLDivElement>, onClose: () => void, tasten: Record<string, () => void> = {}) {
  const jetzt = useRef({ onClose, tasten }); jetzt.current = { onClose, tasten };
  useLayoutEffect(() => { const old = document.activeElement as HTMLElement | null; ref.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') jetzt.current.onClose(); jetzt.current.tasten[e.key]?.(); if (e.key === 'Tab') { const f = [...ref.current!.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select')]; if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === ref.current)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } }; addEventListener('keydown', k); document.body.classList.add('locked'); return () => { removeEventListener('keydown', k); document.body.classList.remove('locked'); old?.focus?.(); }; }, []);
}
export function Sheet({ children, onClose, label }: { children: ComponentChildren; onClose: () => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null), close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const el = ref.current!, bg = el.parentElement!; let y0 = 0, x0 = 0, t0 = 0, on: '' | 'y' | 'no' = 'no', dy = 0;
    const start = (e: TouchEvent) => { const g = e.target as Element; on = e.touches.length > 1 || innerWidth >= 720 || (el.scrollTop > 0 && !g.closest('.grab')) || !!g.closest('input[type=range],.cube,.tank,.zoom') ? 'no' : ''; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = Date.now(); dy = 0; };
    const move = (e: TouchEvent) => { if (on === 'no') return; const ay = e.touches[0].clientY - y0, ax = e.touches[0].clientX - x0; if (!on) { if (Math.abs(ay) < 8 && Math.abs(ax) < 8) return; on = ay > Math.abs(ax) * 1.2 ? 'y' : 'no'; if (on === 'no') return; el.style.animation = 'none'; el.style.transition = 'none'; } if (e.cancelable) e.preventDefault(); dy = Math.max(0, ay); el.style.transform = `translateY(${dy}px)`; bg.style.background = `rgb(11 19 34 / ${.65 * (1 - Math.min(1, dy / el.offsetHeight))})`; };
    const end = () => { if (on !== 'y') return; on = 'no'; el.style.transition = 'transform .22s cubic-bezier(.2,.8,.25,1)'; if (dy > 110 || (dy > 40 && dy / (Date.now() - t0) > .55)) { el.style.transform = 'translateY(100%)'; setTimeout(() => close.current(), reduced() ? 0 : 180); } else { el.style.transform = ''; bg.style.background = ''; } };
    el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', move, { passive: false }); el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
  }, []);
  useDialog(ref as RefObject<HTMLDivElement>, onClose);
  return <div class="sheet-bg" onClick={e => { if (e.target === e.currentTarget) onClose(); }}><div class="sheet" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref}><div class="grab" />{children}</div></div>;
}
export function Seg<T extends string | number>({ opts, v, set, label }: { opts: [T, ComponentChildren][]; v: T; set: (v: T) => void; label: string }) {
  return <div class="seg" role="radiogroup" aria-label={label}>{opts.map(([k, l]) => <button type="button" role="radio" aria-checked={k === v} class={k === v ? 'on' : ''} key={String(k)} onClick={() => { play('tap'); set(k); }}>{l}</button>)}</div>;
}
export const Switch = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => <button type="button" class={`switch ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)}><i /></button>;
export const Head = ({ title, sub, back, children }: { title: string; sub?: string; back?: string; children?: ComponentChildren }) => (
  <header class="head">{back && <a class="round" href={`#${back}`} aria-label="Zurück"><Icon n="left" s={22} /></a>}<div class="head-t"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children}</header>
);
/** Aufsteigende Blasen statt Konfetti */
export function Bubbles({ n = 14, burst }: { n?: number; burst?: boolean }) {
  return <div class={`bubbles ${burst ? 'burst' : ''}`} aria-hidden="true">{Array.from({ length: n }, (_, i) => { const x = (i * 61 + 13) % 100, s = 6 + (i * 37) % 22; return <i key={i} style={{ left: `${x}%`, width: px(s), height: px(s), animationDelay: `${burst ? (i * 47 % 40) / 100 : -(i * 1.700) % 9}s`, animationDuration: burst ? `${1.400 + (i % 5) * .25}s` : `${6 + (i * 13) % 6}s` }} />; })}</div>;
}
export const nav = (to: string) => () => go(to);
/** Beschneidet Zahlenangaben auf Breite des Containers – für scharfe Diagramme */
export function useWidth(def = 340): [(e: HTMLElement | null) => void, number] {
  const [w, set] = useState(def), el = useRef<HTMLElement | null>(null), ro = useRef<ResizeObserver | undefined>(undefined);
  const ref = (e: HTMLElement | null) => { if (e === el.current) return; ro.current?.disconnect(); el.current = e; if (e) { set(e.clientWidth || def); ro.current = new ResizeObserver(() => set(e.clientWidth || def)); ro.current.observe(e); } };
  return [ref, w];
}
