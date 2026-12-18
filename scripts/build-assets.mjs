// Second half of `npm run build`, after Vite (JavaScript) and tsc (declarations):
// 1. Bundle the public stylesheets, resolving their @imports, into dist/css, and copy the font
//    files they use (with their licence) into dist/fonts.
//    Fail if a Storybook-only class (.sb-*) reaches the package.
// 2. Copy the token source (src/tokens/tokens.json, DTCG format) to dist/tokens.json, for tools that
//    read design tokens (Figma, Tokens Studio, Style Dictionary).
// 3. Copy hand-written declaration files (src/**/*.d.ts, such as the JSX typings), which tsc does
//    not emit, into dist/types next to the generated ones.
import { build } from 'esbuild';
import { cpSync, globSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const stylesheets = ['tokens', 'fonts', 'global', 'components'];

await build({
  entryPoints: stylesheets.map((name) => `src/styles/${name}.css`),
  bundle: true,
  outdir: 'dist/css',
  // Font files referenced by fonts.css are copied once to dist/fonts/<family>/ under their own
  // names, and the url()s rewritten to match.
  loader: { '.woff2': 'file' },
  assetNames: '../fonts/noto-sans/[name]',
  logLevel: 'warning',
});
cpSync('src/fonts/noto-sans/OFL.txt', 'dist/fonts/noto-sans/OFL.txt');

for (const name of stylesheets) {
  const file = `dist/css/${name}.css`;
  if (/\.sb-[a-z]/.test(readFileSync(file, 'utf8'))) {
    console.error(`${file} contains a Storybook-only .sb-* class; keep those in .storybook/.`);
    process.exit(1);
  }
}

cpSync('src/tokens/tokens.json', 'dist/tokens.json');
console.log('copied src/tokens/tokens.json -> dist/tokens.json');

for (const file of globSync('src/**/*.d.ts')) {
  if (file.endsWith('vite-env.d.ts')) continue;
  const target = join('dist/types', relative('src', file));
  cpSync(file, target);
  console.log(`copied ${file} -> ${target}`);
}
console.log(`built ${stylesheets.map((s) => `dist/css/${s}.css`).join(', ')}`);
