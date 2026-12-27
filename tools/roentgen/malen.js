import { foto, wasserlicht } from '/src/lib/wesen.ts';
import { LAGEN } from './koerper.js';
export const HALB = 4.18, BREIT = 2.08;
window.lagen = Object.keys(LAGEN);
window.male = (id, h, q) => { const w = Math.round(h * BREIT / HALB), l = wasserlicht(1, 0); const cv = foto({ k: { yaw: 0, pitch: 0, dist: 60, ziel: [0, 0, 0], halb: HALB }, l: { ...l, dir: [-.42, .62, .66], netz: 0, rand: [.5, .75, .9] }, s: LAGEN[id](), t: 1 }, w * 2, h * 2); const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h); return o.toDataURL('image/webp', q); };
window.bereit = true;
