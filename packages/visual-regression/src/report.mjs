import { join } from 'node:path';
import { readIfPresent } from './run.mjs';

const LABELS = {
  changed: 'Changed',
  new: 'No baseline yet',
  error: 'Failed to render',
  removed: 'Baseline without a story',
};

/** Results that need attention, in the order someone should look at them. */
const attention = (report) => {
  const order = ['error', 'changed', 'new', 'removed'];
  return report.results
    .filter(({ status }) => status !== 'same')
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
};

const detail = ({ status, diffPixels, reason }) =>
  reason ?? (status === 'changed' ? `${diffPixels} pixels differ` : '');

/** One line for a run, for example `734 images: 730 same, 4 changed.` */
export function summarize(report) {
  const count = (status) => report.results.filter((result) => result.status === status).length;
  const parts = [
    [count('same'), 'same'],
    [count('changed'), 'changed'],
    [count('new'), 'new'],
    [count('error'), 'failed to render'],
    [count('removed'), 'without a story'],
  ].filter(([number], index) => number || index === 0);
  const list = parts.map(([number, label]) => `${number} ${label}`).join(', ');
  return `${report.results.length} images: ${list}.`;
}

// Story names and error messages are free text: keep them inside their table cell, as text.
const cell = (text) =>
  String(text)
    .split('\n')[0]
    .slice(0, 200)
    .replace(/[\\`*_[\]<>|&]/g, (character) => `&#${character.charCodeAt(0)};`);

/** A Markdown summary, for example for a CI job page. */
export function renderMarkdown(report, { limit = 50 } = {}) {
  const items = attention(report);
  const lines = ['## Visual regression', '', summarize(report)];
  if (items.length) {
    lines.push('', '| Story | Variant | Result | Detail |', '| --- | --- | --- | --- |');
    for (const item of items.slice(0, limit)) {
      const story = item.title ? `${item.title} / ${item.name}` : item.id;
      const cells = [story, item.variant, LABELS[item.status], detail(item)];
      lines.push(`| ${cells.map(cell).join(' | ')} |`);
    }
    if (items.length > limit) lines.push('', `And ${items.length - limit} more.`);
  }
  return `${lines.join('\n')}\n`;
}

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/** One HTML file with the images of every result that needs attention, readable without a server. */
export async function renderHtml(config, report) {
  const sections = [];
  for (const item of attention(report)) {
    const file = join(item.id, `${item.variant}.png`);
    const images = [
      ['Baseline', join(config.baselineDir, file)],
      ['Current', join(config.resultsDir, 'current', file)],
      ['Difference', join(config.resultsDir, 'diff', file)],
    ];
    const figures = [];
    for (const [label, path] of images) {
      const image = await readIfPresent(path);
      if (!image) continue;
      const src = `data:image/png;base64,${image.toString('base64')}`;
      const alt = `${label} image, ${escape(item.id)}, ${escape(item.variant)}`;
      figures.push(
        `<figure><figcaption>${label}</figcaption><img loading="lazy" src="${src}" alt="${alt}"></figure>`,
      );
    }
    const story = item.title ? `${item.title} / ${item.name}` : item.id;
    sections.push(`<section>
<h2>${escape(story)} (${escape(item.variant)})</h2>
<p><strong>${LABELS[item.status]}</strong> ${escape(detail(item))}</p>
<div>${figures.join('')}</div>
</section>`);
  }
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Visual regression report</title>
<style>
:root { color-scheme: light dark; font: 16px/1.5 system-ui, sans-serif; }
body { margin: 0 auto; max-width: 1600px; padding: 24px; }
h2 { font-size: 1.125rem; margin-block: 0; }
section { border-block-start: 1px solid GrayText; padding-block: 24px; }
p { white-space: pre-wrap; overflow-wrap: anywhere; }
section div { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); }
figure { margin: 0; }
img { border: 1px solid GrayText; box-sizing: border-box; max-width: 100%; }
</style>
<h1>Visual regression report</h1>
<p>${escape(summarize(report))}</p>
${sections.join('\n')}
</html>
`;
}
