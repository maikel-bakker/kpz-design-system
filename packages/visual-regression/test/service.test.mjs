import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { createService } from '../src/addon/service.mjs';

let root;
let config;
let states;
let overviews;
let progress;

const put = async (file, content) => {
  await mkdir(dirname(join(root, file)), { recursive: true });
  await writeFile(join(root, file), content);
};
const exists = (file) =>
  access(join(root, file)).then(
    () => true,
    () => false,
  );
const result = (id, variant, status) => ({ id, variant, status, ranAt: '2026-01-01T00:00:00Z' });
const putReport = (...results) => put('results/results.json', JSON.stringify({ results }));
const service = (run) =>
  createService({
    config,
    run,
    onState: (state) => states.push(state),
    onOverview: (overview) => overviews.push(overview),
    onProgress: (step) => progress.push(step),
  });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'visual-'));
  states = [];
  overviews = [];
  progress = [];
  config = {
    storybook: join(root, 'storybook'),
    baselineDir: join(root, 'baselines'),
    resultsDir: join(root, 'results'),
    variants: [{ name: 'light' }, { name: 'dark' }],
    stories: ({ id }) => id !== 'skipped--story',
  };
  const story = (id) => [id, { id, type: 'story' }];
  const entries = Object.fromEntries([story('a--one'), story('a--two'), story('skipped--story')]);
  await put('storybook/index.json', JSON.stringify({ entries }));
});

afterEach(() => rm(root, { recursive: true, force: true }));

test('a story that has not run is covered and has no results', async () => {
  await service().requestState({ storyId: 'a--one' });
  assert.deepEqual(states, [
    { storyId: 'a--one', covered: true, running: false, results: [], error: undefined },
  ]);
});

test('a story outside the config is not covered and does not run', async () => {
  let runs = 0;
  const visual = service(() => runs++);
  await visual.requestState({ storyId: 'skipped--story' });
  assert.equal(states.at(-1).covered, false);
  await visual.run({ storyId: 'skipped--story' });
  assert.equal(runs, 0);
  assert.match(states.at(-1).error, /does not include/);
});

test('results come in the order of the config, with their images', async () => {
  await putReport(result('a--one', 'dark', 'changed'), result('a--one', 'light', 'same'));
  await put('baselines/a--one/dark.png', 'before');
  await put('results/current/a--one/dark.png', 'after');
  await service().requestState({ storyId: 'a--one' });
  const [light, dark] = states[0].results;
  assert.equal(light.variant, 'light');
  assert.equal(dark.images.baseline, `data:image/png;base64,${btoa('before')}`);
  assert.equal(dark.images.current, `data:image/png;base64,${btoa('after')}`);
  assert.equal(dark.images.diff, undefined);
});

test('a run captures only its story and reports before and after', async () => {
  const calls = [];
  await service((_config, options) => calls.push(options.ids)).run({ storyId: 'a--one' });
  assert.deepEqual(calls, [['a--one']]);
  assert.deepEqual(
    states.map(({ running }) => running),
    [true, false],
  );
});

test('a failing run reports its reason, and the next run still works', async () => {
  let attempt = 0;
  const visual = service(() => {
    if (++attempt === 1) throw new Error('could not start Docker');
  });
  await visual.run({ storyId: 'a--one' });
  assert.equal(states.at(-1).error, 'could not start Docker');
  assert.equal(states.at(-1).running, false);
  await visual.run({ storyId: 'a--one' });
  assert.equal(states.at(-1).error, undefined);
});

test('runs of two stories do not overlap', async () => {
  let active = 0;
  let most = 0;
  const visual = service(async () => {
    most = Math.max(most, ++active);
    await new Promise((done) => setTimeout(done, 20));
    active--;
  });
  await Promise.all([visual.run({ storyId: 'a--one' }), visual.run({ storyId: 'a--two' })]);
  assert.equal(most, 1);
});

test('accepting one variant replaces only its baseline and clears its difference', async () => {
  await putReport(result('a--one', 'dark', 'changed'), result('a--one', 'light', 'changed'));
  for (const variant of ['light', 'dark']) {
    await put(`baselines/a--one/${variant}.png`, 'before');
    await put(`results/current/a--one/${variant}.png`, 'after');
    await put(`results/diff/a--one/${variant}.png`, 'diff');
  }
  await service().accept({ storyId: 'a--one', variant: 'light' });
  assert.equal(await readFile(join(root, 'baselines/a--one/light.png'), 'utf8'), 'after');
  assert.equal(await readFile(join(root, 'baselines/a--one/dark.png'), 'utf8'), 'before');
  assert.equal(await exists('results/diff/a--one/light.png'), false);
  assert.deepEqual(
    states.at(-1).results.map(({ status }) => status),
    ['same', 'changed'],
  );
});

