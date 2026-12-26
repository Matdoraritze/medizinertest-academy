import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import preact from '@preact/preset-vite';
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
export default defineConfig({
  base: './',
  define: { __VERSION__: JSON.stringify(version) },
  plugins: [preact(), offline()],
  build: { target: ['es2022', 'safari16'], assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/*.test.ts'], testTimeout: 120_000 },
});
