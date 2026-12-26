import { boot, IPHONE, learn, nav, open } from './lib.mjs';
const E = await boot(), { lessonsOf } = await E.load('/src/content/index.ts'), l = lessonsOf('muster')[0];
const p = await open(E, IPHONE);
for (let k = 0; k < 3; k++) { await nav(p, `#/lesson/muster/${l.id}/learn`); if (k !== 1) { await learn(p); await p.waitForSelector('.play:not(.learn)'); }
await nav(p, `#/lesson/muster/${l.id}/test`); await p.locator('.intro .btn').click(); await p.waitForSelector('.play.test'); for (const w of [0, 300]) { await p.waitForTimeout(w);
console.log(k, w, await p.evaluate(() => { const o = []; for (let q = document.querySelector('.pat-in'); q; q = q.parentElement) { const r = q.getBoundingClientRect(); o.push(`${q.tagName}.${q.className} ${Math.round(r.left)}+${Math.round(r.width)} st="${q.getAttribute('style') ?? ''}"`); } return o.join('\n   '); })); } }
await p.screenshot({ path: '/tmp/claude-0/s/780141283425/scratchpad/shots/m.png' }); await E.end();
