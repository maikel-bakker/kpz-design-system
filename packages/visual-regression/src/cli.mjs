#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { loadConfig } from './config.mjs';
import { acceptResults, runVisual } from './run.mjs';

const USAGE = `Usage:
  storybook-visual compare [options]   Capture the stories and compare them with the baselines
  storybook-visual accept [options]    Make the images of the last run the baselines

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
  if (values.help || !['compare', 'accept'].includes(command)) {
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
    const accepted = await acceptResults(config, { id: values.id });
    console.log(`Accepted ${accepted.length} image(s) into ${config.baselineDir}`);
    return;
  }

  if (values.id) config.stories = (story) => story.id === values.id;
  const report = await runVisual(config, {
    onResult: ({ id, variant, status, diffPixels, reason }) => {
      if (status === 'same') return;
      const detail = reason ?? (diffPixels === undefined ? '' : `${diffPixels} pixels differ`);
      console.log(`${status.padEnd(8)}${id} (${variant}) ${detail}`);
    },
  });
  const count = (status) => report.results.filter((result) => result.status === status).length;
  const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;
  const bytes = report.results.reduce((sum, result) => sum + (result.bytes ?? 0), 0);
  console.log(
    `${report.results.length} images: ${count('same')} same, ${count('changed')} changed, ` +
      `${count('new')} new, ${count('error')} failed to render. ` +
      `Start ${seconds(report.startupMs)}, capture ${seconds(report.captureMs)}, ` +
      `${(bytes / 1024).toFixed(0)} KB.`,
  );
  // 'new' fails too: a story without a baseline is not checked.
  if (count('same') !== report.results.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`storybook-visual: ${error.message}`);
  process.exitCode = 2;
});
