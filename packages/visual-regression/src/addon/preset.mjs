import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config.mjs';
import { ACCEPT, REQUEST_STATE, RUN, STATE } from './events.mjs';
import { createService } from './service.mjs';

/** Adds the tab in development only: a built Storybook has no server that could run Docker. */
export const managerEntries = (entries = [], options) =>
  options.configType === 'PRODUCTION'
    ? entries
    : [...entries, fileURLToPath(new URL('./manager.tsx', import.meta.url))];

/** Connects the tab to the engine, which captures from this running Storybook. */
export const experimental_serverChannel = (channel, options) => {
  const storybook = `${options.https ? 'https' : 'http'}://localhost:${options.port}`;
  let service;
  const getService = async () => {
    // Loaded on first use, so a mistake in the config shows in the tab instead of stopping Storybook.
    service ??= createService({
      config: await loadConfig(options.configFile, { storybook }),
      onState: (state) => channel.emit(STATE, state),
    });
    return service;
  };
  const handle = (event, action) =>
    channel.on(event, async (payload) => {
      try {
        await action(await getService(), payload);
      } catch (error) {
        const { storyId } = payload;
        const { message } = error;
        channel.emit(STATE, {
          storyId,
          covered: true,
          running: false,
          results: [],
          error: message,
        });
      }
    });

  handle(REQUEST_STATE, (it, payload) => it.requestState(payload));
  handle(RUN, (it, payload) => it.run(payload));
  handle(ACCEPT, (it, payload) => it.accept(payload));
  return channel;
};
