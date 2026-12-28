import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { openBrowser } from './browser.mjs';
import { captureStories } from './capture.mjs';
import { compareImages } from './compare.mjs';
import { openStorybook } from './storybook.mjs';

const write = async (file, data) => {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
};

const readIfPresent = async (file) => {
  try {
    return await readFile(file);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
};

/**
 * Captures the selected stories, compares them with their baselines and writes the images and
 * results.json to `config.resultsDir`. Baselines are only read here; `accept` writes them.
 */
export async function runVisual(config, { onResult = () => {} } = {}) {
  const started = performance.now();
  const storybook = await openStorybook(config.storybook);
  let session;
  try {
    const stories = storybook.stories.filter(config.stories);
    if (!stories.length) throw new Error('no stories match the config');
    session = await openBrowser(config);
    const ready = performance.now();
    await rm(join(config.resultsDir, 'current'), { recursive: true, force: true });
    await rm(join(config.resultsDir, 'diff'), { recursive: true, force: true });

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
        };
        if (error) {
          Object.assign(result, { status: 'error', reason: error.message });
        } else {
          await write(join(config.resultsDir, 'current', file), image);
          const baseline = await readIfPresent(join(config.baselineDir, file));
          if (baseline) {
            const { diff, ...comparison } = compareImages(baseline, image, config);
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

    results.sort((a, b) => a.id.localeCompare(b.id) || a.variant.localeCompare(b.variant));
    const report = {
      image: session.image,
      platform: config.platform ?? 'native',
      startupMs: Math.round(ready - started),
      captureMs: Math.round(performance.now() - ready),
      results,
    };
    await write(join(config.resultsDir, 'results.json'), `${JSON.stringify(report, null, 2)}\n`);
    return report;
  } finally {
    await session?.close();
    storybook.close();
  }
}

/** Makes the new and changed images of the last run the baselines, optionally for one story id. */
export async function acceptResults(config, { id } = {}) {
  const report = await readIfPresent(join(config.resultsDir, 'results.json'));
  if (!report) throw new Error('nothing to accept: run a comparison first');
  const accepted = JSON.parse(report.toString()).results.filter(
    (result) => ['new', 'changed'].includes(result.status) && (!id || result.id === id),
  );
  for (const result of accepted) {
    const file = join(result.id, `${result.variant}.png`);
    await mkdir(join(config.baselineDir, result.id), { recursive: true });
    await copyFile(join(config.resultsDir, 'current', file), join(config.baselineDir, file));
  }
  return accepted;
}
