import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

/** How much a story may differ: the limits of the config, with those for this story on top. */
export function limitsFor(story, { threshold, maxDiffPixels, limits }) {
  return { threshold, maxDiffPixels, ...limits(story) };
}

/**
 * Compares two PNG buffers.
 *
 * Anti-aliased pixels count too (`includeAA`): both images come from the same browser build in the
 * same container, so a changed edge is a real change, and skipping edges hides thin-line changes.
 *
 * @returns {{ status: 'same' | 'changed', diffPixels: number, reason?: string, diff?: Buffer }}
 */
export function compareImages(baseline, current, { threshold, maxDiffPixels }) {
  if (baseline.equals(current)) return { status: 'same', diffPixels: 0 };

  const before = PNG.sync.read(baseline);
  const after = PNG.sync.read(current);
  if (before.width !== after.width || before.height !== after.height) {
    const size = ({ width, height }) => `${width}×${height}`;
    return {
      status: 'changed',
      diffPixels: Math.abs(after.width * after.height - before.width * before.height),
      reason: `size changed from ${size(before)} to ${size(after)}`,
    };
  }

  const { width, height } = before;
  const diff = new PNG({ width, height });
  const diffPixels = pixelmatch(before.data, after.data, diff.data, width, height, {
    threshold,
    includeAA: true,
  });
  if (diffPixels <= maxDiffPixels) return { status: 'same', diffPixels };
  return { status: 'changed', diffPixels, diff: PNG.sync.write(diff) };
}
