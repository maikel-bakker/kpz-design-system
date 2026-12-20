#!/usr/bin/env node
/**
 * Scaffolds a new KPZI component with the full set of files, so every component (and every role
 * agent) starts from the same structure. See "Scaffolding a component" in CONTRIBUTING.md.
 *
 *   npm run new-component -- <name> [--element <tag>] [--dry-run]
 *
 * <name> is kebab-case (`text-field`); it becomes `kpzi-text-field`, `.kpzi-text-field` and
 * `KpziTextField`. --element is the native element the HTML/CSS layer styles (default `div`).
 *
 * The output typechecks, passes the linters and its interaction tests pass as generated. Everything marked TODO is
 * yours to fill in: the real props, anatomy, styles, behaviour, tests and docs.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(`new-component: ${message}`);
  console.error('Usage: npm run new-component -- <name> [--element <tag>] [--dry-run]');
  process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const elementIndex = args.indexOf('--element');
const element = elementIndex >= 0 ? args[elementIndex + 1] : 'div';
const positional = args.filter(
  (arg, i) => !arg.startsWith('--') && !(elementIndex >= 0 && i === elementIndex + 1),
);
const name = positional[0];
if (positional.length > 1) fail(`unexpected arguments: ${positional.slice(1).join(' ')}`);

if (!name) fail('give the component name.');
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name))
  fail(`"${name}" is not kebab-case (for example text-field).`);
if (!element || !/^[a-z][a-z0-9]*$/.test(element))
  fail('--element needs a native tag name, for example input.');

const dir = path.join(root, 'src', 'components', name);
if (existsSync(dir)) fail(`src/components/${name} already exists.`);

const words = name.split('-');
const Pascal = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const camel = Pascal[0].toLowerCase() + Pascal.slice(1);
const CONST = name.toUpperCase().replaceAll('-', '_');
const Title = words.join(' ').replace(/^./, (c) => c.toUpperCase());
const tag = `kpzi-${name}`;
const cls = `kpzi-${name}`;
const Class = `Kpzi${Pascal}`;
const sample = `${Title} content`;

const files = {
  // ---- Layer 1: HTML/CSS ----
  [`${name}.css`]: `/*
 * KPZI ${Title}: HTML/CSS layer.
 *
 * Standalone, class-based styles for a native <${element}>. No JavaScript and no shadow DOM needed:
 *
 *   <${element} class="${cls}">…</${element}>
 *
 * The <${tag}> Web Component renders the same markup in its shadow root and adopts this exact
 * stylesheet, so both look identical.
 *
 * Classes (BEM):
 *   .${cls}                 block; on its own it is the default variant and size
 *   .${cls}--<modifier>     modifiers match the Web Component's attribute values
 *   .${cls}__<element>      inner elements
 * States come from native semantics (:disabled, [aria-invalid='true'], ...), not state classes.
 *
 * Rules:
 * - Only \`--kpzi-${name}-*\` component tokens and semantic \`--kpzi-*\` tokens. No palette primitives.
 * - No shadow-only selectors (:host, ::slotted, :host-context). Those live in kpzi-${name}.css.ts.
 * - No theme-specific CSS: both themes come from the tokens.
 * - Logical properties and values only (padding-inline, inset-inline-start, text-align: start),
 *   so it works right-to-left.
 *
 * TODO: add component tokens to src/tokens/tokens.json (then npm run tokens), and style the anatomy.
 */

