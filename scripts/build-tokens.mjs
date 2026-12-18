// Generates src/styles/tokens.css from the token source of truth, src/tokens/tokens.json (Design
// Tokens Community Group format). Run `npm run tokens` after changing tokens.json; never edit
// tokens.css by hand. `npm run tokens -- --check` (run in CI) fails when tokens.css is out of date.
//
// Output rules (see "Tokens" in .agents/design-system/foundations.md):
// - Names: --kpzi-<group>-<name>. color.semantic.* drops `semantic`, color.primitive.* becomes
//   `palette`, component.<name>.* drops `component`. Same rules as cssVarFor in
//   src/foundations/tokens.ts.
// - A {reference} becomes var(--kpzi-…), so themes and overrides travel through the alias.
// - A semantic colour with $extensions.kpzi.darkValue becomes light-dark(<light>, <dark>).
// - A typography token becomes -family, -size, -weight and -line-height parts plus a `font`
//   shorthand built from them.
// - A cubicBezier token becomes cubic-bezier(…).
// - A shadow token (one layer or an array of layers) becomes a box-shadow list:
//   `<offsetX> <offsetY> <blur> <spread> <color>, …`.
// - Every literal duration becomes 0ms under prefers-reduced-motion: reduce.
// - A group with `$extensions.kpzi.responsive: "<breakpoint group>"` holds one subgroup per window
//   size class (the first applies from 0, every other one names a token in the breakpoint group).
//   Besides the per-class properties it gets one alias per token name that holds the current
//   class's value, switched with a min-width media query at each breakpoint.
// - A group's $description becomes the comment above its block.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceFile = join(root, 'src/tokens/tokens.json');
const targetFile = join(root, 'src/styles/tokens.css');
const check = process.argv.includes('--check');

const source = JSON.parse(readFileSync(sourceFile, 'utf8'));
const isToken = (node) => typeof node === 'object' && node !== null && '$value' in node;
const isGroup = (node) => typeof node === 'object' && node !== null && !Array.isArray(node);

const errors = [];
const fail = (path, message) => errors.push(`${path}: ${message}`);

function cssVarFor(path) {
  const parts = path.split('.');
  if (parts[0] === 'color' && parts[1] === 'semantic') parts.splice(1, 1);
  else if (parts[0] === 'color' && parts[1] === 'primitive') parts.splice(0, 2, 'palette');
  else if (parts[0] === 'component') parts.shift();
  return `--kpzi-${parts.join('-')}`;
}

// Every token by path, to check references.
const tokens = new Map();
(function collect(group, prefix) {
  for (const [key, node] of Object.entries(group)) {
    if (key.startsWith('$')) continue;
    const path = [...prefix, key].join('.');
    if (isToken(node)) tokens.set(path, node);
    else if (isGroup(node)) collect(node, [...prefix, key]);
    else fail(path, 'is neither a token ($value) nor a group');
  }
})(source, []);

const REFERENCE = /^\{(.+)\}$/;

function literal(value, path) {
  if (typeof value === 'string') {
    const ref = REFERENCE.exec(value)?.[1];
    if (!ref) return /^#[0-9a-f]{3,8}$/i.test(value) ? shortHex(value) : value;
    if (!tokens.has(ref)) fail(path, `unresolved reference {${ref}}`);
    return `var(${cssVarFor(ref)})`;
  }
  if (typeof value === 'number') return String(value);
  fail(path, `unsupported value ${JSON.stringify(value)}`);
  return '';
}

/** Lower-case hex, shortened to #rgb where that is exact (as Stylelint's color-hex-length wants). */
function shortHex(hex) {
  const h = hex.toLowerCase();
  return /^#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3$/.test(h) ? `#${h[1]}${h[3]}${h[5]}` : h;
}

const TYPOGRAPHY_PARTS = [
  ['family', 'fontFamily'],
  ['size', 'fontSize'],
  ['weight', 'fontWeight'],
  ['line-height', 'lineHeight'],
];

const SHADOW_PARTS = ['offsetX', 'offsetY', 'blur', 'spread', 'color'];

