import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

type TestBrowser = 'chromium' | 'firefox' | 'webkit';
const allBrowsers: TestBrowser[] = ['chromium', 'firefox', 'webkit'];

/**
 * The browsers to test in: Chromium, Firefox and WebKit (Safari's engine), the engines behind the
 * browser support policy (Baseline widely available, README "Browser support"). All three run by
 * default and on every pull request. `KPZI_TEST_BROWSERS=firefox` (comma-separated) runs a subset;
 * CI uses it to run one job per browser in parallel.
 */
const browsers: TestBrowser[] = (() => {
  const requested = process.env.KPZI_TEST_BROWSERS?.split(',')
    .map((name) => name.trim())
    .filter(Boolean);
  if (!requested?.length) return allBrowsers;
  const unknown = requested.filter((name) => !allBrowsers.includes(name as TestBrowser));
  if (unknown.length) {
    throw new Error(
      `KPZI_TEST_BROWSERS: unknown browser ${unknown.join(', ')}; use ${allBrowsers.join(', ')}`,
    );
  }
  return requested as TestBrowser[];
})();

// Storybook interaction tests: every story becomes a test (render, play function, a11y checks that
// fail on a violation), run in real headless Chromium, Firefox and WebKit through Vitest browser
// mode, each once with the OS in light mode and once in dark.
// More on the addon: https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
export default defineConfig({
  // Pre-bundle React up front. Without this, the first run discovers React while tests are
  // already loading and can end up with two copies ("Cannot read properties of null (reading
  // 'useState')").
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
    ],
  },
  test: {
    projects: [
      // Unit tests: `src/**/*.test.ts(x)` next to the code they test (core, utils). They run in
      // the same headless browsers as the Storybook tests, so custom elements, shadow DOM,
      // constructable stylesheets and ElementInternals behave as in a real browser.
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          browser: {
            enabled: true,
            provider: playwright({}),
            headless: true,
            instances: browsers.map((browser) => ({ browser, name: `unit (${browser})` })),
          },
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
            storybookScript: 'npm run storybook -- --no-open',
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            provider: playwright({}),
            headless: true,
            // Every story runs twice per browser: with the OS set to light and to dark. Stories
            // use the `system` theme, so the tokens follow the browser and the a11y checks (which
            // fail the test on a violation) see both themes. Stories wrapped in inTheme() force
            // their own theme and run the same in both.
            instances: browsers.flatMap((browser) =>
              (['light', 'dark'] as const).map((colorScheme) => ({
                browser,
                name: `storybook (${browser}, ${colorScheme})`,
                provider: playwright({ contextOptions: { colorScheme } }),
              })),
            ),
          },
        },
      },
    ],
  },
});
