import { join } from 'node:path';
import { acceptResults, readIfPresent, readReport, runVisual } from '../run.mjs';
import { openStorybook } from '../storybook.mjs';

/**
 * @typedef {object} VariantState
 * @property {string} variant
 * @property {'same' | 'changed' | 'new' | 'error' | 'removed'} status `removed`: a baseline whose
 *   story is gone.
 * @property {string} ranAt
 * @property {number} [diffPixels]
 * @property {string} [reason]
 * @property {{ baseline?: string, current?: string, diff?: string }} images Data URLs.
 */

/**
 * @typedef {object} StoryState
 * @property {string} storyId
 * @property {boolean} covered Whether the config includes the story.
 * @property {boolean} running
 * @property {string} [error] Why the last action failed.
 * @property {VariantState[]} results Of the last run; empty when the story has not run.
 */

/**
 * @typedef {object} Progress
 * @property {number} done Images compared so far.
 * @property {number} total
 */

/**
 * @typedef {object} OpenStory A story with a result that is not `same`. Its images are left out,
 *   because there can be hundreds; `requestState` sends them for one story.
 * @property {string} id
 * @property {string} label
 * @property {boolean} removed Whether the story is gone and only its baseline is left.
 * @property {Omit<VariantState, 'images'>[]} results Only the open ones.
 */

/**
 * @typedef {object} Overview
 * @property {Progress} [progress] Present while every story runs.
 * @property {number} total Images the config asks for.
 * @property {number} checked How many of those have a result.
 * @property {string} [since] When the oldest of those results was made.
 * @property {OpenStory[]} open
 * @property {string} [error] Why the last action on all stories failed.
 */

const dataUrl = async (file) => {
  const image = await readIfPresent(file);
  return image && `data:image/png;base64,${image.toString('base64')}`;
};

/**
 * What the browser can ask for. Every action reports the new state through the callbacks, also when
 * it fails. Actions run one after the other, because they share the results folder.
 *
 * @param {object} options
 * @param {any} options.config
 * @param {(state: StoryState) => void} options.onState
 * @param {(overview: Overview) => void} [options.onOverview]
 * @param {(progress: Progress) => void} [options.onProgress]
 * @param {typeof runVisual} [options.run] Replaced in tests, which have no Docker.
 */
export function createService({
  config,
  onState,
  onOverview = () => {},
  onProgress = () => {},
  run = runVisual,
}) {
  const variants = config.variants.map(({ name }) => name);
  /** Stories with a run of their own that is waiting or in progress. */
  const running = new Set();
  /** @type {Progress | undefined} Set while a run of every story is waiting or in progress. */
  let progress;
  let overviewFailure;
  let queue = Promise.resolve();

  const enqueue = (action) => {
    queue = queue.then(action, action);
    return queue;
  };

  const readCovered = async () => {
    const storybook = await openStorybook(config.storybook);
    storybook.close();
    return new Set(storybook.stories.filter(config.stories).map(({ id }) => id));
  };

  /** Whether a result still applies: stories and variants come and go between runs. */
  const applies = (covered, { id, variant, status }) => {
    const expected = covered.has(id) && variants.includes(variant);
    return status === 'removed' ? !expected : expected;
  };

  const readResults = async (covered) => {
    const report = await readReport(config);
    return (report?.results ?? [])
      .filter((result) => applies(covered, result))
      .sort((a, b) => variants.indexOf(a.variant) - variants.indexOf(b.variant));
  };

  const withImages = async ({ id, variant, status, ranAt, diffPixels, reason }) => {
    const file = join(id, `${variant}.png`);
    const [baseline, current, diff] = await Promise.all([
      dataUrl(join(config.baselineDir, file)),
      dataUrl(join(config.resultsDir, 'current', file)),
      dataUrl(join(config.resultsDir, 'diff', file)),
    ]);
    return { variant, status, ranAt, diffPixels, reason, images: { baseline, current, diff } };
  };

  const report = async (storyId, failure) => {
    const isRunning = running.has(storyId) || Boolean(progress);
    const state = { storyId, covered: false, running: isRunning, results: [] };
    try {
      const covered = await readCovered();
      state.covered = covered.has(storyId);
      const results = (await readResults(covered)).filter(({ id }) => id === storyId);
      state.results = await Promise.all(results.map(withImages));
    } catch (error) {
      failure ??= error;
    }
    onState({ ...state, error: failure?.message });
  };

  const reportOverview = async () => {
    const overview = { total: 0, checked: 0, open: [] };
    let failure = overviewFailure;
    try {
      const covered = await readCovered();
      const results = await readResults(covered);
      const checked = results.filter(({ status }) => status !== 'removed');
      overview.total = covered.size * variants.length;
      overview.checked = checked.length;
      overview.since = checked.map(({ ranAt }) => ranAt).sort()[0];
      const open = new Map();
      for (const { id, title, name, ...result } of results) {
        if (result.status === 'same') continue;
        const { variant, status, ranAt, diffPixels, reason } = result;
        const label = title ? `${title} / ${name}` : id;
        const story = open.get(id) ?? { id, label, removed: !covered.has(id), results: [] };
        story.results.push({ variant, status, ranAt, diffPixels, reason });
        open.set(id, story);
      }
      overview.open = [...open.values()].sort((a, b) => a.label.localeCompare(b.label));
    } catch (error) {
      failure ??= error;
    }
    onOverview({ ...overview, progress, error: failure?.message });
  };

  return {
    requestState: ({ storyId }) => report(storyId),

    requestOverview: reportOverview,

    run: async ({ storyId }) => {
      if (progress || running.has(storyId)) return;
      running.add(storyId);
      const done = enqueue(async () => {
        let failure;
        try {
          // The story id comes from the browser and becomes part of file paths, so it has to be
          // one that Storybook lists.
          if (!(await readCovered()).has(storyId)) {
            throw new Error('the config does not include this story');
          }
          await run(config, { ids: [storyId] });
        } catch (error) {
          failure = error;
        }
        running.delete(storyId);
        await report(storyId, failure);
        await reportOverview();
      });
      await report(storyId);
      await done;
    },

    runAll: async () => {
      if (progress) return;
      progress = { done: 0, total: 0 };
      overviewFailure = undefined;
      const done = enqueue(async () => {
        try {
          progress = { done: 0, total: (await readCovered()).size * variants.length };
          onProgress(progress);
          await run(config, {
            onResult: () => {
              progress = { ...progress, done: progress.done + 1 };
              onProgress(progress);
            },
          });
        } catch (error) {
          overviewFailure = error;
        }
        progress = undefined;
        await reportOverview();
      });
      await reportOverview();
      await done;
    },

    accept: ({ storyId, variant }) =>
      enqueue(async () => {
        let failure;
        try {
          const covered = await readCovered();
          // As in `run`, except that a removed baseline has no story: the run found its file.
          const known =
            covered.has(storyId) || (await readResults(covered)).some(({ id }) => id === storyId);
          if (!known) throw new Error('the config does not include this story');
          await acceptResults(
            config,
            (result) =>
              result.id === storyId &&
              (!variant || result.variant === variant) &&
              applies(covered, result),
          );
        } catch (error) {
          failure = error;
        }
        await report(storyId, failure);
        await reportOverview();
      }),

    acceptAll: () =>
      enqueue(async () => {
        overviewFailure = undefined;
        try {
          const covered = await readCovered();
          await acceptResults(config, (result) => applies(covered, result));
        } catch (error) {
          overviewFailure = error;
        }
        await reportOverview();
      }),
  };
}