/** The declarations for one token. */
function declarations(path, token) {
  const name = cssVarFor(path);
  const value = token.$value;
  const dark = token.$extensions?.kpzi?.darkValue;

  if (token.$type === 'typography' && isGroup(value)) {
    const parts = TYPOGRAPHY_PARTS.map(([suffix, key]) => {
      if (!(key in value)) fail(path, `typography is missing ${key}`);
      return [`${name}-${suffix}`, literal(value[key], path)];
    });
    const [family, size, weight, lineHeight] = parts.map(([part]) => `var(${part})`);
    return [...parts, [name, `${weight} ${size} / ${lineHeight} ${family}`]];
  }
  if (token.$type === 'cubicBezier' && Array.isArray(value)) {
    if (value.length !== 4) fail(path, 'cubicBezier needs four numbers');
    return [[name, `cubic-bezier(${value.join(', ')})`]];
  }
  if (token.$type === 'shadow' && typeof value === 'object' && value !== null) {
    const layers = (Array.isArray(value) ? value : [value]).map((layer) => {
      const missing = SHADOW_PARTS.filter((key) => !(key in layer));
      if (missing.length) fail(path, `shadow layer is missing ${missing.join(', ')}`);
      return SHADOW_PARTS.map((key) => literal(layer[key], path)).join(' ');
    });
    return [[name, layers.join(', ')]];
  }
  if (dark !== undefined) {
    if (token.$type !== 'color') fail(path, 'only colours have a dark value');
    return [[name, `light-dark(${literal(value, path)}, ${literal(dark, path)})`]];
  }
  if (path.startsWith('color.semantic.') && path !== 'color.semantic.transparent') {
    fail(path, 'a semantic colour needs $extensions.kpzi.darkValue');
  }
  return [[name, literal(value, path)]];
}

const WIDTH = 100;

/** A CSS comment, wrapped to the 100-column line width at the given indent. */
function comment(text, indent = 2) {
  const clean = text.replaceAll('*/', '* /');
  if (indent + clean.length + 6 <= WIDTH) return [`/* ${clean} */`];
  const lines = [''];
  for (const word of clean.split(/\s+/)) {
    const last = lines.length - 1;
    if (lines[last] && indent + 3 + lines[last].length + 1 + word.length > WIDTH) lines.push(word);
    else lines[last] = lines[last] ? `${lines[last]} ${word}` : word;
  }
  return ['/*', ...lines.map((line) => ` * ${line}`), ' */'];
}

/**
 * A block per top-level group (per second-level group under `color` and `component`, which hold
 * independent sets). Inside a block, nested groups are separated by a blank line and their
 * $description.
 */
function blocks() {
  const out = [];
  for (const [key, node] of Object.entries(source)) {
    if (key.startsWith('$') || !isGroup(node)) continue;
    if (key === 'color' || key === 'component') {
      for (const [child, sub] of Object.entries(node)) {
        if (!child.startsWith('$') && isGroup(sub)) out.push(block([key, child], sub));
      }
    } else out.push(block([key], node));
  }
  return out;
}

function block(prefix, group) {
  const title = group.$description ?? prefix.join('.');
  const lines = [...comment(title, 4)];
  (function walk(node, path, nested) {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      const childPath = [...path, key];
      if (isToken(child)) {
        for (const [name, value] of declarations(childPath.join('.'), child)) {
          lines.push(`${name}: ${value};`);
        }
      } else if (isGroup(child)) {
        const hasTokens = Object.keys(child).some((k) => !k.startsWith('$'));
        if (!hasTokens) continue;
        if (nested || prefix[0] === 'component') {
          lines.push('');
          if (child.$description) lines.push(...comment(child.$description, 4));
        }
        walk(child, childPath, true);
      }
    }
  })(group, prefix, false);
  return lines;
}

const reducedMotion = [...tokens]
  .filter(([, token]) => token.$type === 'duration' && !REFERENCE.test(String(token.$value)))
  .map(([path]) => `${cssVarFor(path)}: 0ms;`);

/** Aliases and media queries for groups marked `$extensions.kpzi.responsive`. */
function responsive() {
  const base = [];
  const queries = [];
  for (const [key, group] of Object.entries(source)) {
    if (key.startsWith('$') || !isGroup(group)) continue;
    const breakpoints = group.$extensions?.kpzi?.responsive;
    if (breakpoints === undefined) continue;
    const classes = Object.keys(group).filter((k) => !k.startsWith('$'));
    let previous = {};
    classes.forEach((name, index) => {
      const values = {};
      for (const prop of Object.keys(group[name]).filter((k) => !k.startsWith('$'))) {
        values[prop] = `var(${cssVarFor(`${key}.${name}.${prop}`)})`;
      }
      if (index === 0) {
        base.push(...comment(`${key}: the current window size class's values.`, 2));
        for (const [prop, value] of Object.entries(values)) {
          base.push(`--kpzi-${key}-${prop}: ${value};`);
        }
      } else {
        const breakpoint = tokens.get(`${breakpoints}.${name}`);
        if (!breakpoint) fail(`${key}.${name}`, `no breakpoint token ${breakpoints}.${name}`);
        else {
          queries.push({ key, name, width: String(breakpoint.$value), props: Object.keys(values) });
        }
      }
      const missing = Object.keys(previous).filter((prop) => !(prop in values));
      if (missing.length) fail(`${key}.${name}`, `missing ${missing.join(', ')}`);
      previous = values;
    });
  }
  return { base, queries };
}

