// The browser support policy as build targets. `package.json` "browserslist" holds the policy
// (Baseline widely available, README "Browser support"); this turns it into the esbuild-style
// targets that Vite, Rolldown and esbuild take (`chrome125`, `safari17.5`, ...), one per engine at
// its oldest supported version. The library build (`vite.lib.config.ts`), the stylesheet bundle
// (`scripts/build-assets.mjs`) and the Storybook build (`.storybook/main.ts`) all use it, so a
// change to the policy moves every build with it.
//
// `baseline widely available` is relative to today and to the data in `baseline-browser-mapping`,
// so the versions move forward as features become widely available and as that package updates.
import browserslist from 'browserslist';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** browserslist names mapped to the engine names esbuild understands. */
const engines = {
  chrome: 'chrome',
  and_chr: 'chrome',
  edge: 'edge',
  firefox: 'firefox',
  and_ff: 'firefox',
  safari: 'safari',
  ios_saf: 'ios',
  opera: 'opera',
};

/** Compares dotted version numbers (`17.5` < `18`). */
function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

/**
 * The oldest version of each engine in the browserslist query, as esbuild-style targets.
 * @returns {string[]}
 */
export function browserTargets() {
  /** @type {Map<string, string>} */
  const oldest = new Map();
  for (const entry of browserslist(undefined, { path: root })) {
    const [name, range] = entry.split(' ');
    const engine = engines[name];
    if (!engine) {
      // Fail rather than drop a browser silently: a new browser in the policy needs a decision
      // about how to target it (esbuild knows only the engines above).
      throw new Error(
        `browser-targets: no esbuild target for "${entry}" from package.json "browserslist"; add it to scripts/browser-targets.mjs`,
      );
    }
    // iOS Safari versions can be ranges ("17.5-17.7"); the start is the oldest.
    const version = range.split('-')[0];
    const current = oldest.get(engine);
    if (!current || compareVersions(version, current) < 0) oldest.set(engine, version);
  }
  return [...oldest].map(([engine, version]) => `${engine}${version}`).sort();
}
