// Checks the production Storybook build (`npm run build-storybook`, output storybook-static/): every
// `kpzi-*` element that a component story renders must be registered and upgraded (have a shadow
// root), in the light and in the dark theme.
//
// Why this exists: the dev server and `npm run test-storybook` do not tree-shake, so they cannot
// catch a production build that drops a component's registration. That happened when the
// `sideEffects` list in package.json, which also applies to this package's own src/ files, did not
// include src/components/*/index.ts: Rolldown removed the stories' side-effect-only `import './index'`
// and `defineElement` never ran, so the deployed Storybook showed unstyled text.
//
// Usage: npm run build-storybook && npm run check-storybook
/* global document, customElements -- used only in callbacks that Playwright runs in the page */
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve('storybook-static');
const THEMES = ['light', 'dark'];
const RENDER_TIMEOUT = 15_000;

const fail = (message) => {
  console.error(`check-storybook: ${message}`);
  process.exit(1);
};

if (!existsSync(join(ROOT, 'index.json'))) {
  fail('storybook-static/index.json not found. Run `npm run build-storybook` first.');
}

const { entries } = JSON.parse(readFileSync(join(ROOT, 'index.json'), 'utf8'));

// Every in-Storybook link (`?path=/docs/<id>` or `?path=/story/<id>`) in the docs and stories must
// name an entry that exists. Component docs pages are named after their MDX file
// (`components-checkbox--checkbox`), not `--docs`, so a guessed id is an easy mistake.
const LINK = /\?path=\/(?:docs|story)\/([a-z0-9-]+--[a-z0-9-]+)/g;
const linkSources = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return linkSources(path);
    return /\.(mdx|tsx?|md)$/.test(entry.name) ? [path] : [];
  });
const brokenLinks = [...linkSources('src'), ...linkSources('.storybook'), 'README.md']
  .filter((file) => existsSync(file))
  .flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(LINK)]
      .filter(([, id]) => !(id in entries))
      .map(([, id]) => `${file}: ?path=…/${id} is not a Storybook entry`),
  );
if (brokenLinks.length) {
  fail(`${brokenLinks.length} broken Storybook link(s):\n  ${brokenLinks.join('\n  ')}`);
}
const stories = Object.values(entries).filter(
  (entry) => entry.type === 'story' && entry.importPath.startsWith('./src/components/'),
);
if (stories.length === 0) fail('no component stories found in storybook-static/index.json.');

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

// A plain static server, like GitHub Pages: no dev middleware, no transforms.
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  let file = join(ROOT, path);
  if (!file.startsWith(ROOT)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const failures = [];
let checkedElements = 0;

try {
  for (const colorScheme of THEMES) {
    const page = await browser.newPage({ colorScheme });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    for (const story of stories) {
      pageErrors.length = 0;
      const label = `${story.id} (${colorScheme})`;
      await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story`);
      try {
        await page.waitForFunction(
          () => (document.querySelector('#storybook-root')?.childElementCount ?? 0) > 0,
          undefined,
          { timeout: RENDER_TIMEOUT },
        );
      } catch {
        failures.push(`${label}: the story did not render.`);
        continue;
      }
      const result = await page.evaluate(() => {
        const elements = [...document.querySelectorAll('#storybook-root *')].filter((element) =>
          element.localName.startsWith('kpzi-'),
        );
        return {
          count: elements.length,
          broken: [
            ...new Set(
              elements
                .filter((element) => !customElements.get(element.localName) || !element.shadowRoot)
                .map((element) => element.localName),
            ),
          ],
        };
      });
      checkedElements += result.count;
      for (const tag of result.broken) {
        failures.push(`${label}: <${tag}> is not registered or not upgraded.`);
      }
      for (const message of pageErrors) failures.push(`${label}: page error: ${message}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length > 0) {
  fail(`${failures.length} problem(s) in the built Storybook:\n  ${failures.join('\n  ')}`);
}
if (checkedElements === 0) {
  fail(
    'no kpzi-* elements were rendered by any component story; the check found nothing to check.',
  );
}
console.log(
  `check-storybook: ${stories.length} component stories, ${checkedElements} kpzi-* elements upgraded across ${THEMES.join(' and ')}.`,
);
