/**
 * Conventional Commits for KPZI. See "Commits" in AGENTS.md.
 * Format: <type>(<scope>): <subject>, e.g. feat(button): add destructive variant
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Lower-case scope: a component name (button), or core, tokens, docs, testing, storybook, ci, deps.
    'scope-case': [2, 'always', 'kebab-case'],
    'body-max-line-length': [1, 'always', 100],
  },
};
