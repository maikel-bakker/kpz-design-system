// Stylelint config for KPZI CSS.
//
// On top of `stylelint-config-standard`, the component HTML/CSS layer
// (`src/components/<name>/<name>.css`) is held to the rules in AGENTS.md:
// - BEM classes under the `kpzi-` prefix;
// - tokens only: no palette primitives, no raw colours;
// - no shadow-only selectors (:host, ::slotted, :host-context), because the layer must work
//   without the Web Component;
// - no theme-specific CSS: both themes come from the semantic tokens;
// - no global styles: selectors start from a KPZI class, never a bare element, `*` or `:root`,
//   so loading KPZI changes nothing it doesn't own.
//
// All KPZI source CSS (`src/**/*.css`) uses logical properties and values, so it works
// right-to-left without overrides: no left/right properties, values or 4-value shorthands.
// Width, height, top and bottom stay allowed: they do not change in right-to-left, only in
// vertical writing modes, which KPZI does not support yet.

/** `.kpzi-<block>`, `.kpzi-<block>__<element>`, `.kpzi-<block>--<modifier>`, kebab-case. */
const KPZI_BEM_CLASS =
  /^kpzi-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

const LOGICAL =
  'Use logical properties and values so the CSS works right-to-left (AGENTS.md, "Right-to-left")';

/**
 * A 4-value shorthand sets left and right separately (use the -block and -inline properties); a
 * border-radius with more than one value on either side of the `/` sets corners separately.
 */
const PER_SIDE_SHORTHAND = /^\S+(\s+\S+){3}$/;
const PER_CORNER_RADIUS = /(^|\/)\s*[^\s/]+\s+[^\s/]+/;

/** Values that pin a side: left/right keywords and per-side or per-corner shorthands. */
const PHYSICAL_VALUES = {
  '/^(text-align|float|clear)$/': [/^(left|right)$/],
  '/^(margin|padding|inset|scroll-margin|scroll-padding|border-width|border-style|border-color)$/':
    [PER_SIDE_SHORTHAND],
  'border-radius': [PER_CORNER_RADIUS],
};

const physicalValueMessage = (property, value) =>
  `Unexpected "${property}: ${value}". ${LOGICAL}: start/end, or the -block and -inline properties.`;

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
      // Storybook specimen helpers (.sb-*), loaded by .storybook/preview.ts only.
      files: ['.storybook/specimens.css'],
      rules: {
        'selector-class-pattern': [
          /^sb-[a-z0-9]+(?:-[a-z0-9]+)*$/,
          { message: (selector) => `Expected "${selector}" to use the sb- prefix` },
        ],
      },
    },
    {
      // Logical properties and values in all source CSS (right-to-left). See the header.
      files: ['src/**/*.css'],
      rules: {
        'property-disallowed-list': [
          [
            /^(margin|padding|scroll-margin|scroll-padding)-(left|right)$/,
            /^border-(left|right)(-.+)?$/,
            /^border-(top|bottom)-(left|right)-radius$/,
            /^(left|right)$/,
          ],
          {
            message: (property) =>
              `Unexpected "${property}". ${LOGICAL}: -inline-start/-inline-end, inset-inline-*, border-start-start-radius.`,
          },
        ],
        'declaration-property-value-disallowed-list': [
          PHYSICAL_VALUES,
          { message: (property, value) => physicalValueMessage(property, value) },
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
        // Repeats PHYSICAL_VALUES: an override replaces the rule's options rather than merging them.
        'declaration-property-value-disallowed-list': [
          { ...PHYSICAL_VALUES, '/.*/': [/--kpzi-palette-/] },
          {
            message: (property, value) =>
              /--kpzi-palette-/.test(value)
                ? 'Palette primitives are not consumed in components: use a semantic or component token'
                : physicalValueMessage(property, value),
          },
        ],
        'selector-pseudo-class-disallowed-list': [
          ['host', 'host-context', 'dir', 'root'],
          {
            message: (pc) => {
              if (pc.includes('dir')) {
                return `Unexpected "${pc}": no direction-specific CSS in components; logical properties flip on their own`;
              }
              if (pc.includes('root')) {
                return `Unexpected "${pc}": component styles select only their own .kpzi-* classes`;
              }
              return `Unexpected "${pc}": shadow-only selectors belong in the component's host sheet`;
            },
          },
        ],
        // No global styles: a type selector only inside or on a KPZI class (`.kpzi-x svg`,
        // `button.kpzi-x`), never on its own.
        'selector-max-type': [
          0,
          {
            ignore: ['compounded', 'descendant', 'child', 'next-sibling'],
            message: (selector) =>
              `Unexpected "${selector}": component styles select only their own .kpzi-* classes`,
          },
        ],
        'selector-max-universal': [
          0,
          {
            message: (selector) =>
              `Unexpected "${selector}": component styles select only their own .kpzi-* classes`,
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
          ['data-kpzi-theme', 'dir'],
          {
            message: (name) =>
              name === 'dir'
                ? 'No direction-specific CSS in components: logical properties flip on their own'
                : 'No theme-specific CSS in components: both themes come from the semantic tokens',
          },
        ],
      },
    },
  ],
};
