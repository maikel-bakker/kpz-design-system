// Visual regression prototype (issue #34). Run `npm run build-storybook` first.
const PILOT = /^\.\/src\/components\/(button|card|dialog)\//;

export default {
  storybook: 'storybook-static',
  baselineDir: 'visual-baselines',
  resultsDir: 'tmp/visual/results',
  // Regular stories only: interaction stories (`*.interactions.stories.tsx`) are tests.
  stories: ({ importPath }) => PILOT.test(importPath) && !importPath.includes('.interactions.'),
  // Stories follow the operating system theme by default, as in vitest.config.ts.
  variants: [
    { name: 'light', colorScheme: 'light' },
    { name: 'dark', colorScheme: 'dark' },
  ],
};
