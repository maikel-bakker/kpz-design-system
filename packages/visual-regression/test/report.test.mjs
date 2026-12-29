import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { renderHtml, renderMarkdown, summarize } from '../src/report.mjs';
import { acceptResults, readReport } from '../src/run.mjs';

let config;
let root;

const story = { id: 'a--one', title: 'A', name: 'One', variant: 'light' };
const reportOf = (...results) => ({ results });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'visual-'));
  config = { baselineDir: join(root, 'baselines'), resultsDir: join(root, 'results') };
  await mkdir(join(config.baselineDir, 'a--one'), { recursive: true });
  await mkdir(config.resultsDir);
  await writeFile(join(config.baselineDir, 'a--one', 'light.png'), 'before');
});

afterEach(() => rm(root, { recursive: true, force: true }));

test('a run without differences has a one-line summary and no table', () => {
  const report = reportOf({ ...story, status: 'same' });
  assert.equal(summarize(report), '1 images: 1 same.');
  assert.doesNotMatch(renderMarkdown(report), /\|/);
});

test('the Markdown table lists failures before changes, and leaves out matches', () => {
  const markdown = renderMarkdown(
    reportOf(
      { ...story, name: 'Match', status: 'same' },
      { ...story, name: 'Change', status: 'changed', diffPixels: 12 },
      { ...story, name: 'Broken', status: 'error', reason: 'the story errored' },
    ),
  );
  assert.match(markdown, /Broken[\s\S]*Change \| light \| Changed \| 12 pixels differ/);
  assert.doesNotMatch(markdown, /Match \|/);
});

test('a long table is cut and says how much is missing', () => {
  const results = Array.from({ length: 5 }, () => ({ ...story, status: 'new' }));
  assert.match(renderMarkdown(reportOf(...results), { limit: 2 }), /And 3 more\./);
});

test('names and messages stay text in both formats', async () => {
  const report = reportOf({
    ...story,
    name: '<img src=x> | [link](y)',
    status: 'error',
    reason: '<script>alert(1)</script>\nsecond line',
  });
  const markdown = renderMarkdown(report);
  assert.doesNotMatch(markdown, /<img|<script|\[link\]|second line/);
  assert.doesNotMatch(await renderHtml(config, report), /<img src=x>|<script>/);
});

test('the HTML embeds the images that exist', async () => {
  const html = await renderHtml(config, reportOf({ ...story, status: 'removed' }));
  assert.ok(html.includes(`data:image/png;base64,${btoa('before')}`));
  assert.doesNotMatch(html, /Current image/);
});

test('accepting a removed story deletes its baseline and its result', async () => {
  const removed = { id: 'a--one', variant: 'light', status: 'removed' };
  await writeFile(join(config.resultsDir, 'results.json'), JSON.stringify(reportOf(removed)));
  assert.equal((await acceptResults(config)).length, 1);
  await assert.rejects(access(join(config.baselineDir, 'a--one', 'light.png')));
  assert.deepEqual((await readReport(config)).results, []);
});
