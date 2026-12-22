// Real browser keyboard input covers :active across shadow roots, which user-event cannot emulate.
/* global document, customElements, getComputedStyle -- Playwright page callbacks only */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { chromium, firefox, webkit } from 'playwright';
import { createServer as createViteServer } from 'vite';

const engines = { chromium, firefox, webkit };
const selected = process.env.KPZI_TEST_BROWSERS?.split(',')
  .map((name) => name.trim())
  .filter(Boolean);
const requested = selected?.length ? selected : ['chromium', 'firefox', 'webkit'];
for (const name of requested) {
  if (!(name in engines)) throw new Error(`Unknown browser: ${name}`);
}

const html = `<!doctype html>
<link rel="stylesheet" href="/src/styles/tokens.css">
<link rel="stylesheet" href="/src/styles/fonts.css">
<script type="module">
  import '/src/components/button/index.ts';
  import '/src/components/icon-button/index.ts';
  import '/src/components/button-group/index.ts';
  for (const button of document.querySelectorAll('kpzi-button, kpzi-icon-button')) {
    button.addEventListener('click', () => button.dataset.clicks = String(Number(button.dataset.clicks || 0) + 1));
    button.addEventListener('keydown', event => button.dataset.trusted = String(event.isTrusted));
  }
</script>
<kpzi-button-group label="Media">
  <kpzi-button>Back</kpzi-button><kpzi-button>Play</kpzi-button><kpzi-button>Next</kpzi-button>
</kpzi-button-group>
<kpzi-button-group label="Icons">
  <kpzi-icon-button label="One" toggle></kpzi-icon-button>
  <kpzi-icon-button label="Two" toggle></kpzi-icon-button>
  <kpzi-icon-button label="Three" toggle></kpzi-icon-button>
</kpzi-button-group>
<kpzi-button-group label="Five">
  <kpzi-button>One</kpzi-button><kpzi-button>Two</kpzi-button><kpzi-button>Three</kpzi-button>
  <kpzi-button>Four</kpzi-button><kpzi-button>Five</kpzi-button>
</kpzi-button-group>
<kpzi-button-group label="Long labels">
  <kpzi-button>Supercalifragilisticexpialidocious</kpzi-button><kpzi-button>Save</kpzi-button>
</kpzi-button-group>
<kpzi-button-group label="Loading">
  <kpzi-button>Back</kpzi-button><kpzi-button loading>Play</kpzi-button><kpzi-button>Next</kpzi-button>
</kpzi-button-group>
<kpzi-button-group label="Connected" connected>
  <kpzi-button>Back</kpzi-button><kpzi-button>Play</kpzi-button><kpzi-button>Next</kpzi-button>
</kpzi-button-group>
<kpzi-button-group label="Opted out">
  <kpzi-button>Back</kpzi-button><kpzi-button tabindex="-1">Skip</kpzi-button><kpzi-button>Next</kpzi-button>
</kpzi-button-group>
<kpzi-button id="standalone">Standalone</kpzi-button>
<kpzi-icon-button id="standalone-icon" label="Standalone icon"></kpzi-icon-button>
<fieldset disabled><kpzi-button-group label="Disabled fieldset">
  <kpzi-button>Back</kpzi-button><kpzi-button>Play</kpzi-button><kpzi-button>Next</kpzi-button>
</kpzi-button-group></fieldset>`;

// This page has no component JavaScript. Native keyboard feedback differs by key and browser.
const plainHtml = `<!doctype html>
<link rel="stylesheet" href="/src/styles/tokens.css">
<link rel="stylesheet" href="/src/styles/fonts.css">
<link rel="stylesheet" href="/src/styles/components.css">
<div class="kpzi-button-group" role="group" aria-label="Media">
  <button class="kpzi-button" type="button" tabindex="0">Back</button>
  <button class="kpzi-button" type="button" tabindex="0">Play</button>
  <button class="kpzi-button" type="button" tabindex="0">Next</button>
</div>
<div class="kpzi-button-group" role="group" aria-label="Long labels">
  <button class="kpzi-button" type="button">Supercalifragilisticexpialidocious</button>
  <button class="kpzi-button" type="button">Save</button>
</div>`;

