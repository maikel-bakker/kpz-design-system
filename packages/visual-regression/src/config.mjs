import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * @typedef {object} Variant One way to render every story, for example the dark theme.
 * @property {string} name Used as the file name, so keep it short and stable.
 * @property {'light' | 'dark'} [colorScheme] The operating system preference to emulate.
 * @property {Record<string, string>} [globals] Storybook globals (toolbar values) to set.
 */

const DEFAULTS = {
  /** A running Storybook (http://…) or the folder of a built one. */
  storybook: 'storybook-static',
  /** Accepted images, meant to be committed. */
  baselineDir: 'visual-baselines',
  /** Current images, diffs and results.json of the last run, not meant to be committed. */
  resultsDir: 'visual-results',
  /** Which entries of Storybook's index.json to capture. */
  stories: () => true,
  /** @type {Variant[]} */
  variants: [{ name: 'default' }],
  viewport: { width: 1024, height: 640 },
  /** What `new Date()` returns in the stories, in UTC. */
  date: '2025-01-15T12:00:00Z',
  /** Stories captured at the same time. */
  workers: 4,
  /** Time allowed for one story to render, in milliseconds. */
  timeout: 30_000,
  /** Colour difference, 0 to 1, above which a pixel counts as changed. */
  threshold: 0.01,
  /** Changed pixels allowed before a story fails. */
  maxDiffPixels: 0,
  /**
   * Other limits for some stories: receives an entry of index.json, and returns the `threshold`
   * or `maxDiffPixels` (or both) that differ for it.
   */
  limits: () => ({}),
  /** Container image. Defaults to the official one for the installed Playwright version. */
  image: undefined,
  /** Container platform, for example linux/amd64. Defaults to the machine's own. */
  platform: undefined,
};

/** Loads the config file and resolves its paths against the folder it is in. */
export async function loadConfig(file = 'visual.config.mjs', overrides = {}) {
  const path = resolve(file);
  if (!existsSync(path)) throw new Error(`config file not found: ${path}`);
  const { default: user } = await import(pathToFileURL(path).href);
  const given = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined),
  );
  const config = { ...DEFAULTS, ...user, ...given };
  const root = dirname(path);
  config.baselineDir = resolve(root, config.baselineDir);
  config.resultsDir = resolve(root, config.resultsDir);
  if (!/^https?:/.test(config.storybook)) config.storybook = resolve(root, config.storybook);
  return config;
}
