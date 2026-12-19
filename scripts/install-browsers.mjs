// `npm install` hook (postinstall): download the Playwright browsers the tests run in, Chromium,
// Firefox and WebKit (vitest.config.ts, README "Browser support").
//
// In CI (`CI` is set) only Chromium, which `npm run check-storybook` needs in the build job; each
// test job installs its own browser with its system libraries (`.github/workflows/ci.yml`), so the
// other jobs don't download all three. A failed download doesn't fail the install.
import { spawnSync } from 'node:child_process';

const browsers = process.env.CI ? ['chromium'] : ['chromium', 'firefox', 'webkit'];
const { status } = spawnSync('npx', ['playwright', 'install', ...browsers], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (status !== 0) {
  console.warn(
    `Could not download Playwright ${browsers.join(', ')}. Run npx playwright install ${browsers.join(' ')} before npm run test-unit or npm run test-storybook.`,
  );
}
