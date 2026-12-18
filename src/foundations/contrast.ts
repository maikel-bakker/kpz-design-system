/**
 * The contrast record: every semantic colour pair KPZI relies on, with the WCAG requirement it
 * must meet. The Colour page renders it, `contrast.test.ts` checks every pair in both themes
 * against its requirement, and checks that the tables in `.agents/design-system/foundations.md`
 * list the same pairs with the same ratios. Add a pair here when a component starts relying on it.
 */
import { colorIn, contrastRatio } from './tokens';

export type Theme = 'light' | 'dark';
export const THEMES: readonly Theme[] = ['light', 'dark'];

/** `text`: 4.5:1 (WCAG 1.4.3). `non-text`: 3:1 (WCAG 1.4.11). `exempt`: disabled controls. */
export type Requirement = 'text' | 'non-text' | 'exempt';

export const MINIMUM: Record<Requirement, number> = { text: 4.5, 'non-text': 3, exempt: 0 };

export interface ContrastPair {
  /** Semantic colour names, without `color.semantic.`. */
  fg: string;
  bg: string;
  requirement: Requirement;
  /**
   * The pair is recorded because it fails, and the system avoids it (the note says how). It is
   * not checked against its minimum.
   */
  knownFailure?: boolean;
  note?: string;
}

const pairs = (
  fg: string,
  bgs: string[],
  requirement: Requirement,
  extra: Partial<ContrastPair> = {},
): ContrastPair[] => bgs.map((bg, i) => ({ fg, bg, requirement, ...(i === 0 ? extra : {}) }));

const SURFACES = ['canvas', 'surface', 'surface-raised', 'surface-overlay'];

export const CONTRAST_PAIRS: ContrastPair[] = [
  ...pairs('text', ['canvas', 'surface-raised', 'surface-overlay'], 'text', { note: 'Body text' }),
  ...pairs('text-muted', ['canvas', 'surface-raised', 'surface-overlay'], 'text', {
    note: 'Secondary text',
  }),
  ...pairs('on-action', ['action', 'action-hover', 'action-active'], 'text', {
    note: 'Primary button at rest, hover and pressed',
  }),
  ...pairs('action', SURFACES, 'text', { note: 'Secondary and tertiary labels' }),
  ...pairs('action', SURFACES, 'non-text', { note: 'Primary button fill boundary' }),
  ...pairs('action-hover', ['action-subtle'], 'text', { note: 'Secondary and tertiary hover' }),
  ...pairs('action-active', ['action-subtle-active'], 'text', {
    note: 'Secondary and tertiary pressed',
  }),
  ...pairs('action', ['action-subtle'], 'text'),
  ...pairs('border-strong', SURFACES, 'non-text', { note: 'Control boundaries' }),
  ...pairs('border-strong', ['action-subtle'], 'non-text', { note: 'Secondary hover border' }),
  ...pairs('border-strong', ['action-subtle-active'], 'non-text', {
    knownFailure: true,
    note: 'Fails, so the pressed secondary border uses action',
  }),
  ...pairs('focus', SURFACES, 'non-text', { note: 'Focus ring' }),
  ...pairs('info', SURFACES, 'text', { note: 'Info text and icons' }),
  ...pairs('on-info', ['info'], 'text', { note: 'Filled info mark' }),
  ...pairs('on-info-subtle', ['info-subtle'], 'text', { note: 'Info message text' }),
  ...pairs('info', ['info-subtle'], 'text', { note: 'Icon or link in a info message' }),
  ...pairs('success', SURFACES, 'text', { note: 'Success text and icons' }),
  ...pairs('on-success', ['success'], 'text', { note: 'Filled success mark' }),
  ...pairs('on-success-subtle', ['success-subtle'], 'text', { note: 'Success message text' }),
  ...pairs('success', ['success-subtle'], 'text', { note: 'Icon or link in a success message' }),
  ...pairs('warning', SURFACES, 'text', { note: 'Warning text and icons' }),
  ...pairs('on-warning', ['warning'], 'text', { note: 'Filled warning mark' }),
  ...pairs('on-warning-subtle', ['warning-subtle'], 'text', { note: 'Warning message text' }),
  ...pairs('warning', ['warning-subtle'], 'text', { note: 'Icon or link in a warning message' }),
  ...pairs('danger', SURFACES, 'text', { note: 'Danger text and icons' }),
  ...pairs('on-danger', ['danger'], 'text', { note: 'Filled danger mark' }),
  ...pairs('on-danger-subtle', ['danger-subtle'], 'text', { note: 'Danger message text' }),
  ...pairs('danger', ['danger-subtle'], 'text', { note: 'Icon or link in a danger message' }),
  ...pairs('text-disabled', ['surface-disabled', 'canvas'], 'exempt', {
    note: 'Disabled controls are exempt (WCAG 1.4.3)',
  }),
];

/** The pair's contrast ratio in one theme. */
export function contrastOf(pair: Pick<ContrastPair, 'fg' | 'bg'>, theme: Theme): number {
  return contrastRatio(
    colorIn(`color.semantic.${pair.fg}`, theme),
    colorIn(`color.semantic.${pair.bg}`, theme),
  );
}

/** Whether the pair meets its requirement in one theme. Exempt pairs always do. */
export function meetsRequirement(pair: ContrastPair, theme: Theme): boolean {
  return contrastOf(pair, theme) >= MINIMUM[pair.requirement];
}
