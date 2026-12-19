// Second half of `npm run build`, after Vite (JavaScript) and tsc (declarations):
// 1. Bundle the public stylesheets, resolving their @imports, into dist/css, and copy the font
//    files they use (with their licence) into dist/fonts.
//    Fail if a Storybook-only class (.sb-*) reaches the package.
// 2. Copy the token source (src/tokens/tokens.json, DTCG format) to dist/tokens.json, for tools that
//    read design tokens (Figma, Tokens Studio, Style Dictionary).
// 3. Copy the icon SVGs (src/icons/svg, with their licence) to dist/icons, next to the icon modules,
//    for plain-HTML users (`@kpzi/design-system/icons/<name>.svg`).
// 4. Copy hand-written declaration files (src/**/*.d.ts, such as the JSX typings), which tsc does
//    not emit, into dist/types next to the generated ones.
import { build } from 'esbuild';
import { cpSync, globSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { browserTargets } from './browser-targets.mjs';

const stylesheets = ['tokens', 'fonts', 'components'];

await build({
  entryPoints: stylesheets.map((name) => `src/styles/${name}.css`),
  bundle: true,
  outdir: 'dist/css',
  // The browser support policy (package.json "browserslist"). Every target supports
  // `light-dark()` and nesting, so they are kept as written.
  target: browserTargets(),
  // fonts.css points at ../fonts/<family>/<file>.woff2. Kept as-is and src/fonts is copied to
  // dist/fonts below, so the same relative url()s work from dist/css.
  external: ['*.woff2'],
  logLevel: 'warning',
});
cpSync('src/fonts', 'dist/fonts', { recursive: true });

for (const name of stylesheets) {
  const file = `dist/css/${name}.css`;
  if (/\.sb-[a-z]/.test(readFileSync(file, 'utf8'))) {
    console.error(`${file} contains a Storybook-only .sb-* class; keep those in .storybook/.`);
    process.exit(1);
  }
}

cpSync('src/tokens/tokens.json', 'dist/tokens.json');
console.log('copied src/tokens/tokens.json -> dist/tokens.json');

cpSync('src/icons/svg', 'dist/icons', { recursive: true });
console.log('copied src/icons/svg -> dist/icons');

for (const file of globSync('src/**/*.d.ts')) {
  if (file.endsWith('vite-env.d.ts')) continue;
  const target = join('dist/types', relative('src', file));
  cpSync(file, target);
  console.log(`copied ${file} -> ${target}`);
}
console.log(`built ${stylesheets.map((s) => `dist/css/${s}.css`).join(', ')}`);
