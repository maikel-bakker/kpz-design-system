// ESLint flat config for KPZI: TypeScript (type-aware), React hooks in the adapters and
// stories, and the Storybook rules for CSF files. CSS is linted by Stylelint
// (`stylelint.config.js`), not here.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import storybook from 'eslint-plugin-storybook';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist/', 'storybook-static/', 'coverage/', 'tmp/', '.claude/', '!.storybook/']),

  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          // Root config files are outside tsconfig.json's `include`; type-check them on their own.
          allowDefaultProject: ['*.config.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      // Type-only imports keep the shipped modules free of accidental side effects.
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
      eqeqeq: ['error', 'smart'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },

  // Plain JavaScript (config files and build scripts): no type information.
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
    rules: { 'no-console': 'off' },
  },

  // React adapters, stories and React unit tests.
  {
    files: ['src/**/*.tsx', '.storybook/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
  },

  // Stories (CSF) and the Storybook config. Stories may log, for example from a demo handler.
  storybook.configs['flat/recommended'],
  {
    files: ['src/**/*.stories.{ts,tsx}'],
    rules: { 'no-console': 'off' },
  },
);
