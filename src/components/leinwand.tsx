import type { RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { beiKippen } from '../lib/kippen';
import { auftritt, type Auftritt, type Bild, type male } from '../lib/wesen';
/** Fläche für die gemeinsame 3D-Bühne. bild rechnet ein Bild, danach malt flach darüber. */
export function Leinwand({ bild, danach, still, cls, api, scharf, frisch, maler }: { maler?: typeof male; bild: (t: number, dt: number, cv: HTMLCanvasElement) => Bild | null; danach?: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void; still?: () => boolean; cls?: string; api?: RefObject<Auftritt | null>; scharf?: number; /** ändert sich der Wert, wird auch ein Standbild neu gemalt */ frisch?: unknown }) {
  const cv = useRef<HTMLCanvasElement>(null), f = useRef({ bild, danach, still }), a = useRef<Auftritt | null>(null); f.current = { bild, danach, still };
  useEffect(() => { const el = cv.current!; a.current = auftritt(el, (t, dt) => f.current.bild(t, dt, el), { still: () => f.current.still?.() ?? false, danach: (g, w, h, t) => f.current.danach?.(g, w, h, t), scharf, maler }); if (api) api.current = a.current; const kipp = f.current.still?.() ? undefined : beiKippen(() => { /* die Figuren lesen die Neigung in jedem Bild selbst */ }); return () => { kipp?.(); a.current?.ende(); a.current = null; if (api) api.current = null; }; }, []);
  const neu = useRef(true); useEffect(() => { if (neu.current) { neu.current = false; return; } a.current?.jetzt(); a.current?.wach(300); }, [frisch]);
  return <canvas ref={cv} class={cls} aria-hidden="true" />;
}
