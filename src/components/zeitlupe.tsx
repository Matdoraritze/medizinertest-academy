import { useEffect, useRef } from 'preact/hooks';
import { play } from '../lib/sound';

/** Wie lange die Zeit steht, bevor das Licht durchbricht (Millisekunden) */
export const LUPE = 1050;
/** Letzte richtige Antwort einer fehlerfreien Runde: Alles wird langsam, dann bricht Licht durch. Ein Tipp beendet sie. */
export function Zeitlupe({ von, onEnde }: { von: string; onEnde?: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cv.current!, g = el.getContext('2d')!, W = innerWidth, H = innerHeight, q = Math.min(2, devicePixelRatio || 1); el.width = W * q; el.height = H * q; const r = document.querySelector(von)?.getBoundingClientRect(), X = r ? r.left + r.width / 2 : W / 2, Y = r ? Math.max(80, Math.min(H * .7, r.top + r.height / 2)) : H * .4; box.current!.style.setProperty('--x', `${X}px`); box.current!.style.setProperty('--y', `${Y}px`);
    const gold = ['#ffd96b', '#fff4cf', '#ffc23d', '#ffffff'], teile = Array.from({ length: 78 }, (_, i) => { const a = i * 2.399 + Math.random() * .4, v = 240 + Math.random() * 620; return { x: X + (r ? (Math.random() - .5) * r.width * .8 : 0), y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, r: 1.6 + Math.random() * 4.6, c: gold[i % 4], tr: i % 3 === 0 }; });
    let raf = 0, vor = 0, t = 0, aus = false, licht = false; const t0 = performance.now(), alt = new Map<Animation, number>();
    // Alle laufenden Bewegungen der Seite werden mitgebremst, auch die, die gerade erst beginnen
    const bremse = (k: number) => { for (const a of document.getAnimations?.() ?? []) { const ziel = (a.effect as KeyframeEffect | null)?.target; if (ziel && box.current?.contains(ziel)) continue; if (!alt.has(a)) alt.set(a, a.playbackRate); try { a.playbackRate = alt.get(a)! * k; } catch { /* schon fertig */ } } };
    const frei = () => { alt.forEach((k, a) => { try { a.playbackRate = k; } catch { /* schon fertig */ } }); alt.clear(); };
    const brich = () => { if (licht) return; licht = true; frei(); box.current?.classList.add('licht'); play('licht'); };
    const ende = () => { if (aus) return; aus = true; cancelAnimationFrame(raf); frei(); onEnde?.(); };
    const lauf = (now: number) => {
      if (aus) return; raf = requestAnimationFrame(lauf); const w = now - t0, dt = Math.min(.05, vor ? (now - vor) / 1000 : .016); vor = now; if (w < LUPE) bremse(.14); else brich(); if (w > LUPE + 1500) { ende(); return; }
      const tempo = w < LUPE ? .16 - .1 * Math.min(1, w / LUPE) : 1.5; t += dt * tempo; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); const al = w < LUPE ? Math.min(1, w / 180) : Math.max(0, 1 - (w - LUPE) / 1100);
      for (const p of teile) { const x = p.x + p.vx * t, y = p.y + p.vy * t + 330 * t * t, s = w < LUPE ? 0 : Math.min(26, 9); g.globalAlpha = al; g.fillStyle = p.c; if (p.tr) { g.beginPath(); g.arc(x, y, p.r * 1.25, 0, 7); g.fill(); } else { const a = Math.atan2(p.vy + 660 * t, p.vx); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, p.r + s, p.r * .62, 0, 0, 7); g.fill(); g.restore(); } }
    };
    play('lupe'); raf = requestAnimationFrame(lauf); const tipp = () => { if (performance.now() - t0 > 250) ende(); }; addEventListener('pointerdown', tipp); addEventListener('keydown', tipp);
    return () => { aus = true; cancelAnimationFrame(raf); frei(); removeEventListener('pointerdown', tipp); removeEventListener('keydown', tipp); };
  }, []);
  return <div class="zlupe" ref={box} aria-hidden="true"><i class="zl-d" /><i class="zl-s" /><i class="zl-l" /><canvas ref={cv} /></div>;
}