const { base: responsiveBase, queries: responsiveQueries } = responsive();
const responsiveCss = responsiveQueries
  .map(
    ({ key, name, width, props }) => `@media (width >= ${width}) {
  :root {
${props.map((prop) => `    --kpzi-${key}-${prop}: var(${cssVarFor(`${key}.${name}.${prop}`)});`).join('\n')}
  }
}
`,
  )
  .join('\n');

const header = `/*
 * Karpouzi design tokens as CSS custom properties.
 *
 * GENERATED by scripts/build-tokens.mjs from src/tokens/tokens.json. Do not edit: change
 * tokens.json and run \`npm run tokens\`. CI fails when this file is out of date.
 *
 * Naming: --kpzi-<group>-<name>.
 * Layers:
 *   --kpzi-palette-*   primitives. Never consume these in components.
 *   --kpzi-color-*, --kpzi-space-*, --kpzi-radius-*, --kpzi-type-*, ...   semantic tokens.
 *   --kpzi-<component>-*   component tokens; alias semantic tokens only.
 * Themes override the semantic layer, not primitives or components.
 *
 * Light and dark: every semantic colour is \`light-dark(<light>, <dark>)\`. The browser picks the
 * value from the \`color-scheme\` of the element that uses it, so:
 *   - by default the page follows the operating system (\`color-scheme: light dark\`);
 *   - \`data-kpzi-theme="light"\` or \`"dark"\` on <html> (or on any element, for a scoped section)
 *     forces a theme;
 *   - component tokens and shadow roots need no theme code: the light-dark() value travels
 *     through var() and resolves where it is used.
 * Requires light-dark() support (Chrome/Edge 123, Firefox 120, Safari 17.5).
 *
 * This file is the only global KPZI CSS: custom properties and \`color-scheme\` on :root, and
 * nothing else. It sits in the \`kpzi.tokens\` cascade layer, so an app's own (unlayered)
 * --kpzi-* declarations override it.
 */
`;

const themes = `:root {
  color-scheme: light dark;
}

[data-kpzi-theme='light'] {
  color-scheme: light;
}

[data-kpzi-theme='dark'] {
  color-scheme: dark;
}`;

const body = blocks()
  .map((lines) => lines.map((line) => (line ? `  ${line}` : '')).join('\n'))
  .join('\n\n');

const motionNote = source.motion?.['reduced-motion']?.$description;
const responsiveBody = responsiveBase.map((line) => `  ${line}`).join('\n');
const layered = `${themes}

:root {
${body}${responsiveBody ? `\n\n${responsiveBody}` : ''}
}
${responsiveCss ? `\n${responsiveCss}` : ''}
${comment(motionNote ?? 'Reduced motion: every duration token is 0ms.').join('\n')}
@media (prefers-reduced-motion: reduce) {
  :root {
${reducedMotion.map((line) => `    ${line}`).join('\n')}
  }
}`;

/** Indents every non-empty line by two spaces, for the contents of the layer block. */
const indent = (text) => text.replace(/^(?=.)/gm, '  ');

const css = `${header}
@layer kpzi.tokens {
${indent(layered)}
}
`;

if (errors.length) {
  console.error(`tokens.json has ${errors.length} problem(s):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}

const options = await prettier.resolveConfig(targetFile);
const formatted = await prettier.format(css, { ...options, filepath: targetFile });

if (check) {
  const current = readFileSync(targetFile, 'utf8');
  if (current !== formatted) {
    console.error(
      'src/styles/tokens.css is out of date with src/tokens/tokens.json. Run `npm run tokens`.',
    );
    process.exit(1);
  }
  console.log('src/styles/tokens.css is up to date.');
} else {
  writeFileSync(targetFile, formatted);
  console.log(`generated src/styles/tokens.css (${tokens.size} tokens)`);
}
