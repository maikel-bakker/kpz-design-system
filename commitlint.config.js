/**
 * Conventional Commits for KPZI. See "Commits" in AGENTS.md.
 * Format: <type>(<scope>): <subject>, e.g. feat(button): add destructive variant
 */
export default {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes "build(deps): Bump x from 1 to 2" and its subject case can't be configured.
  // Type and scope come from .github/dependabot.yml and are still Conventional Commits.
  ignores: [(message) => /^(build|ci)\(deps(-dev)?\): Bump /.test(message)],
  rules: {
    // Lower-case scope: a component name (button), or core, tokens, docs, testing, storybook, ci, deps.
    'scope-case': [2, 'always', 'kebab-case'],
    'body-max-line-length': [1, 'always', 100],
  },
};
