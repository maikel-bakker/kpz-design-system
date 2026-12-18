// Stylelint config for KPZI CSS.
//
// On top of `stylelint-config-standard`, the component HTML/CSS layer
// (`src/components/<name>/<name>.css`) is held to the rules in AGENTS.md:
// - BEM classes under the `kpzi-` prefix;
// - tokens only: no palette primitives, no raw colours;
// - no shadow-only selectors (:host, ::slotted, :host-context), because the layer must work
//   without the Web Component;
// - no theme-specific CSS: both themes come from the semantic tokens.

/** `.kpzi-<block>`, `.kpzi-<block>__<element>`, `.kpzi-<block>--<modifier>`, kebab-case. */
const KPZI_BEM_CLASS =
  /^kpzi-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['dist/**', 'storybook-static/**', 'coverage/**', 'tmp/**'],
  rules: {
    // Component files order modifiers and states after the block and rely on source order at
    // equal specificity (see the header of button.css), which this rule reports by design.
    'no-descending-specificity': null,
    // Blank lines group related tokens (one size, one state) inside a block.
    'custom-property-empty-line-before': null,
    'import-notation': 'string',
    // `:not(:disabled):not([aria-busy='true'])` is deliberate: the list form
    // `:not(:disabled, [aria-busy='true'])` has lower specificity and would change the cascade.
    'selector-not-notation': 'simple',
    'value-keyword-case': [
      'lower',
      {
        camelCaseSvgKeywords: true,
        // Font family names in custom properties keep their case.
        ignoreProperties: [/^--kpzi-.*font-family/],
      },
    ],
    'selector-class-pattern': [
      KPZI_BEM_CLASS,
      {
        message: (selector) =>
          `Expected "${selector}" to be a KPZI BEM class (.kpzi-<block>__<element>--<modifier>)`,
      },
    ],
    'custom-property-pattern': [
      /^kpzi-[a-z0-9]+(?:-[a-z0-9]+)*$/,
      { message: (name) => `Expected "--${name}" to follow --kpzi-<group>-<name> in kebab-case` },
    ],
  },
  overrides: [
    {
      // `color-scheme` setup and the token declarations are separate `:root` blocks on purpose.
      files: ['src/styles/tokens.css'],
      rules: { 'no-duplicate-selectors': null },
    },
    {
      // Storybook specimen helpers (.sb-*) live next to the global styles.
      files: ['src/styles/global.css'],
      rules: {
        'selector-class-pattern': [
          /^(?:kpzi|sb)-[a-z0-9]+(?:-[a-z0-9]+)*$/,
          { message: (selector) => `Expected "${selector}" to use the kpzi- or sb- prefix` },
        ],
      },
    },
    {
      files: ['src/components/**/*.css'],
      rules: {
        'color-no-hex': true,
        'color-named': 'never',
        'function-disallowed-list': [
          [
            'rgb',
            'rgba',
            'hsl',
            'hsla',
            'hwb',
            'lab',
            'lch',
            'oklab',
            'oklch',
            'color',
            'light-dark',
          ],
          {
            message: (fn) => `Unexpected "${fn}()": use a semantic or component token for colours`,
          },
        ],
        'declaration-property-value-disallowed-list': [
          { '/.*/': [/--kpzi-palette-/] },
          {
            message:
              'Palette primitives are not consumed in components: use a semantic or component token',
          },
        ],
        'selector-pseudo-class-disallowed-list': [
          ['host', 'host-context'],
          {
            message: (pc) =>
              `Unexpected "${pc}": shadow-only selectors belong in the component's host sheet`,
          },
        ],
        'selector-pseudo-element-disallowed-list': [
          ['slotted', 'part'],
          {
            message: (pe) =>
              `Unexpected "${pe}": shadow-only selectors belong in the component's host sheet`,
          },
        ],
        'media-feature-name-disallowed-list': [
          ['prefers-color-scheme'],
          {
            message:
              'No theme-specific CSS in components: both themes come from the semantic tokens',
          },
        ],
        'selector-attribute-name-disallowed-list': [
          ['data-kpzi-theme'],
          {
            message:
              'No theme-specific CSS in components: both themes come from the semantic tokens',
          },
        ],
      },
    },
  ],
};
