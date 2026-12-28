import { join } from 'node:path';
import { acceptResults, readIfPresent, readReport, runVisual } from '../run.mjs';
import { openStorybook } from '../storybook.mjs';

/**
 * @typedef {object} VariantState
 * @property {string} variant
 * @property {'same' | 'changed' | 'new' | 'error'} status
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

const dataUrl = async (file) => {
  const image = await readIfPresent(file);
  return image && `data:image/png;base64,${image.toString('base64')}`;
};

/**
 * What the tab can ask for. Every action reports the story's new state through `onState`, also
 * when it fails. Actions run one after the other, because they share the results folder.
 *
 * @param {object} options
 * @param {any} options.config
 * @param {(state: StoryState) => void} options.onState
 * @param {typeof runVisual} [options.run] Replaced in tests, which have no Docker.
 */
export function createService({ config, onState, run = runVisual }) {
  /** Stories with a run that is waiting or in progress. */
  const running = new Set();
  let queue = Promise.resolve();

  // The story id comes from the browser and becomes part of file paths, so it has to be one that
  // Storybook lists.
  const isCovered = async (storyId) => {
    const storybook = await openStorybook(config.storybook);
    storybook.close();
    const story = storybook.stories.find(({ id }) => id === storyId);
    return Boolean(story && config.stories(story));
  };

  const readResults = async (storyId) => {
    const report = await readReport(config);
    const names = config.variants.map(({ name }) => name);
    const results = (report?.results ?? [])
      .filter(({ id, variant }) => id === storyId && names.includes(variant))
      .sort((a, b) => names.indexOf(a.variant) - names.indexOf(b.variant));
    return Promise.all(
      results.map(async ({ variant, status, ranAt, diffPixels, reason }) => {
        const file = join(storyId, `${variant}.png`);
        const [baseline, current, diff] = await Promise.all([
          dataUrl(join(config.baselineDir, file)),
          dataUrl(join(config.resultsDir, 'current', file)),
          dataUrl(join(config.resultsDir, 'diff', file)),
        ]);
        const images = { baseline, current, diff };
        return { variant, status, ranAt, diffPixels, reason, images };
      }),
    );
  };

  const report = async (storyId, failure) => {
    const state = { storyId, covered: false, running: running.has(storyId), results: [] };
    try {
      state.covered = await isCovered(storyId);
      if (state.covered) state.results = await readResults(storyId);
    } catch (error) {
      failure ??= error;
    }
    onState({ ...state, error: failure?.message });
  };

  const enqueue = (action) => {
    queue = queue.then(action, action);
    return queue;
  };

  return {
    requestState: ({ storyId }) => report(storyId),

    run: async ({ storyId }) => {
      if (running.has(storyId)) return;
      running.add(storyId);
      const done = enqueue(async () => {
        let failure;
        try {
          if (!(await isCovered(storyId)))
            throw new Error('the config does not include this story');
          await run(config, { ids: [storyId] });
        } catch (error) {
          failure = error;
        }
        running.delete(storyId);
        await report(storyId, failure);
      });
      await report(storyId);
      await done;
    },

    accept: ({ storyId, variant }) =>
      enqueue(async () => {
        let failure;
        try {
          if (!(await isCovered(storyId)))
            throw new Error('the config does not include this story');
          await acceptResults(config, { id: storyId, variant });
        } catch (error) {
          failure = error;
        }
        await report(storyId, failure);
      }),
  };
}
