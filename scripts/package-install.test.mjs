// Installs the packed package the way an app does, with install scripts on. The published files
// leave out `scripts/`, so a consumer-side install hook that calls one breaks every install.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

const shell = process.platform === 'win32';
let app;
let tarball;

before(() => {
  app = mkdtempSync(join(tmpdir(), 'kpzi-install-'));
  // The build has already run, and `prepare` is for contributors.
  const packed = execFileSync(
    'npm',
    ['pack', '--json', '--ignore-scripts', '--pack-destination', app],
    { encoding: 'utf8', shell },
  );
  tarball = join(app, JSON.parse(packed)[0].filename);
  writeFileSync(join(app, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
});

after(() => rmSync(app, { recursive: true, force: true }));

test('an app can install the package with install scripts on', () => {
  // The package has no dependencies, and the React peer is not needed here: no network.
  execFileSync(
    'npm',
    [
      'install',
      tarball,
      '--ignore-scripts=false',
      '--legacy-peer-deps',
      '--offline',
      '--no-audit',
      '--no-fund',
    ],
    { cwd: app, stdio: 'pipe', shell },
  );
  execFileSync(
    process.execPath,
    ['--input-type=module', '-e', "await import('@kpzi/design-system/button')"],
    { cwd: app, stdio: 'pipe' },
  );
});

// Also checked directly, because npm can be configured to skip dependencies' install scripts.
test('the package runs nothing on install', () => {
  const manifest = JSON.parse(
    readFileSync(join(app, 'node_modules/@kpzi/design-system/package.json'), 'utf8'),
  );
  for (const hook of ['preinstall', 'install', 'postinstall']) {
    assert.equal(manifest.scripts?.[hook], undefined, `"${hook}" would run in every app`);
  }
});
