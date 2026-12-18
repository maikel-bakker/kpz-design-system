import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Storybook interaction tests: every story becomes a test (render, play function, a11y checks that
// fail on a violation), run in a real headless Chromium through Vitest browser mode, once with
// the OS in light mode and once in dark.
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
      // the same headless Chromium as the Storybook tests, so custom elements, shadow DOM,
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
            instances: [{ browser: 'chromium' }],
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
            // Every story runs twice: with the OS set to light and to dark. Stories use the
            // `system` theme, so the tokens follow the browser and the a11y checks (which fail
            // the test on a violation) see both themes. Stories wrapped in inTheme() force their
            // own theme and run the same in both.
            instances: [
              {
                browser: 'chromium',
                name: 'light',
                provider: playwright({ contextOptions: { colorScheme: 'light' } }),
              },
              {
                browser: 'chromium',
                name: 'dark',
                provider: playwright({ contextOptions: { colorScheme: 'dark' } }),
              },
            ],
          },
        },
      },
    ],
  },
});
