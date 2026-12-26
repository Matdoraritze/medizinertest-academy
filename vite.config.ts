import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const version = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version as string;
/** Schreibt sw.js mit der vollständigen Dateiliste dieses Builds. */
function offline(): Plugin {
  return {
    name: 'offline', apply: 'build', enforce: 'post',
    generateBundle(_o, bundle) {
      const h = createHash('sha256'), files: string[] = ['./index.html'];
      for (const [name, f] of Object.entries(bundle).sort(([a], [b]) => (a < b ? -1 : 1))) { h.update(name); h.update(f.type === 'chunk' ? f.code : f.source); if (name !== 'index.html' && !name.endsWith('.map')) files.push(`./${name}`); }
      for (const p of readdirSync('public')) { h.update(readFileSync(`public/${p}`)); files.push(`./${p}`); }
      const src = readFileSync('scripts/sw.js', 'utf8'); h.update(src);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src.replace('__HASH__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(files)) });
    },
  };
}
/** Ausgabe für claude.ai: Der Rahmen bringt eigene Sicherheitsregeln mit, Manifest und Symbole entfallen. */
function claudePage(): Plugin {
  return { name: 'claude-page', transformIndexHtml: { order: 'post', handler: h => h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g, '').replace(/<meta (property="og:|name="apple-)[^>]*>\n/g, '').replace(/ crossorigin/g, '').replace('</title>', '</title>\n<meta name="claude:search" content="Lern-App zur Vorbereitung auf den Medizinertest TMSnat, früher TMS. Lernpfade mit Lektionen, Übungen und Abschlusstests, freies Training, Prüfungssimulationen mit Uhr, Fehleranalyse und Lernplan. Spielerisch wie Duolingo, mit einem Axolotl, XP, Stufen und Trophäen.">') } };
}
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __VERSION__: JSON.stringify(version) },
  plugins: [mode === 'claude' ? claudePage() : offline()],
  build: { outDir: mode === 'claude' ? 'dist-claude' : 'dist', copyPublicDir: mode !== 'claude', target: ['es2022', 'safari16'], cssTarget: ['safari16', 'chrome111', 'firefox114'], assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/*.test.ts'], testTimeout: 120_000 },
}));
