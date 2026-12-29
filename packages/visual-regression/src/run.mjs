import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { openBrowser } from './browser.mjs';
import { captureStories } from './capture.mjs';
import { compareImages, limitsFor } from './compare.mjs';
import { openStorybook } from './storybook.mjs';

const write = async (file, data) => {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
};

export const readIfPresent = async (file) => {
  try {
    return await readFile(file);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
};

/** The report of the last run, or undefined when there is none. */
export async function readReport(config) {
  const report = await readIfPresent(join(config.resultsDir, 'results.json'));
  return report && JSON.parse(report.toString());
}

/** Baselines that no captured image belongs to, for example of a story that was renamed. */
async function findRemoved(config, results) {
  const captured = new Set(results.map(({ id, variant }) => join(id, `${variant}.png`)));
  const files = await readdir(config.baselineDir, { recursive: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  return files
    .filter((file) => file.endsWith('.png') && !captured.has(file))
    .map((file) => ({
      id: dirname(file),
      variant: basename(file, '.png'),
      ranAt: new Date().toISOString(),
      status: 'removed',
    }));
}

const writeReport = (config, report) =>
  write(join(config.resultsDir, 'results.json'), `${JSON.stringify(report, null, 2)}\n`);

/**
 * Captures the selected stories, compares them with their baselines and writes the images and
 * results.json to `config.resultsDir`. Baselines are only read here; `acceptResults` writes them.
 *
 * With `ids`, only those stories run, and the results of the others are kept. The returned report
 * always holds just the stories of this run.
 */
export async function runVisual(config, { ids, onResult = () => {} } = {}) {
  const started = performance.now();
  const storybook = await openStorybook(config.storybook);
  let session;
  try {
    const stories = storybook.stories.filter(
      (story) => config.stories(story) && (!ids || ids.includes(story.id)),
    );
    if (!stories.length) throw new Error('no stories match the config');
    session = await openBrowser(config);
    const ready = performance.now();
    // The images of these results go away below, so a run that stops halfway must not leave them.
    const previous = await readReport(config);
    if (previous && ids) {
      const results = previous.results.filter(({ id }) => !ids.includes(id));
      await writeReport(config, { ...previous, results });
    } else {
      await rm(join(config.resultsDir, 'results.json'), { force: true });
    }
    for (const folder of ['current', 'diff']) {
      const root = join(config.resultsDir, folder);
      for (const stale of ids ? stories.map(({ id }) => join(root, id)) : [root]) {
        await rm(stale, { recursive: true, force: true });
      }
    }

    const results = [];
    await captureStories({
      browser: session.browser,
      url: storybook.url,
      stories,
      config,
      onImage: async ({ story, variant, image, error }) => {
        const file = join(story.id, `${variant.name}.png`);
        const result = {
          id: story.id,
          title: story.title,
          name: story.name,
          variant: variant.name,
          ranAt: new Date().toISOString(),
        };
        if (error) {
          Object.assign(result, { status: 'error', reason: error.message });
        } else {
          await write(join(config.resultsDir, 'current', file), image);
          const baseline = await readIfPresent(join(config.baselineDir, file));
          if (baseline) {
            const { diff, ...comparison } = compareImages(
              baseline,
              image,
              limitsFor(story, config),
            );
            Object.assign(result, comparison);
            if (diff) await write(join(config.resultsDir, 'diff', file), diff);
          } else {
            result.status = 'new';
          }
          result.bytes = image.length;
        }
        results.push(result);
        onResult(result);
      },
    });

    // Only a full run knows that a story is gone.
    if (!ids) results.push(...(await findRemoved(config, results)));

    const sort = (list) =>
      list.sort((a, b) => a.id.localeCompare(b.id) || a.variant.localeCompare(b.variant));
    const report = {
      image: session.image,
      platform: config.platform ?? 'native',
      startupMs: Math.round(ready - started),
      captureMs: Math.round(performance.now() - ready),
      results: sort(results),
    };
    const kept = ids ? ((await readReport(config))?.results ?? []) : [];
    await writeReport(config, {
      ...report,
      results: sort([...kept.filter(({ id }) => !ids.includes(id)), ...results]),
    });
    return report;
  } finally {
    await session?.close();
    storybook.close();
  }
}

/**
 * Makes the new and changed images of the last run the baselines, and deletes the baselines whose
 * story is gone. `select` can limit this to some results. The accepted results become `same`, so
 * accepting twice does nothing.
 */
export async function acceptResults(config, select = () => true) {
  const report = await readReport(config);
  if (!report) throw new Error('nothing to accept: run a comparison first');
  const accepted = report.results.filter(
    (result) => ['new', 'changed', 'removed'].includes(result.status) && select(result),
  );
  for (const result of accepted) {
    const file = join(result.id, `${result.variant}.png`);
    if (result.status === 'removed') {
      await rm(join(config.baselineDir, file), { force: true });
      report.results.splice(report.results.indexOf(result), 1);
      continue;
    }
    await mkdir(join(config.baselineDir, result.id), { recursive: true });
    await copyFile(join(config.resultsDir, 'current', file), join(config.baselineDir, file));
    await rm(join(config.resultsDir, 'diff', file), { force: true });
    Object.assign(result, { status: 'same', diffPixels: 0 });
    delete result.reason;
  }
  if (accepted.length) await writeReport(config, report);
  return accepted;
}
