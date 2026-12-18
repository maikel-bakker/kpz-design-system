// Second half of `npm run build`, after Vite (JavaScript) and tsc (declarations):
// 1. Bundle the public stylesheets, resolving their @imports, into dist/css.
// 2. Copy hand-written declaration files (src/**/*.d.ts, such as the JSX typings), which tsc does
//    not emit, into dist/types next to the generated ones.
import { build } from 'esbuild';
import { cpSync, globSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const stylesheets = ['tokens', 'global', 'components'];

await build({
  entryPoints: stylesheets.map((name) => `src/styles/${name}.css`),
  bundle: true,
  outdir: 'dist/css',
  logLevel: 'warning',
});

for (const file of globSync('src/**/*.d.ts')) {
  if (file.endsWith('vite-env.d.ts')) continue;
  const target = join('dist/types', relative('src', file));
  cpSync(file, target);
  console.log(`copied ${file} -> ${target}`);
}
console.log(`built ${stylesheets.map((s) => `dist/css/${s}.css`).join(', ')}`);
