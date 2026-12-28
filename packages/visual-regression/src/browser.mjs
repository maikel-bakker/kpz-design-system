import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright';

const run = promisify(execFile);
const require = createRequire(import.meta.url);
const { version } = require('playwright/package.json');
// playwright-core is a dependency of playwright, so it is looked up from there.
const core = dirname(
  createRequire(require.resolve('playwright/package.json')).resolve('playwright-core/package.json'),
);

const DEFAULT_IMAGE = `mcr.microsoft.com/playwright:v${version}-noble`;
const START_TIMEOUT = 120_000;

/**
 * Starts Chromium in the official Playwright container and connects to it. Only the browser runs in
 * the container: Storybook stays on this machine and is reached through `exposeNetwork`, so any
 * Storybook URL works. The image has the browsers but not Playwright itself, so the installed
 * playwright-core (plain JavaScript) is mounted read-only. That keeps both sides on the same version
 * and starts without downloading anything from npm.
 */
export async function openBrowser({ platform, image = DEFAULT_IMAGE } = {}) {
  const args = ['run', '--detach', '--init', '--ipc=host', '--publish', '127.0.0.1::3000'];
  if (platform) args.push('--platform', platform);
  args.push('--volume', `${core}:/playwright-core:ro`, image);
  args.push('node', '/playwright-core/cli.js', 'run-server', '--port', '3000', '--host', '0.0.0.0');

  let id;
  try {
    id = (await run('docker', args)).stdout.trim();
  } catch (error) {
    throw new Error(`could not start Docker: ${error.stderr?.trim() || error.message}`, {
      cause: error,
    });
  }
  // Ctrl+C ends this process without running any `finally`, which would leave the container behind.
  const interrupted = () => stop().then(() => process.exit(130));
  const stop = async () => {
    process.off('SIGINT', interrupted);
    process.off('SIGTERM', interrupted);
    await run('docker', ['rm', '--force', id]).catch(() => {});
  };
  process.on('SIGINT', interrupted);
  process.on('SIGTERM', interrupted);

  try {
    const { stdout } = await run('docker', ['port', id, '3000/tcp']);
    const endpoint = `ws://${stdout.trim().split('\n')[0]}/`;
    const deadline = Date.now() + START_TIMEOUT;
    for (;;) {
      try {
        const browser = await chromium.connect(endpoint, {
          exposeNetwork: '<loopback>',
          timeout: 5_000,
        });
        const close = async () => {
          await browser.close().catch(() => {});
          await stop();
        };
        return { browser, image, close };
      } catch (error) {
        const state = await run('docker', ['inspect', '--format', '{{.State.Running}}', id]);
        if (state.stdout.trim() !== 'true' || Date.now() > deadline) throw error;
        await new Promise((done) => setTimeout(done, 500));
      }
    }
  } catch (error) {
    const logs = await run('docker', ['logs', id]).catch(() => ({ stderr: '' }));
    await stop();
    throw new Error(`the browser container did not start: ${error.message}\n${logs.stderr}`, {
      cause: error,
    });
  }
}
