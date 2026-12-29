// Visual regression (packages/visual-regression, issue #34). `npm run test-visual` needs Docker and
// a built Storybook (`npm run build-storybook`).

/**
 * Every regular story is checked. Interaction stories (`*.interactions.stories.tsx`) are tests, and
 * most repeat what a regular story shows, so they take part only with `tags: ['visual']`, for a
 * state that no regular story reaches on its own, such as an open dialog. A story whose image
 * cannot be stable leaves with `tags: ['no-visual']` and a comment saying why.
 */
const isChecked = ({ importPath, tags = [] }) =>
  !tags.includes('no-visual') &&
  (!importPath.includes('.interactions.') || tags.includes('visual'));

export default {
  storybook: 'storybook-static',
  baselineDir: 'visual-baselines',
  resultsDir: 'tmp/visual/results',
  stories: isChecked,
  // Stories follow the operating system theme by default, as in vitest.config.ts.
  variants: [
    { name: 'light', colorScheme: 'light' },
    { name: 'dark', colorScheme: 'dark' },
  ],
};