const vite = await createViteServer({
  configFile: false,
  server: { middlewareMode: true },
  appType: 'custom',
});
const server = createServer((request, response) => {
  if (request.url === '/') response.writeHead(200, { 'content-type': 'text/html' }).end(html);
  else if (request.url === '/plain')
    response.writeHead(200, { 'content-type': 'text/html' }).end(plainHtml);
  else vite.middlewares(request, response);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/`;

async function widths(page, selector) {
  return page
    .locator(selector)
    .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().width));
}

async function checkNarrow(page, groupSelector, childSelector) {
  const group = page.locator(groupSelector);
  const buttons = group.locator(childSelector);
  await group.evaluate((element) => (element.style.inlineSize = '161px'));
  await page.waitForTimeout(120);
  const before = await buttons.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().width),
  );
  const box = await buttons.nth(1).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(160);
  const geometry = await buttons.evaluateAll((elements) => ({
    direction: getComputedStyle(elements[0]).direction,
    items: elements.map((element) => {
      const rect = element.getBoundingClientRect();
      const control = element.shadowRoot?.querySelector('button') ?? element;
      return {
        left: rect.left,
        right: rect.right,
        width: rect.width,
        controlWidth: control.getBoundingClientRect().width,
      };
    }),
  }));
  assert.ok(
    geometry.items[1].width > before[1] + 1,
    `${groupSelector}: narrow before ${before}, held ${geometry.items.map((item) => item.width)}`,
  );
  assert.ok(geometry.items.every((item) => item.width >= 49.99));
  assert.ok(geometry.items.every((item) => Math.abs(item.width - item.controlWidth) < 0.1));
  for (let i = 1; i < geometry.items.length; i++) {
    const previous = geometry.items[i - 1];
    const current = geometry.items[i];
    const gap =
      geometry.direction === 'rtl' ? previous.left - current.right : current.left - previous.right;
    assert.ok(Math.abs(gap - 4) < 0.5, `${groupSelector}: narrow gap ${gap}`);
  }
  await page.mouse.up();
  await page.waitForTimeout(120);
  await group.evaluate((element) => (element.style.inlineSize = '158px'));
  await page.waitForTimeout(120);
  const minimum = await buttons.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().width),
  );
  const minimumBox = await buttons.nth(1).boundingBox();
  await page.mouse.move(minimumBox.x + minimumBox.width / 2, minimumBox.y + minimumBox.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(160);
  const heldAtMinimum = await buttons.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().width),
  );
  assert.ok(heldAtMinimum.every((width, index) => Math.abs(width - minimum[index]) < 0.1));
  await page.mouse.up();
  await group.evaluate((element) => (element.style.inlineSize = ''));
  await page.waitForTimeout(120);
}

async function pressAndCheck(page, selector, index, key) {
  const buttons = page.locator(selector);
  const button = buttons.nth(index);
  await button.focus();
  assert.equal(await button.evaluate((host) => host.shadowRoot.activeElement?.tagName), 'BUTTON');
  const before = await widths(page, selector);
  const heights = await buttons.evaluateAll((hosts) =>
    hosts.map((host) => host.shadowRoot.querySelector('button').getBoundingClientRect().height),
  );
  assert.ok(
    heights.every((height) => height === 44),
    `${selector}: label wrapped at rest`,
  );
  const groupWidth = await button.evaluate(
    (host) => host.parentElement.getBoundingClientRect().width,
  );
  const clicks = await button.evaluate((host) => Number(host.dataset.clicks || 0));
  const pressed = await button.evaluate((host) =>
    host.shadowRoot.querySelector('button').getAttribute('aria-pressed'),
  );
  await page.keyboard.down(key);
  await page.waitForFunction(
    ({ selector, index, before }) => {
      const current = [...document.querySelectorAll(selector)].map(
        (button) => button.getBoundingClientRect().width,
      );
      const neighbours = [index - 1, index + 1].filter((i) => i >= 0 && i < current.length);
      return (
        current[index] > before[index] + 1 &&
        neighbours.every((i) => current[i] < before[i] - 0.5) &&
        current.every((width) => width >= 44)
      );
    },
    { selector, index, before },
  );
  await page.waitForTimeout(120);
  const geometry = await buttons.evaluateAll((hosts) => ({
    direction: getComputedStyle(hosts[0]).direction,
    width: hosts[0].parentElement.getBoundingClientRect().width,
    items: hosts.map((host) => {
      const rect = host.getBoundingClientRect();
      return { left: rect.left, right: rect.right };
    }),
  }));
  assert.ok(Math.abs(geometry.width - groupWidth) < 0.5);
  const heldHeights = await buttons.evaluateAll((hosts) =>
    hosts.map((host) => host.shadowRoot.querySelector('button').getBoundingClientRect().height),
  );
  assert.deepEqual(
    heldHeights,
    heights,
    `${selector} position ${index}: label wrapped during press`,
  );
  for (let i = 1; i < geometry.items.length; i++) {
    const previous = geometry.items[i - 1];
    const current = geometry.items[i];
    const gap =
      geometry.direction === 'rtl' ? previous.left - current.right : current.left - previous.right;
    assert.ok(Math.abs(gap - 4) < 0.5, `${selector} position ${index}: gap ${gap}`);
  }
  assert.equal(await button.evaluate((host) => host.dataset.trusted), 'true');
  assert.equal(await button.evaluate((host) => host.shadowRoot.activeElement?.tagName), 'BUTTON');
  await page.keyboard.up(key);
  await page.waitForFunction(
    ({ selector, index }) =>
      getComputedStyle(document.querySelectorAll(selector)[index]).flexGrow === '1',
    { selector, index },
  );
  await page.waitForFunction(
    ({ selector, index, before }) =>
      Math.abs(document.querySelectorAll(selector)[index].getBoundingClientRect().width - before) <
      0.5,
    { selector, index, before: before[index] },
  );
  assert.equal(await button.evaluate((host) => Number(host.dataset.clicks || 0)), clicks + 1);
  if (pressed !== null) {
    assert.equal(
      await button.evaluate((host) =>
        host.shadowRoot.querySelector('button').getAttribute('aria-pressed'),
      ),
      pressed === 'true' ? 'false' : 'true',
    );
  }
}

async function checkPlainHtml(page, browserName) {
  await page.goto(`${url}plain`);
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(() =>
      [...document.fonts].some((font) => font.family === 'Noto Sans' && font.status === 'loaded'),
    ),
  );
  assert.equal(await page.locator('script').count(), 0);
  const selector = '.kpzi-button-group[aria-label="Media"] > button';
  const buttons = page.locator(selector);
  const play = buttons.nth(1);
  // These observers record input only. The standalone specimen has no enhancement script.
  await play.evaluate((button) => {
    button.addEventListener('click', (event) => {
      button.dataset.clicks = String(Number(button.dataset.clicks || 0) + 1);
      button.dataset.clickTrusted = String(event.isTrusted);
    });
    button.addEventListener('keydown', (event) => {
      button.dataset.keyTrusted = String(event.isTrusted);
    });
  });
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
    for (const direction of ['ltr', 'rtl']) {
      await page.locator('html').evaluate((element, value) => (element.dir = value), direction);
      await buttons.nth(0).focus();
      await page.keyboard.press('Tab');
      assert.equal(await play.evaluate((button) => button === document.activeElement), true);

      for (const key of ['Enter', 'Space']) {
        const before = await widths(page, selector);
        const clicks = await play.evaluate((button) => Number(button.dataset.clicks || 0));
        await page.keyboard.down(key);
        assert.equal(await play.evaluate((button) => button.dataset.keyTrusted), 'true');
        assert.equal(
          await play.evaluate((button) => Number(button.dataset.clicks || 0)),
          clicks + (key === 'Enter' ? 1 : 0),
        );
        if (key === 'Space' && browserName !== 'firefox') {
          await page.waitForFunction(
            ({ selector, before }) => {
              const current = [...document.querySelectorAll(selector)].map(
                (button) => button.getBoundingClientRect().width,
              );
              return (
                current[1] > before[1] + 1 &&
                current[0] < before[0] - 0.5 &&
                current[2] < before[2] - 0.5
              );
            },
            { selector, before },
          );
          await page.waitForTimeout(120);
          assert.deepEqual(
            await buttons.evaluateAll((elements) =>
              elements.map((element) => element.getBoundingClientRect().height),
            ),
            [44, 44, 44],
          );
        } else {
          // Wait beyond the motion token to prove no visual press transition begins.
          await page.waitForTimeout(160);
          const held = await widths(page, selector);
          assert.ok(
            held.every((width, index) => Math.abs(width - before[index]) < 0.5),
            `${browserName}/${colorScheme}/${direction}/${key}: before ${before}, held ${held}`,
          );
        }
        assert.equal(await play.evaluate((button) => button === document.activeElement), true);
        await page.keyboard.up(key);
        assert.equal(
          await play.evaluate((button) => Number(button.dataset.clicks || 0)),
          clicks + 1,
        );
        assert.equal(await play.evaluate((button) => button.dataset.clickTrusted), 'true');
        await page.waitForFunction(
          (selector) => getComputedStyle(document.querySelectorAll(selector)[1]).flexGrow === '1',
          selector,
        );
        await page.waitForFunction(
          ({ selector, before }) =>
            [...document.querySelectorAll(selector)].every(
              (button, index) =>
                Math.abs(button.getBoundingClientRect().width - before[index]) < 0.1,
            ),
          { selector, before },
        );
      }

      const before = await widths(page, selector);
      const box = await play.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForFunction(
        ({ selector, before }) => {
          const current = [...document.querySelectorAll(selector)].map(
            (button) => button.getBoundingClientRect().width,
          );
          return (
            current[1] > before[1] + 1 &&
            current[0] < before[0] - 0.5 &&
            current[2] < before[2] - 0.5
          );
        },
        { selector, before },
      );
      await page.mouse.up();
      await page.waitForFunction(
        (selector) => getComputedStyle(document.querySelectorAll(selector)[1]).flexGrow === '1',
        selector,
      );
      await page.waitForFunction(
        ({ selector, before }) =>
          [...document.querySelectorAll(selector)].every(
            (button, index) => Math.abs(button.getBoundingClientRect().width - before[index]) < 0.1,
          ),
        { selector, before },
      );

      const longButtons = page.locator('.kpzi-button-group[aria-label="Long labels"] > button');
      const longBefore = await longButtons.evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().height),
      );
      assert.deepEqual(longBefore, [44, 44]);
      const longWidth = await longButtons
        .nth(1)
        .evaluate((element) => element.getBoundingClientRect().width);
      const longTarget = await longButtons.nth(1).boundingBox();
      await page.mouse.move(
        longTarget.x + longTarget.width / 2,
        longTarget.y + longTarget.height / 2,
      );
      await page.mouse.down();
      await page.waitForFunction(
        ({ before }) =>
          document
            .querySelectorAll('.kpzi-button-group[aria-label="Long labels"] > button')[1]
            .getBoundingClientRect().width >
          before + 1,
        { before: longWidth },
      );
      await page.waitForTimeout(120);
      assert.deepEqual(
        await longButtons.evaluateAll((elements) =>
          elements.map((element) => element.getBoundingClientRect().height),
        ),
        longBefore,
      );
      await page.mouse.up();
      await page.waitForTimeout(120);
      await checkNarrow(page, '.kpzi-button-group[aria-label="Media"]', ':scope > button');
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await play.evaluate((button) => getComputedStyle(button).transitionDuration), '0s');
  await play.focus();
  const clicks = await play.evaluate((button) => Number(button.dataset.clicks || 0));
  const before = await widths(page, selector);
  await page.keyboard.down('Space');
  if (browserName !== 'firefox') {
    await page.waitForFunction(
      ({ selector, before }) =>
        document.querySelectorAll(selector)[1].getBoundingClientRect().width > before + 1,
      { selector, before: before[1] },
    );
  }
  await page.keyboard.up('Space');
  assert.equal(await play.evaluate((button) => Number(button.dataset.clicks || 0)), clicks + 1);
}

try {
  for (const name of requested) {
    const browser = await engines[name].launch();
    try {
      const page = await browser.newPage();
      await page.goto(url);
      await page.waitForFunction(() => customElements.get('kpzi-button-group'));
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(() =>
          [...document.fonts].some(
            (font) => font.family === 'Noto Sans' && font.status === 'loaded',
          ),
        ),
      );
      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme });
        for (const direction of ['ltr', 'rtl']) {
          await page.locator('html').evaluate((element, value) => (element.dir = value), direction);
          for (const key of ['Space', 'Enter']) {
            await pressAndCheck(page, 'kpzi-button-group[label="Media"] > kpzi-button', 1, key);
            await pressAndCheck(
              page,
              'kpzi-button-group[label="Long labels"] > kpzi-button',
              1,
              key,
            );
            await pressAndCheck(
              page,
              'kpzi-button-group[label="Icons"] > kpzi-icon-button',
              1,
              key,
            );
          }
          await checkNarrow(page, 'kpzi-button-group[label="Media"]', ':scope > kpzi-button');
        }
      }
      for (let index = 0; index < 5; index++) {
        for (const key of ['Space', 'Enter']) {
          await pressAndCheck(page, 'kpzi-button-group[label="Five"] > kpzi-button', index, key);
        }
      }

      const pointerSelector = 'kpzi-button-group[label="Media"] > kpzi-button';
      const pointerButton = page.locator(pointerSelector).nth(1);
      const beforePointer = await widths(page, pointerSelector);
      const pointerBox = await pointerButton.boundingBox();
      await page.mouse.move(
        pointerBox.x + pointerBox.width / 2,
        pointerBox.y + pointerBox.height / 2,
      );
      await page.mouse.down();
      await page.waitForFunction(
        ({ selector, before }) =>
          document.querySelectorAll(selector)[1].getBoundingClientRect().width > before + 1,
        { selector: pointerSelector, before: beforePointer[1] },
      );
      await page.mouse.move(pointerBox.x - 100, pointerBox.y + pointerBox.height / 2);
      await page.waitForFunction(
        ({ selector, before }) =>
          Math.abs(document.querySelectorAll(selector)[1].getBoundingClientRect().width - before) <
          0.5,
        { selector: pointerSelector, before: beforePointer[1] },
      );
      await page.mouse.move(
        pointerBox.x + pointerBox.width / 2,
        pointerBox.y + pointerBox.height / 2,
      );
      await page.waitForFunction(
        ({ selector, before }) =>
          document.querySelectorAll(selector)[1].getBoundingClientRect().width > before + 1,
        { selector: pointerSelector, before: beforePointer[1] },
      );
      await page.mouse.up();
      await page.waitForFunction(
        ({ selector, before }) =>
          Math.abs(document.querySelectorAll(selector)[1].getBoundingClientRect().width - before) <
          0.5,
        { selector: pointerSelector, before: beforePointer[1] },
      );

      const clicksBeforeLoading = await pointerButton.evaluate((host) =>
        Number(host.dataset.clicks || 0),
      );
      await pointerButton.focus();
      await page.keyboard.down('Space');
      await page.waitForFunction(
        ({ selector, before }) =>
          document.querySelectorAll(selector)[1].getBoundingClientRect().width > before + 1,
        { selector: pointerSelector, before: beforePointer[1] },
      );
      await pointerButton.evaluate((host) => host.setAttribute('loading', ''));
      await page.waitForFunction(
        ({ selector, before }) =>
          Math.abs(document.querySelectorAll(selector)[1].getBoundingClientRect().width - before) <
          0.5,
        { selector: pointerSelector, before: beforePointer[1] },
      );
      await page.keyboard.up('Space');
      assert.equal(
        await pointerButton.evaluate((host) => Number(host.dataset.clicks || 0)),
        clicksBeforeLoading,
      );
      await pointerButton.evaluate((host) => host.removeAttribute('loading'));

      const loading = page.locator('kpzi-button-group[label="Loading"] > kpzi-button').nth(1);
      await loading.focus();
      await page.keyboard.down('Space');
      assert.equal(await loading.evaluate((host) => getComputedStyle(host).flexGrow), '1');
      await page.keyboard.up('Space');
      assert.equal(await loading.evaluate((host) => Number(host.dataset.clicks || 0)), 0);

      const media = page.locator('kpzi-button-group[label="Media"] > kpzi-button');
      await media.nth(0).focus();
      await page.keyboard.press('Tab');
      assert.equal(
        await media.nth(1).evaluate((host) => host.shadowRoot.activeElement?.tagName),
        'BUTTON',
      );
      await page.keyboard.press('Tab');
      assert.equal(
        await media.nth(2).evaluate((host) => host.shadowRoot.activeElement?.tagName),
        'BUTTON',
      );
      const icons = page.locator('kpzi-button-group[label="Icons"] > kpzi-icon-button');
      await page.keyboard.press('Tab');
      assert.equal(
        await icons.nth(0).evaluate((host) => host.shadowRoot.activeElement?.tagName),
        'BUTTON',
      );
      await page.keyboard.press('Tab');
      assert.equal(
        await icons.nth(1).evaluate((host) => host.shadowRoot.activeElement?.tagName),
        'BUTTON',
      );

      const optedOut = page.locator('kpzi-button-group[label="Opted out"] > kpzi-button');
      await optedOut.nth(0).focus();
      await page.keyboard.press('Tab');
      assert.equal(
        await optedOut.nth(2).evaluate((host) => host.shadowRoot.activeElement?.tagName),
        'BUTTON',
      );
      for (const [group, standalone] of [
        ['kpzi-button-group[label="Media"]', '#standalone'],
        ['kpzi-button-group[label="Icons"]', '#standalone-icon'],
      ]) {
        assert.equal(
          await page
            .locator(standalone)
            .evaluate((host) => host.shadowRoot.querySelector('button').hasAttribute('tabindex')),
          false,
        );
        const restored = await page.locator(group).evaluate((host) => {
          const child = host.children[0];
          const button = child.shadowRoot.querySelector('button');
          const inside = button.getAttribute('tabindex');
          document.body.append(child);
          const outside = button.getAttribute('tabindex');
          host.prepend(child);
          return [inside, outside, button.getAttribute('tabindex')];
        });
        assert.deepEqual(restored, ['0', null, '0']);
      }
      await media.nth(1).focus();
      await page.keyboard.down('Space');
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(
              document.querySelectorAll('kpzi-button-group[label="Media"] > kpzi-button')[1],
            ).flexGrow,
          ) > 1.1,
      );
      await page.keyboard.press('Tab');
      assert.equal(
        await media.nth(2).evaluate((host) => host.shadowRoot.activeElement?.tagName),
        'BUTTON',
      );
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(
              document.querySelectorAll('kpzi-button-group[label="Media"] > kpzi-button')[1],
            ).flexGrow,
          ) < 1.01,
      );
      await page.keyboard.up('Space');

      const connected = page.locator('kpzi-button-group[label="Connected"] > kpzi-button').nth(1);
      await connected.focus();
      const connectedGrow = await connected.evaluate((host) => getComputedStyle(host).flexGrow);
      await page.keyboard.down('Space');
      assert.equal(
        await connected.evaluate((host) => getComputedStyle(host).flexGrow),
        connectedGrow,
      );
      await page.keyboard.up('Space');
      assert.equal(await connected.evaluate((host) => Number(host.dataset.clicks || 0)), 1);

      const disabled = page
        .locator('kpzi-button-group[label="Disabled fieldset"] > kpzi-button')
        .nth(1);
      const box = await disabled.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(150);
      assert.equal(await disabled.evaluate((host) => getComputedStyle(host).flexGrow), '1');
      await page.mouse.up();
      assert.equal(await disabled.evaluate((host) => Number(host.dataset.clicks || 0)), 0);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.ok(
        await media.nth(1).evaluate((host) =>
          getComputedStyle(host)
            .transitionDuration.split(',')
            .every((duration) => duration.trim() === '0s'),
        ),
      );
      await pressAndCheck(page, 'kpzi-button-group[label="Media"] > kpzi-button', 1, 'Space');
      await checkPlainHtml(page, name);
      console.log(`${name}: real keyboard, CSS-only fallback, focus and reduced motion passed`);
    } finally {
      await browser.close();
    }
  }
} finally {
  await vite.close();
  await new Promise((resolve) => server.close(resolve));
}