test('a story id that Storybook does not list never reaches the file system', async () => {
  await putReport(result('../../outside', 'light', 'new'));
  await put('results/current/../../outside/light.png', 'after');
  await service().accept({ storyId: '../../outside' });
  assert.equal(await exists('baselines'), false);
  assert.match(states.at(-1).error, /does not include/);
});

test('the overview lists open results by story, without images or outdated results', async () => {
  await putReport(
    { ...result('a--two', 'dark', 'changed'), title: 'A', name: 'Two', diffPixels: 3 },
    { ...result('a--two', 'light', 'new'), title: 'A', name: 'Two' },
    result('a--one', 'light', 'same'),
    result('gone--story', 'light', 'removed'),
    result('gone--story', 'dark', 'changed'),
    result('a--one', 'sepia', 'changed'),
    result('a--one', 'dark', 'removed'),
  );
  await service().requestOverview();
  const [{ total, checked, open }] = overviews;
  assert.deepEqual({ total, checked }, { total: 4, checked: 3 });
  assert.deepEqual(
    open.map(({ label, removed, results }) => [
      label,
      removed,
      results.map(({ variant, status }) => `${variant} ${status}`),
    ]),
    [
      ['A / Two', false, ['light new', 'dark changed']],
      ['gone--story', true, ['light removed']],
    ],
  );
  assert.equal('images' in open[0].results[0], false);
});

test('a run of every story reports its progress, and blocks the runs of single stories', async () => {
  const calls = [];
  const visual = service(async (_config, { ids, onResult }) => {
    calls.push(ids);
    await visual.run({ storyId: 'a--one' });
    await visual.requestState({ storyId: 'a--one' });
    onResult();
    onResult();
  });
  await visual.runAll();
  assert.deepEqual(calls, [undefined]);
  assert.equal(states.at(-1).running, true);
  assert.deepEqual(
    progress.map(({ done, total }) => `${done}/${total}`),
    ['0/4', '1/4', '2/4'],
  );
  assert.ok(overviews[0].progress);
  assert.equal(overviews.at(-1).progress, undefined);
});

test('why a run of every story failed stays in the overview until the next one', async () => {
  let attempt = 0;
  const visual = service(() => {
    if (++attempt === 1) throw new Error('could not start Docker');
  });
  await visual.runAll();
  await visual.requestOverview();
  assert.equal(overviews.at(-1).error, 'could not start Docker');
  await visual.runAll();
  assert.equal(overviews.at(-1).error, undefined);
});

test('accepting everything writes the open baselines and deletes those without a story', async () => {
  await putReport(
    result('a--one', 'light', 'changed'),
    result('a--two', 'dark', 'new'),
    result('gone--story', 'light', 'removed'),
    result('gone--story', 'dark', 'changed'),
  );
  await put('baselines/a--one/light.png', 'before');
  await put('baselines/gone--story/light.png', 'before');
  for (const file of ['a--one/light', 'a--two/dark', 'gone--story/dark']) {
    await put(`results/current/${file}.png`, 'after');
  }
  await service().acceptAll();
  assert.equal(overviews.at(-1).error, undefined);
  assert.deepEqual(overviews.at(-1).open, []);
  assert.equal(await readFile(join(root, 'baselines/a--one/light.png'), 'utf8'), 'after');
  assert.equal(await exists('baselines/a--two/dark.png'), true);
  assert.equal(await exists('baselines/gone--story/light.png'), false);
  assert.equal(await exists('baselines/gone--story/dark.png'), false);
});

test('a baseline without a story can be shown and deleted by itself', async () => {
  await putReport(result('gone--story', 'light', 'removed'), result('a--one', 'light', 'changed'));
  await put('baselines/gone--story/light.png', 'before');
  const visual = service();
  await visual.requestState({ storyId: 'gone--story' });
  assert.ok(states[0].results[0].images.baseline);
  await visual.accept({ storyId: 'gone--story' });
  assert.equal(await exists('baselines/gone--story/light.png'), false);
  assert.deepEqual(
    overviews.at(-1).open.map(({ id }) => id),
    ['a--one'],
  );
});
