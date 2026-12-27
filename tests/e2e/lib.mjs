// Gemeinsame Helfer: App starten, Aufgaben anhand ihrer Kennung richtig oder falsch beantworten
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { serve } from './server.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
export async function boot() {
  const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
  await v.ssrLoadModule('/src/content/index.ts');
  const { getTask } = await v.ssrLoadModule('/src/core/tasks.ts'), live = process.env.MTA_URL, srv = live ? { url: live, close: async () => { } } : await serve(), browser = await chromium.launch(live && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  return { getTask, load: f => v.ssrLoadModule(f), srv, browser, end: async () => { await browser.close(); await srv.close(); await v.close(); } };
}
const { defaultBrowserType: _, ...iphone } = devices['iPhone 13'];
export const IPHONE = { ...iphone, deviceScaleFactor: 1 }, DESKTOP = { viewport: { width: 1360, height: 860 } };
export async function open(E, opts, { sw = 'block', fresh = false, errs = [], flach = !!process.env.FLACH, jetzt = '', hour = +(process.env.HOUR ?? 14) } = {}) {
  const c = await E.browser.newContext({ ...opts, locale: 'de-DE', serviceWorkers: sw, acceptDownloads: true }), p = await c.newPage();
  // Tageszeit festhalten, sonst schaltet der Abendmodus die Prüfung je nach Uhrzeit um
  await p.addInitScript(h => { Date.prototype.getHours = () => h; }, hour);
  // Echte Uhr auf einen bestimmten Augenblick stellen, sie läuft von dort weiter
  if (jetzt) await p.clock.setSystemTime(new Date(jetzt));
  // Gerät ohne 3D: Alles muss auch gezeichnet funktionieren
  if (flach) await p.addInitScript(() => { const alt = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (art, ...r) { return /webgl/.test(art) ? null : alt.call(this, art, ...r); }; });
  p.setDefaultTimeout(process.env.MTA_URL ? 15000 : 12000);
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver Message|Multiple readback operations/.test(m.text())) errs.push(`${p.url().split('#')[1]}: ${m.text()}`); }); p.on('pageerror', e => errs.push(`${p.url().split('#')[1]}: ${e.message}`));
  p.on('request', r => { if (!r.url().startsWith(E.srv.url) && !/^(data|blob):/.test(r.url())) errs.push(`Fremde Anfrage: ${r.url()}`); });
  await p.goto(E.srv.url); if (!fresh) await onboard(p); p.errs = errs; return p;
}
export async function onboard(p, name = 'Mia') { await p.getByPlaceholder('Wie heißt du?').fill(name); for (let i = 0; i < 4; i++) await p.locator('.onb .btn').click(); await p.waitForSelector('.home'); }
export const nav = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(120); };
/** Beantwortet die sichtbare Aufgabe */
export async function answer(E, p, right = true) {
  const id = await p.locator('.play-main [data-task]').first().getAttribute('data-task'), t = E.getTask(id), i = right ? t.answer : t.options.findIndex(o => !o.ok);
  if (await p.locator('.task.two').count()) { const s = p.locator('.paneseg button', { hasText: 'Frage' }); if (await s.isVisible()) await s.click(); }
  await p.locator('.play-main .opt').nth(i).click(); return t;
}
/** Klickt sich durch Phase A */
export async function learn(p, shot) {
  await p.waitForSelector('.play.learn .dock .btn');
  for (let k = 0; k < 60; k++) {
    if (!await p.locator('.play.learn').count()) break;
    if (shot) await shot(k);
    const opt = p.locator('.lc .opt'); const btn = p.locator('.dock .btn');
    for (const more = p.locator('.lc>.b-soft'); await more.count();) await more.click();
    if (await btn.isDisabled()) { const n = await opt.count(); if (n) { for (let i = 0; i < n && await btn.isDisabled(); i++) if (await opt.nth(i).isEnabled()) await opt.nth(i).click(); } }
    await btn.click(); await p.waitForTimeout(60);
  }
}
/** Antwort abgeben: mit Selbsteinschätzung (1 geraten, 2 unsicher, 3 sicher) oder über „Prüfen“ */
export async function check(p, conf = 3) { const b = p.locator(`.dock .s${conf}`); await p.locator('.dock .btn').first().waitFor(); if (await b.count()) await b.click(); else await p.locator('.dock .btn').click(); }
/** Übungsrunde: wrong = Anzahl absichtlich falscher Antworten zu Beginn */
export async function practice(E, p, wrong = 0, shot) {
  for (let k = 0; k < 60; k++) {
    await p.waitForSelector('.play-main [data-task], .result');
    if (await p.locator('.result').count()) return k;
    const ok = k >= wrong; await answer(E, p, ok); if (shot && k === 0) await shot('wahl'); await check(p); await p.waitForSelector('.fb'); if (shot) await shot(`fb${k}`); await p.locator('.fb .btn').last().click(); await p.waitForTimeout(30);
  }
}
/** Test mit Aufgabenleiste */
export async function test(E, p, wrong = 0, shot) {
  await p.waitForSelector('.strip'); const n = await p.locator('.strip button').count();
  for (let k = 0; k < n; k++) { await p.locator('.strip button').nth(k).click(); await answer(E, p, k >= wrong); if (shot && k < 2) await shot(`t${k}`); }
  return n;
}
export async function party(p, shot) { for (let i = 0; i < 12 && await p.locator('.party').count(); i++) { await p.waitForTimeout(shot ? 1300 : 60); if (shot) await shot(i); await p.locator('.party .btn').click(); await p.waitForTimeout(80); } }
