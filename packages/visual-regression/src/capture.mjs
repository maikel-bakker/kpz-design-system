/* global window, document, requestAnimationFrame -- used in callbacks that run in the page */

/** Waits until Storybook has finished the story, including its play function. */
async function waitForStory(page, id, timeout) {
  const handle = await page.waitForFunction(
    (storyId) => {
      const render = window.__STORYBOOK_PREVIEW__?.currentRender;
      if (document.body?.classList.contains('sb-show-errordisplay')) return 'errored';
      if (render?.id !== storyId) return false;
      return ['finished', 'errored', 'aborted'].includes(render.phase) && render.phase;
    },
    id,
    { timeout },
  );
  const phase = await handle.jsonValue();
  if (phase !== 'finished') {
    const message = await page.locator('#error-message').textContent({ timeout: 1000 });
    throw new Error(`the story ${phase}: ${message?.trim() || 'no message'}`);
  }
}

/** Waits for fonts and images, then for two frames so their layout is painted. */
async function settle(page) {
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((image) => image.complete || image.decode().catch(() => {})),
    );
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    await document.fonts.ready;
  });
}

/** Removes everything a story can leave behind in the browser, except the cached files. */
async function clearStorage(page, url) {
  const session = await page.context().newCDPSession(page);
  await session.send('Storage.clearDataForOrigin', {
    origin: new URL(url).origin,
    storageTypes: 'cookies,local_storage,indexeddb,cache_storage,service_workers,file_systems',
  });
  await session.detach();
}

function storyUrl(base, id, globals = {}) {
  const url = new URL(`${base}/iframe.html`);
  url.searchParams.set('id', id);
  url.searchParams.set('viewMode', 'story');
  const pairs = Object.entries(globals).map(([key, value]) => `${key}:${value}`);
  if (pairs.length) url.searchParams.set('globals', pairs.join(';'));
  return url.href;
}

/**
 * Captures every story in every variant and passes each image to `onImage`. A story that fails to
 * render is reported with its error instead of an image, so one broken story does not stop a run.
 */
export async function captureStories({ browser, url, stories, config, onImage }) {
  const queue = stories.flatMap((story) => config.variants.map((variant) => ({ story, variant })));

  const newContext = async (variant) => {
    const context = await browser.newContext({
      viewport: config.viewport,
      deviceScaleFactor: 1,
      colorScheme: variant.colorScheme,
      reducedMotion: 'reduce',
      locale: 'en-US',
      timezoneId: 'UTC',
    });
    // The date stands still (timers keep running), so a story that shows today looks the same on
    // any day.
    await context.clock.setFixedTime(config.date);
    return context;
  };

  const worker = async () => {
    // One context per variant keeps the files of Storybook in the browser's cache. A dev server
    // sends hundreds of them, and loading those again for every image takes most of a run.
    const contexts = new Map();
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { story, variant } = job;
      let page;
      let image;
      let error;
      try {
        if (!contexts.has(variant)) contexts.set(variant, await newContext(variant));
        // A new page for each image: no focus, pointer position or top-layer state is carried over
        // from the story before it, and `clearStorage` removes what that story saved.
        page = await contexts.get(variant).newPage();
        await clearStorage(page, url);
        await page.goto(storyUrl(url, story.id, variant.globals), { timeout: config.timeout });
        await waitForStory(page, story.id, config.timeout);
        await settle(page);
        image = await page.screenshot({
          fullPage: true,
          animations: 'disabled',
          caret: 'hide',
          timeout: config.timeout,
        });
      } catch (caught) {
        error = caught;
      } finally {
        await page?.close();
      }
      await onImage({ story, variant, image, error });
    }
    await Promise.all([...contexts.values()].map((context) => context.close()));
  };

  await Promise.all(Array.from({ length: config.workers }, worker));
}
