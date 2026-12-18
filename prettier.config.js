// Prettier owns formatting; ESLint and Stylelint own correctness and the KPZI rules.
// The settings match the code style the repository already used.

/** @type {import('prettier').Config} */
export default {
  printWidth: 100,
  singleQuote: true,
  trailingComma: 'all',
  overrides: [
    {
      // Prose keeps its own line breaks.
      files: ['*.md'],
      options: { proseWrap: 'preserve' },
    },
  ],
};
