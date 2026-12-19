import { describe, expect, it } from 'vitest';
import tokensCss from '../styles/tokens.css?raw';
import {
  colorIn,
  contrastRatio,
  cssVarFor,
  flattenTokens,
  resolveValue,
  tokens,
  tokensIn,
} from './tokens';

describe('cssVarFor', () => {
  it('follows the naming rules in foundations.md', () => {
    expect(cssVarFor('color.semantic.action-hover')).toBe('--kpzi-color-action-hover');
    expect(cssVarFor('color.primitive.purple-40')).toBe('--kpzi-palette-purple-40');
    expect(cssVarFor('space.4')).toBe('--kpzi-space-4');
    expect(cssVarFor('font.line-height.sm')).toBe('--kpzi-font-line-height-sm');
    expect(cssVarFor('component.button.sm.min-height')).toBe('--kpzi-button-sm-min-height');
  });
});

describe('flattenTokens', () => {
  it('skips metadata and descriptions that are not tokens', () => {
    const flat = flattenTokens({
      $schema: 'x',
      $extensions: { kpzi: { meta: { status: 'draft' } } },
      space: { $description: 'Spacing', 1: { $value: '4px', $type: 'dimension' } },
    });
    expect(flat.map((t) => t.path)).toEqual(['space.1']);
  });

  it('reads the dark value from the kpzi extension', () => {
    const [entry] = flattenTokens({
      color: {
        semantic: {
          canvas: {
            $value: '#fff',
            $type: 'color',
            $extensions: { kpzi: { darkValue: '#000' } },
          },
        },
      },
    });
    expect(entry).toMatchObject({ value: '#fff', darkValue: '#000', type: 'color' });
  });
});

describe('tokens.json', () => {
  it('has a CSS custom property in tokens.css for every token', () => {
    const missing = tokens.filter((t) => !tokensCss.includes(`${t.cssVar}:`)).map((t) => t.cssVar);
    expect(missing).toEqual([]);
  });

  it('gives every semantic colour except transparent a dark value', () => {
    const noDark = tokens
      .filter(
        (t) => t.path.startsWith('color.semantic.') && t.path !== 'color.semantic.transparent',
      )
      .filter((t) => t.darkValue === undefined);
    expect(noDark).toEqual([]);
  });
});

describe('elevation tokens', () => {
  it('emit a box-shadow list of the key and ambient layers', () => {
    expect(tokensCss.replace(/\s+/g, ' ')).toContain(
      '--kpzi-elevation-1: 0px 1px 2px 0px var(--kpzi-color-shadow-key), 0px 1px 3px 1px var(--kpzi-color-shadow-ambient);',
    );
  });

  it('use a shadow colour and a scrim with a value per theme', () => {
    expect(colorIn('color.semantic.shadow-key', 'light')).toBe('#0000004D');
    expect(colorIn('color.semantic.scrim', 'light')).toBe('#00000052');
    expect(colorIn('color.semantic.scrim', 'dark')).toBe('#00000080');
  });
});

describe('resolveValue', () => {
  it('follows references per theme', () => {
    expect(resolveValue('{color.semantic.action}', 'light')).toBe('#6750A4');
    expect(resolveValue('{color.semantic.action}', 'dark')).toBe('#D0BCFF');
    expect(resolveValue('{space.2}')).toBe('8px');
  });

  it('throws on a broken reference', () => {
    expect(() => resolveValue('{color.semantic.nope}')).toThrow(/Unresolved/);
  });
});

describe('contrastRatio', () => {
  it('matches the WCAG extremes', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });

  it('matches the contrast record in foundations.md', () => {
    const ratio = (fg: string, bg: string, theme: 'light' | 'dark') =>
      Number(contrastRatio(colorIn(fg, theme), colorIn(bg, theme)).toFixed(2));
    expect(ratio('color.semantic.on-action', 'color.semantic.action', 'light')).toBe(6.44);
    expect(ratio('color.semantic.on-action', 'color.semantic.action', 'dark')).toBe(7.71);
    expect(ratio('color.semantic.text', 'color.semantic.canvas', 'light')).toBe(16.65);
    expect(ratio('color.semantic.text', 'color.semantic.canvas', 'dark')).toBe(14.35);
  });
});

describe('breakpoints and the page grid', () => {
  const breakpoints = tokensIn('breakpoint').map((t) => String(t.value));

  it('switches the current grid values at every breakpoint, in order', () => {
    const queries = [...tokensCss.matchAll(/^\s*@media \(width >= (\d+px)\)/gm)].map((m) => m[1]);
    expect(queries).toEqual(breakpoints);
    for (const prop of ['columns', 'margin', 'gutter']) {
      expect(tokensCss).toContain(`--kpzi-grid-${prop}: var(--kpzi-grid-compact-${prop});`);
      expect(tokensCss).toContain(`--kpzi-grid-${prop}: var(--kpzi-grid-extra-large-${prop});`);
    }
  });

  // Media queries cannot read custom properties, so page layout repeats the breakpoint literals.
  // This keeps every media query width in src/ on a breakpoint token.
  it('uses only breakpoint values in media query widths', () => {
    const sheets = import.meta.glob<string>('../**/*.css', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const offBreakpoint = Object.entries(sheets).flatMap(([file, css]) =>
      [...css.matchAll(/^\s*@media[^{]*/gm)].flatMap(([query]) =>
        [...query.matchAll(/(\d+(?:\.\d+)?(?:px|rem|em))/g)]
          .map(([, width]) => width)
          .filter((width) => !breakpoints.includes(width))
          .map((width) => `${file}: ${width}`),
      ),
    );
    expect(offBreakpoint).toEqual([]);
  });
});

describe('motion', () => {
  it('has durations from fast to slow, in increasing order', () => {
    const durations = tokensIn('motion.duration');
    expect(durations.map((t) => t.path.replace('motion.duration.', ''))).toEqual([
      'fast',
      'normal',
      'moderate',
      'slow',
    ]);
    const ms = durations.map((t) => parseFloat(String(t.value)));
    expect(ms).toEqual([...ms].sort((a, b) => a - b));
  });

  it('turns every duration to 0ms under reduced motion', () => {
    const reduced = tokensCss.slice(tokensCss.indexOf('prefers-reduced-motion: reduce'));
    for (const t of tokensIn('motion.duration')) {
      expect(reduced).toContain(`${cssVarFor(t.path)}: 0ms;`);
    }
  });

  it('has a standard curve and an enter and exit curve for each emphasis', () => {
    expect(tokensIn('motion.easing').map((t) => t.path.replace('motion.easing.', ''))).toEqual([
      'standard',
      'standard-enter',
      'standard-exit',
      'emphasized-enter',
      'emphasized-exit',
    ]);
  });
});
