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

  // Interaction tests drive real input (issue #135). Component objects, interaction stories and
  // the shared test helpers act through user-event (`this.user`, the play function's `userEvent`),
  // which sends the full browser event sequence (pointerdown, mousedown, focus, keydown, keyup,
  // click) and moves focus as a user would. A hand-built `KeyboardEvent` or `MouseEvent` sent with
  // `dispatchEvent` (or Testing Library's `fireEvent`) skips focus and default actions, so a test
  // can pass on a component that no keyboard user can reach: the iteration 3 tabs did, with no tab
  // focusable in any browser. A real exception (an event no user-event action fires, such as the
  // `change` a browser fires on leaving an edited field) gets a disable comment with the reason
  // on the line above, like any other rule.
  {
    files: [
      'src/components/**/*.object.ts',
      'src/components/**/*.interactions.stories.tsx',
      'src/testing/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'NewExpression[callee.name=/^(Keyboard|Mouse|Pointer|Touch|Wheel|Input|Focus|Drag|Composition|Clipboard)Event$/]',
          message:
            'Do not build synthetic input events in interaction tests: drive input through user-event (this.user). See .agents/skills/interaction-testing/SKILL.md, "Real input".',
        },
        {
          selector: 'CallExpression[callee.property.name="dispatchEvent"]',
          message:
            'Do not dispatch events in interaction tests: drive input through user-event (this.user), which also moves focus. See .agents/skills/interaction-testing/SKILL.md, "Real input".',
        },
        {
          selector: 'ImportSpecifier[imported.name="fireEvent"]',
          message:
            'fireEvent sends a single synthetic event without focus or default actions: use user-event (this.user). See .agents/skills/interaction-testing/SKILL.md, "Real input".',
        },
      ],
    },
  },

  // Stories (CSF) and the Storybook config. Stories may log, for example from a demo handler.
  storybook.configs['flat/recommended'],
  {
    files: ['src/**/*.stories.{ts,tsx}'],
    rules: { 'no-console': 'off' },
  },
);