.${cls} {
  box-sizing: border-box;
  color: var(--kpzi-color-text);
  font: var(--kpzi-type-body);
}
`,

  // ---- Layer 2: Web Component ----
  [`kpzi-${name}.css.ts`]: `/**
 * Shadow styles for <${tag}>.
 *
 * The visual styles are the HTML/CSS layer in \`${name}.css\`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import ${camel}LayerStyles from './${name}.css?inline';

// TODO: the real variants. Each value is a \`.${cls}--<value>\` modifier in ${name}.css.
export const ${CONST}_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const ${camel}Styles: string = ${camel}LayerStyles;

/** Component-only rules, adopted after the layer. */
export const ${camel}HostStyles = \`
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
\`;
`,

  [`kpzi-${name}.ts`]: `import { KpziElement, oneOf } from '../../core';
import { ${CONST}_VARIANTS, ${camel}HostStyles, ${camel}Styles } from './kpzi-${name}.css';

export type ${Class}Variant = (typeof ${CONST}_VARIANTS)[number];

export const KPZI_${CONST}_DEFAULT_VARIANT: ${Class}Variant = 'default';

/**
 * The public attribute/property API of \`<${tag}>\`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 * TODO: replace the placeholder with the real API agreed in the component proposal.
 */
export const ${camel}Props = {
  /** Placeholder variant. Invalid values fall back to \`default\`. */
  variant: oneOf(${CONST}_VARIANTS, KPZI_${CONST}_DEFAULT_VARIANT),
};

/**
 * \`<${tag}>\`.
 *
 * Visuals come from the HTML/CSS layer (\`${name}.css\`): the inner element carries the same
 * \`.${cls}\` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * TODO: describe purpose, slots, parts and events.
 * @slot - Content.
 * @csspart ${name} - The inner native \`<${element}>\`.
 */
export class ${Class} extends KpziElement({
  props: ${camel}Props,
  styles: [${camel}Styles, ${camel}HostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;

  constructor() {
    super();
    const inner = document.createElement('${element}');
    inner.className = '${cls}';
    inner.setAttribute('part', '${name}');
    inner.append(document.createElement('slot'));
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.updateAll();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    // The same classes plain-HTML users put on a native <${element}> (HTML/CSS layer). The bare
    // block is the default; the explicit default modifier is accepted too, as for Button.
    this.#inner.className = \`${cls} ${cls}--\${this.variant}\`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    '${tag}': ${Class};
  }
}
`,

  'index.ts': `import { defineElement } from '../../core';
import { ${Class} } from './kpzi-${name}';

export { ${Class}, KPZI_${CONST}_DEFAULT_VARIANT } from './kpzi-${name}';
export type { ${Class}Variant } from './kpzi-${name}';
// Re-exported so the declaration output keeps the import that loads the \`<${tag}>\` JSX typings.
export type { ${Class}JsxAttributes } from './jsx';

export const KPZI_${CONST}_TAG = '${tag}';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_${CONST}_TAG, ${Class});
`,

  'jsx.d.ts': `import type { KpziJsxAttributes } from '../../core/react';
import type { ${Class}, ${camel}Props } from './kpzi-${name}';

/** Attribute-level JSX typing for using \`<${tag}>\` directly in TSX. Derived from \`${camel}Props\`. */
export type ${Class}JsxAttributes = KpziJsxAttributes<${Class}, typeof ${camel}Props>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      '${tag}': ${Class}JsxAttributes;
    }
  }
}
`,

  // ---- Layer 3: React ----
  'react.tsx': `import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { ${camel}Props } from './kpzi-${name}';
import type { ${Class} as ${Class}Element } from './kpzi-${name}';

/** Props of the React adapter: derived from \`${camel}Props\`, plus standard HTML attributes and events. */
export type ${Class}Props = KpziReactProps<${Class}Element, typeof ${camel}Props>;

/** Thin React adapter for \`<${tag}>\`. All behaviour lives in the Web Component. */
export const ${Class} = createReactAdapter<${Class}Element, typeof ${camel}Props>('${tag}', ${camel}Props, '${Class}');

// Re-exported so the declaration output keeps the import that loads the \`<${tag}>\` JSX typings.
export type { ${Class}JsxAttributes } from './jsx';
`,

  // ---- Tests ----
  [`kpzi-${name}.object.ts`]: `import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_${CONST}_TAG } from './index';
import type { ${Class}, ${Class}Variant } from './kpzi-${name}';

/**
 * Component object for \`<${tag}>\` (see \`src/testing/kpzi-component-object.ts\` and
 * \`.agents/skills/interaction-testing/SKILL.md\`). Queries and actions only; no assertions.
 *
 * TODO: find by accessible name once the component has one, and add the queries and actions
 * its behaviour needs.
 */
export class ${Class}Object extends KpziComponentObject<${Class}> {
  static readonly tag = KPZI_${CONST}_TAG;

  // ---- Finders ----

  /** Every \`<${tag}>\` inside \`root\`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): ${Class}Object[] {
    return [...root.querySelectorAll<${Class}>(KPZI_${CONST}_TAG)].map((host) => new ${Class}Object(host, options.user));
  }

  /** The one \`<${tag}>\` in \`root\` whose text matches \`text\`. Throws when there is not exactly one. */
  static get(root: ParentNode, text: string | RegExp, options: KpziFindOptions = {}): ${Class}Object {
    return pickOne(${Class}Object.all(root, options), (o) => o.text, text, \`<\${KPZI_${CONST}_TAG}>\`);
  }

  /** Like \`get\`, but waits for the element to appear. */
  static find(root: ParentNode, text: string | RegExp, options: KpziFindOptions = {}): Promise<${Class}Object> {
    return waitForObject(() => ${Class}Object.get(root, text, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: ${Class}, user?: KpziUser): ${Class}Object {
    return new ${Class}Object(host, user);
  }

  // ---- Queries ----

  /** The inner native \`<${element}>\`. */
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.${cls}');
    if (!inner) throw new Error('<${tag}> rendered no inner element.');
    return inner;
  }

  /** Visible text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  get variant(): ${Class}Variant {
    return this.host.variant;
  }

  /**
   * Computed text colour of the inner element: a rendered-output check that the HTML/CSS layer
   * applied. TODO: replace or add a getter for the component's key visual (indicator colour,
   * selected state, placement).
   */
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }

  // TODO: if the host delegates focus to an inner control, override \`focusTarget\` to return
  // it, so \`isFocused\` and \`isFocusVisible\` check the control and not the host.

  // ---- Actions ----
  // TODO: click, keyboard and other user actions, through \`this.user\` only: never
  // \`dispatchEvent\` or \`new KeyboardEvent()\` (ESLint rejects them).
}
`,

  [`${Class}.stories.tsx`]: `import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { ${Class}Variant } from './kpzi-${name}';
import { ${CONST}_VARIANTS } from './kpzi-${name}.css';

interface ${Pascal}Args {
  text: string;
  variant: ${Class}Variant;
}

const meta: Meta<${Pascal}Args> = {
  title: 'Components/${Title}',
  parameters: {
    docs: {
      description: {
        // TODO: one or two sentences on what the component is for.
        component: '\`<${tag}>\`: TODO purpose.',
      },
    },
  },
  argTypes: {
    text: { name: 'slot (text)', control: 'text' },
    variant: { control: 'inline-radio', options: [...${CONST}_VARIANTS] },
  },
  args: {
    text: '${sample}',
    variant: 'default',
  },
};

export default meta;
type Story = StoryObj<${Pascal}Args>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ text, variant }) => <${tag} variant={variant}>{text}</${tag}>,
};

/** The HTML/CSS layer on a plain native element: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => <${element} className="${cls}">${sample}</${element}>,
};

/** Both themes side by side. \`data-kpzi-theme\` scopes a theme to a section. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: ({ text }) => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <${tag}>{text}</${tag}>
          <${element} className="${cls}">{text}</${element}>
        </section>
      ))}
    </div>
  ),
};

// TODO: stories for every variant, size and state, with realistic, long and empty content.
`,

  [`${Class}.interactions.stories.tsx`]: `import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { ${Class}Object } from './kpzi-${name}.object';

/**
 * Interaction tests for \`<${tag}>\`. Each behaviour is exported once per theme (\`inTheme\`). All
 * interaction goes through \`${Class}Object\`. Run them with \`npm run test-storybook\`.
 */
const meta: Meta = {
  title: 'Components/${Title}/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

// ---- Renders ----

const renders: Story = {
  render: () => <${tag}>${sample}</${tag}>,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await ${Class}Object.find(canvasElement, '${sample}', { user: userEvent });
    await step('Renders the HTML/CSS layer class with the default variant', async () => {
      await expect(component.inner.classList.contains('${cls}')).toBe(true);
      await expect(component.variant).toBe('default');
    });
    await step('The HTML/CSS layer applies: the text colour comes from its token', async () => {
      await expect(component.textColor).toBe(tokenColor(component.host, '--kpzi-color-text'));
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

// TODO: one behaviour per block (keyboard, focus, states, form behaviour, announcements), each
// exported for both themes. Every focus or keyboard step asserts where focus is
// (\`component.isFocused\`, \`isFocusVisible\`), and the component's key visual gets a
// computed-style or geometry check.
`,

  // ---- Docs ----
  [`${Pascal}.mdx`]: `import { Meta, Canvas, Controls } from '@storybook/addon-docs/blocks';
import * as ${Pascal}Stories from './${Class}.stories';

<Meta of={${Pascal}Stories} />

# ${Title}

**Status:** Draft. TODO: one paragraph on what \`<${tag}>\` is for, and its three layers (the \`.${cls}\` HTML/CSS classes, the \`<${tag}>\` Web Component and the React adapter).

<Canvas of={${Pascal}Stories.Playground} />

<Controls of={${Pascal}Stories.Playground} />

## When to use

- TODO

## When not to use

- TODO

### Anti-patterns

- TODO

## Anatomy

TODO: a table of parts, elements, whether each is required, and notes.

## Variants

TODO

## States

TODO: every state in both themes.

## Behaviour

TODO: keyboard, focus, form association, announcements.

## Content

TODO: label and content rules, with realistic, long and empty examples.

## Responsive

TODO

## Accessibility

TODO: two or three sentences: role, accessible name, what it announces, and contrast in both themes.

The **[${Title} accessibility](?path=/docs/components-${name}-accessibility--docs)** page has the full record: keyboard and screen-reader behaviour, the WCAG 2.2 mapping with evidence, the contrast record for both themes, consumer responsibilities, the testing record and known gaps.

## HTML/CSS usage

<Canvas of={${Pascal}Stories.HtmlCss} />

\`\`\`html
<${element} class="${cls}">${sample}</${element}>
\`\`\`

## Web Component usage

\`\`\`js
import '@kpzi/design-system/${name}';
\`\`\`

\`\`\`html
<${tag}>${sample}</${tag}>
\`\`\`

## React usage

\`\`\`jsx
import { ${Class} } from '@kpzi/design-system/${name}/react';

<${Class}>${sample}</${Class}>;
\`\`\`

## API

TODO: attributes and properties, slots, CSS parts, events and exports.

## Styling hooks

TODO: the \`--kpzi-${name}-*\` component tokens.

## Light and dark

<Canvas of={${Pascal}Stories.Themes} />

## Known limitations

- TODO

## Related

- TODO

## Open decisions

- TODO: one line per decision, linking its GitHub issue (label \`decision\`, \`component:${name}\`).

## Resolved decisions

- None yet.
`,

  // The accessibility record: how the component works for assistive technology, which WCAG
  // criteria it meets, who owns each one and the evidence. Owned by kpzi-a11y-qa; see
  // "Accessibility pages" in .agents/skills/documentation-template/SKILL.md.
  'Accessibility.mdx': `import { Meta, Canvas } from '@storybook/addon-docs/blocks';
import * as ${Pascal}Stories from './${Class}.stories';

<Meta title="Components/${Title}/Accessibility" />

# ${Title} accessibility

**Target:** WCAG 2.2 level AA. **Last reviewed:** TODO (date, and what the review covered).

TODO: one paragraph on how \`<${tag}>\` works for keyboard, screen-reader, speech-input and low-vision users. For purpose, API and usage, see the [${Title}](?path=/docs/components-${name}--${Pascal.toLowerCase()}) page.

**How to read the evidence.** Interaction tests (through the component object) and axe checks on every ${Title} story run on every pull request, in the light and the dark theme. Rows marked **Manual** are the checklist for the accessibility review. Rows marked **Gap** say what is missing.

## Summary

- **Role.** TODO
- **Name.** TODO
- **States.** TODO
- **Announcements.** TODO

## Keyboard

TODO: a table of Key, Result and Evidence, one row per key, including what changes right-to-left. Link evidence to the interaction story, for example <a href="./?path=/story/components-${name}-interaction-tests--renders-light" target="_top">Renders</a>.

## Screen readers

TODO: a table of Situation, Exposed as and Evidence: the name, role and every state, and each announcement.

## Focus

TODO: where focus goes, the focus ring, and what happens to focus in each state.

## Motion, display modes and text

TODO: reduced motion, forced colours, text resize and spacing, and right-to-left.

## WCAG 2.2 mapping

**Owner** says who makes the criterion hold: **Component** (the component guarantees it), **Shared** (the component provides the means, and you have to use them correctly) or **Consumer** (it depends on your page). Leave out criteria that cannot apply.

TODO: a table of Criterion, Level, Owner, How it is met and Evidence. Evidence is a linked interaction story, an axe rule, the contrast record, **Manual** (with what to check) or **Gap**.

## Contrast record

TODO: every colour pair this component introduces, light theme then dark theme, with ratio and requirement.

## Your responsibilities

- TODO: what consumers must do, including what the plain HTML/CSS layer leaves to them.

## Testing record

TODO: a table of Check, Scope and Status: interaction tests, axe (and any per-story exceptions), screen readers, forced colours and speech input. Record each manual pass as one row, with the date, assistive technology, browser, operating system and result.

## Known gaps

- TODO: claims without evidence, and open decisions that affect accessibility (link their issues).

<Canvas of={${Pascal}Stories.Playground} />
`,
};

