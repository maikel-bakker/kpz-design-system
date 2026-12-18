import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Storybook interaction tests: every story becomes a test (render, play function, a11y checks),
// run in a real headless Chromium through Vitest browser mode.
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
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
