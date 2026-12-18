/**
 * Reads the token source of truth (`src/tokens/tokens.json`, Design Tokens Community Group format)
 * for the Foundations pages in Storybook, so the pages show the real token names, values and
 * descriptions and cannot drift from them. Docs-only: not part of the npm package (excluded in
 * `tsconfig.build.json`). `scripts/build-tokens.mjs` generates `tokens.css` with the same naming.
 */
import tokenSource from '../tokens/tokens.json';

export interface TokenEntry {
  /** Dot path in tokens.json, for example `color.semantic.action`. */
  path: string;
  /** The CSS custom property, for example `--kpzi-color-action`. */
  cssVar: string;
  type?: string;
  /** Raw `$value`, possibly a `{reference}`. Light value for semantic colours. */
  value: unknown;
  /** Raw dark value (`$extensions.kpzi.darkValue`), for semantic colours. */
  darkValue?: unknown;
  description?: string;
}

type TokenNode = Record<string, unknown>;

const isToken = (node: unknown): node is TokenNode =>
  typeof node === 'object' && node !== null && '$value' in node;

/** The `kpzi` vendor extension of a token, where the dark value and M3 roles live. */
function kpziExtension(node: TokenNode): Record<string, unknown> {
  const extensions = node.$extensions as { kpzi?: Record<string, unknown> } | undefined;
  return extensions?.kpzi ?? {};
}

/**
 * The CSS custom property for a token path, following the naming rules in foundations.md:
 * `--kpzi-<group>-<name>`, `color.semantic.*` drops `semantic`, `color.primitive.*` becomes
 * `palette`, and `component.<name>.*` drops `component`.
 */
export function cssVarFor(path: string): string {
  const parts = path.split('.');
  if (parts[0] === 'color' && parts[1] === 'semantic') parts.splice(1, 1);
  else if (parts[0] === 'color' && parts[1] === 'primitive') parts.splice(0, 2, 'palette');
  else if (parts[0] === 'component') parts.shift();
  return `--kpzi-${parts.join('-')}`;
}

/** Every token in a token tree, depth first, in source order. Keys starting with `$` are metadata. */
export function flattenTokens(tree: TokenNode, prefix: string[] = []): TokenEntry[] {
  const entries: TokenEntry[] = [];
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$')) continue;
    const path = [...prefix, key];
    if (isToken(node)) {
      entries.push({
        path: path.join('.'),
        cssVar: cssVarFor(path.join('.')),
        type: typeof node.$type === 'string' ? node.$type : undefined,
        value: node.$value,
        darkValue: kpziExtension(node).darkValue,
        description: typeof node.$description === 'string' ? node.$description : undefined,
      });
    } else if (typeof node === 'object' && node !== null) {
      entries.push(...flattenTokens(node as TokenNode, path));
    }
  }
  return entries;
}

export const tokens: TokenEntry[] = flattenTokens(tokenSource);
const byPath = new Map(tokens.map((token) => [token.path, token]));

/** All tokens under a path prefix, for example `space` or `color.semantic`. */
export function tokensIn(prefix: string): TokenEntry[] {
  return tokens.filter((token) => token.path.startsWith(`${prefix}.`));
}

export function token(path: string): TokenEntry {
  const entry = byPath.get(path);
  if (!entry) throw new Error(`Unknown token: ${path}`);
  return entry;
}

const REFERENCE = /^\{(.+)\}$/;

/** The reference path of a `{reference}` value, or undefined for a literal value. */
export function referenceOf(value: unknown): string | undefined {
  return typeof value === 'string' ? REFERENCE.exec(value)?.[1] : undefined;
}

/**
 * Follows `{references}` to a literal value. Semantic colours resolve per theme; a reference to a
 * theme-independent token resolves to its only value.
 */
export function resolveValue(
  value: unknown,
  theme: 'light' | 'dark' = 'light',
  lookup = byPath,
): unknown {
  const ref = referenceOf(value);
  if (!ref) return value;
  const target = lookup.get(ref);
  if (!target) throw new Error(`Unresolved token reference: ${ref}`);
  const next = theme === 'dark' && target.darkValue !== undefined ? target.darkValue : target.value;
  return resolveValue(next, theme, lookup);
}

/** A semantic colour's hex value in one theme. */
export function colorIn(path: string, theme: 'light' | 'dark'): string {
  const entry = token(path);
  const raw = theme === 'dark' && entry.darkValue !== undefined ? entry.darkValue : entry.value;
  return String(resolveValue(raw, theme));
}

/** WCAG 2.x relative luminance of a `#rgb` or `#rrggbb` colour. */
export function relativeLuminance(hex: string): number {
  let digits = hex.replace('#', '');
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join('');
  if (!/^[0-9a-f]{6}$/i.test(digits)) throw new Error(`Not a hex colour: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const channel = parseInt(digits.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two hex colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
