#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { loadConfig } from './config.mjs';
import { renderHtml, renderMarkdown, summarize } from './report.mjs';
import { acceptResults, readReport, runVisual } from './run.mjs';

const USAGE = `Usage:
  storybook-visual compare [options]   Capture the stories and compare them with the baselines
  storybook-visual accept [options]    Make the images of the last run the baselines
  storybook-visual report [options]    Write report.html for the last run, and print a summary in
                                       Markdown

Options:
  --config <file>       Default: visual.config.mjs
  --storybook <source>  URL of a running Storybook, or the folder of a built one
  --platform <name>     Container platform, for example linux/amd64
  --results <folder>    Where to write the current images, diffs and results.json
  --id <story id>       Only this story`;

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      config: { type: 'string' },
      storybook: { type: 'string' },
      platform: { type: 'string' },
      results: { type: 'string' },
      id: { type: 'string' },
      help: { type: 'boolean' },
    },
  });
  const [command = 'compare'] = positionals;
  if (values.help || !['compare', 'accept', 'report'].includes(command)) {
    console.log(USAGE);
    process.exitCode = values.help ? 0 : 2;
    return;
  }

  const config = await loadConfig(values.config, {
    storybook: values.storybook,
    platform: values.platform,
    resultsDir: values.results,
  });

  if (command === 'accept') {
    const accepted = await acceptResults(config, ({ id }) => !values.id || id === values.id);
    const removed = accepted.filter(({ status }) => status === 'removed').length;
    console.log(
      `Accepted ${accepted.length - removed} and deleted ${removed} image(s) in ${config.baselineDir}`,
    );
    return;
  }

  if (command === 'report') {
    const report = await readReport(config);
    if (!report) throw new Error('nothing to report: run a comparison first');
    await writeFile(join(config.resultsDir, 'report.html'), await renderHtml(config, report));
    process.stdout.write(renderMarkdown(report));
    return;
  }

  const report = await runVisual(config, {
    ids: values.id ? [values.id] : undefined,
    onResult: ({ id, variant, status, diffPixels, reason }) => {
      if (status === 'same') return;
      const detail = reason ?? (diffPixels === undefined ? '' : `${diffPixels} pixels differ`);
      console.log(`${status.padEnd(8)}${id} (${variant}) ${detail}`);
    },
  });
  const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;
  const bytes = report.results.reduce((sum, result) => sum + (result.bytes ?? 0), 0);
  console.log(
    `${summarize(report)} Start ${seconds(report.startupMs)}, ` +
      `capture ${seconds(report.captureMs)}, ${(bytes / 1024).toFixed(0)} KB.`,
  );
  // 'new' fails too: a story without a baseline is not checked.
  if (report.results.some(({ status }) => status !== 'same')) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`storybook-visual: ${error.message}`);
  process.exitCode = 2;
});