// ---- Write ----

const componentsCss = path.join(root, 'src', 'styles', 'components.css');
const importLine = `@import '../components/${name}/${name}.css' layer(kpzi.components);`;

if (dryRun) {
  console.log(`Would create src/components/${name}/:`);
  for (const file of Object.keys(files)) console.log(`  ${file}`);
  console.log(`Would add to src/styles/components.css: ${importLine}`);
  process.exit(0);
}

mkdirSync(dir, { recursive: true });
// Formatted with the project's Prettier config, so the output passes `npm run format-check`.
for (const [file, content] of Object.entries(files)) {
  const filepath = path.join(dir, file);
  const options = (await resolveConfig(filepath)) ?? {};
  writeFileSync(filepath, await format(content, { ...options, filepath }));
}

const css = readFileSync(componentsCss, 'utf8');
if (!css.includes(importLine)) writeFileSync(componentsCss, `${css.trimEnd()}\n${importLine}\n`);

console.log(`Created src/components/${name}/ (${Object.keys(files).length} files) and added it to src/styles/components.css.

Next steps:
  1. Agree purpose, anatomy and API in a component proposal issue, and file open questions as
     \`decision\` issues (label component:${name}).
  2. Add \`component.${name}.*\` tokens to src/tokens/tokens.json (semantic aliases only) and
     run npm run tokens to generate --kpzi-${name}-* in src/styles/tokens.css.
  3. Fill in the TODOs: ${name}.css, the prop schema in kpzi-${name}.ts, the component object,
     stories, interaction tests (both themes), ${Pascal}.mdx and Accessibility.mdx.
  4. When the contract is stable, publish it:
       - vite.lib.config.ts:  '${name}': 'src/components/${name}/index.ts',
                              '${name}-react': 'src/components/${name}/react.tsx',
       - package.json "exports": "./${name}" and "./${name}/react", plus both files in "sideEffects"
       - src/index.ts:        export * from './components/${name}';
  5. Run npm run typecheck, npm run test-storybook and npm run build-storybook, and review
     every story in both themes.`);
