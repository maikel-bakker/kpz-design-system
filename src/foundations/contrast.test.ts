import { describe, expect, it } from 'vitest';
import foundations from '../../.agents/design-system/foundations.md?raw';
import {
  CONTRAST_PAIRS,
  MINIMUM,
  THEMES,
  backgroundIn,
  contrastOf,
  meetsRequirement,
  parseBackground,
  type Requirement,
  type Theme,
} from './contrast';

const key = (p: { fg: string; bg: string; requirement: Requirement }) =>
  `${p.fg} on ${p.bg} (${p.requirement})`;

describe('contrast record', () => {
  for (const theme of THEMES) {
    it(`meets every requirement in the ${theme} theme`, () => {
      const failing = CONTRAST_PAIRS.filter(
        (p) => !p.knownFailure && !meetsRequirement(p, theme),
      ).map((p) => `${key(p)}: ${contrastOf(p, theme).toFixed(2)}:1 < ${MINIMUM[p.requirement]}:1`);
      expect(failing).toEqual([]);
    });
  }

  it('records each pair once', () => {
    const keys = CONTRAST_PAIRS.map(key);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });
});

describe('state layers', () => {
  it('default to the action colour', () => {
    expect(parseBackground('canvas')).toEqual({ surface: 'canvas' });
    expect(parseBackground('canvas+hover')).toEqual({
      surface: 'canvas',
      layer: { color: 'action', state: 'hover' },
    });
    expect(backgroundIn('canvas+action+hover', 'light')).toBe(
      backgroundIn('canvas+hover', 'light'),
    );
  });

  it('can name another colour', () => {
    expect(parseBackground('canvas+danger+pressed')).toEqual({
      surface: 'canvas',
      layer: { color: 'danger', state: 'pressed' },
    });
    for (const theme of THEMES) {
      expect(backgroundIn('canvas+danger+hover', theme)).not.toBe(
        backgroundIn('canvas+hover', theme),
      );
    }
  });

  it('reject anything else', () => {
    expect(() => parseBackground('canvas+danger')).toThrow(/canvas\+danger/);
    expect(() => parseBackground('canvas+danger+text+hover')).toThrow();
  });
});

/**
 * The contrast tables in foundations.md, one row per pair. A row such as
 * "| `action` text on `canvas` / `surface` | 6.28 / 6.44:1 | 4.5:1 pass |" is one foreground, its
 * backgrounds and their ratios in the same order. The requirement comes from the last column.
 */
function documentedPairs(theme: Theme) {
  const heading = theme === 'light' ? 'Light theme:' : 'Dark theme:';
  const start = foundations.indexOf(heading, foundations.indexOf('### Contrast record'));
  if (start < 0) throw new Error(`No "${heading}" table under "### Contrast record"`);
  const lines = foundations
    .slice(start + heading.length)
    .trimStart()
    .split('\n');
  const rows = lines.slice(
    2,
    lines.findIndex((l) => !l.startsWith('|')),
  );

  return rows.flatMap((row) => {
    const [pairCell, ratioCell, requirementCell] = row
      .split('|')
      .slice(1, 4)
      .map((c) => c.trim());
    const [fg, ...bgs] = [...pairCell.matchAll(/`([a-z+-]+)`/g)].map((m) => m[1]);
    const ratios = [...ratioCell.matchAll(/\d+\.\d+/g)].map((m) => Number(m[0]));
    const requirement: Requirement = requirementCell.startsWith('exempt')
      ? 'exempt'
      : requirementCell.includes('4.5:1')
        ? 'text'
        : 'non-text';
    if (bgs.length !== ratios.length) throw new Error(`Backgrounds and ratios differ: ${row}`);
    return bgs.map((bg, i) => ({ fg, bg, requirement, ratio: ratios[i] }));
  });
}

describe('foundations.md contrast tables', () => {
  for (const theme of THEMES) {
    it(`list the same pairs as contrast.ts in the ${theme} theme`, () => {
      expect(documentedPairs(theme).map(key).sort()).toEqual(CONTRAST_PAIRS.map(key).sort());
    });

    it(`record the computed ratios in the ${theme} theme`, () => {
      const wrong = documentedPairs(theme)
        .map((p) => ({ ...p, actual: Number(contrastOf(p, theme).toFixed(2)) }))
        .filter((p) => p.actual !== p.ratio)
        .map((p) => `${key(p)}: documented ${p.ratio}, computed ${p.actual}`);
      expect(wrong).toEqual([]);
    });
  }
});
