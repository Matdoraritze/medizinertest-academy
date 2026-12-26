import type { Entry } from '../content/lexikon';
/** Bote zwischen einem angetippten Fachwort und der Blase, die es erklärt */
export interface Zeig { e: Entry; el: HTMLElement }
let hoer: ((z: Zeig | null) => void) | null = null;
export const zeigFach = (z: Zeig | null) => hoer?.(z);
export const beiFach = (f: (z: Zeig | null) => void) => { hoer = f; return () => { if (hoer === f) hoer = null; }; };
