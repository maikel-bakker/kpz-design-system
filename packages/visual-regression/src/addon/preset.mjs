import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config.mjs';
import {
  ACCEPT,
  ACCEPT_ALL,
  OVERVIEW,
  PROGRESS,
  REQUEST_OVERVIEW,
  REQUEST_STATE,
  RUN,
  RUN_ALL,
  STATE,
} from './events.mjs';
import { createService } from './service.mjs';

/** Adds the tab and the overview in development only: a built Storybook has no server that could run Docker. */
export const managerEntries = (entries = [], options) =>
  options.configType === 'PRODUCTION'
    ? entries
    : [...entries, fileURLToPath(new URL('./manager.tsx', import.meta.url))];

/** Connects them to the engine, which captures from this running Storybook. */
export const experimental_serverChannel = (channel, options) => {
  const storybook = `${options.https ? 'https' : 'http'}://localhost:${options.port}`;
  let service;
  const getService = async () => {
    // Loaded on first use, so a mistake in the config shows there instead of stopping Storybook.
    service ??= createService({
      config: await loadConfig(options.configFile, { storybook }),
      onState: (state) => channel.emit(STATE, state),
      onOverview: (overview) => channel.emit(OVERVIEW, overview),
      onProgress: (progress) => channel.emit(PROGRESS, progress),
    });
    return service;
  };
  const handle = (event, action, onFailure) =>
    channel.on(event, async (payload) => {
      try {
        await action(await getService(), payload);
      } catch ({ message }) {
        onFailure(message, payload);
      }
    });
  const failStory = (error, { storyId }) =>
    channel.emit(STATE, { storyId, covered: true, running: false, results: [], error });
  const failOverview = (error) => channel.emit(OVERVIEW, { total: 0, checked: 0, open: [], error });

  handle(REQUEST_STATE, (it, payload) => it.requestState(payload), failStory);
  handle(RUN, (it, payload) => it.run(payload), failStory);
  handle(ACCEPT, (it, payload) => it.accept(payload), failStory);
  handle(REQUEST_OVERVIEW, (it) => it.requestOverview(), failOverview);
  handle(RUN_ALL, (it) => it.runAll(), failOverview);
  handle(ACCEPT_ALL, (it) => it.acceptAll(), failOverview);
  return channel;
};
