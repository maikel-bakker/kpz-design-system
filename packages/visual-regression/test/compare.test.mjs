import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { compareImages, limitsFor } from '../src/compare.mjs';

const NEAR_EXACT = { threshold: 0.01, maxDiffPixels: 0 };

/** A white image with one filled rectangle. */
function image({ width = 40, height = 40, x = 10, y = 10, w = 20, h = 1, color = [100, 60, 180] }) {
  const png = new PNG({ width, height });
  png.data.fill(255);
  for (let row = y; row < y + h; row++) {
    for (let column = x; column < x + w; column++) {
      png.data.set(color, (row * width + column) * 4);
    }
  }
  return PNG.sync.write(png);
}

test('equal images are the same', () => {
  assert.equal(compareImages(image({}), image({}), NEAR_EXACT).status, 'same');
});

test('a 1px line that moves by 1px is a change', () => {
  const result = compareImages(image({}), image({ y: 11 }), NEAR_EXACT);
  assert.equal(result.status, 'changed');
  assert.equal(result.diffPixels, 40);
  assert.ok(result.diff);
});

test('a subtle colour change is a change', () => {
  const result = compareImages(
    image({ h: 20 }),
    image({ h: 20, color: [104, 64, 184] }),
    NEAR_EXACT,
  );
  assert.equal(result.status, 'changed');
  assert.equal(result.diffPixels, 400);
});

test('a one-level rounding difference in a colour is tolerated', () => {
  const result = compareImages(
    image({ h: 20 }),
    image({ h: 20, color: [101, 60, 180] }),
    NEAR_EXACT,
  );
  assert.equal(result.status, 'same');
});

test('a different size is a change and names both sizes', () => {
  const result = compareImages(image({}), image({ height: 41 }), NEAR_EXACT);
  assert.equal(result.status, 'changed');
  assert.match(result.reason, /40×40 to 40×41/);
});

test('maxDiffPixels allows that many changed pixels', () => {
  const options = { threshold: 0.01, maxDiffPixels: 40 };
  assert.equal(compareImages(image({}), image({ y: 11 }), options).status, 'same');
});

test('a story can have its own limits, and keeps the others', () => {
  const config = {
    ...NEAR_EXACT,
    limits: ({ tags }) => (tags.includes('noisy') ? { maxDiffPixels: 40 } : {}),
  };
  assert.deepEqual(limitsFor({ tags: ['noisy'] }, config), { threshold: 0.01, maxDiffPixels: 40 });
  assert.deepEqual(limitsFor({ tags: [] }, config), NEAR_EXACT);
});
