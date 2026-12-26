// Erzeugt App-Icons aus icon.svg: node scripts/icons.mjs (benötigt Playwright)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = readFileSync('public/icon.svg', 'utf8'), b = await chromium.launch(), p = await b.newPage();
for (const [n, s, m] of [['icon-180', 180, 0], ['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-maskable-512', 512, 1]]) {
  await p.setViewportSize({ width: s, height: s });
  const art = m ? svg.replace(/rx="112"/, 'rx="0"').replace('data-art=""', 'transform="translate(41 74) scale(.84)"') : n === 'icon-180' ? svg.replace(/rx="112"/, 'rx="0"') : svg;
  await p.setContent(`<style>*{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${art}`);
  await p.screenshot({ path: `public/${n}.png`, omitBackground: true });
}
await b.close();
