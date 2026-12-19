/**
 * The contrast record: every semantic colour pair KPZI relies on, with the WCAG requirement it
 * must meet. The Colour page renders it, `contrast.test.ts` checks every pair in both themes
 * against its requirement, and checks that the tables in `.agents/design-system/foundations.md`
 * list the same pairs with the same ratios. Add a pair here when a component starts relying on it.
 */
import { colorIn, contrastRatio, token } from './tokens';

export type Theme = 'light' | 'dark';
export const THEMES: readonly Theme[] = ['light', 'dark'];

/** `text`: 4.5:1 (WCAG 1.4.3). `non-text`: 3:1 (WCAG 1.4.11). `exempt`: disabled controls. */
export type Requirement = 'text' | 'non-text' | 'exempt';

export const MINIMUM: Record<Requirement, number> = { text: 4.5, 'non-text': 3, exempt: 0 };

export interface ContrastPair {
  /**
   * Semantic colour names, without `color.semantic.`. A background written `<surface>+hover` or
   * `<surface>+pressed` is that surface under a state layer at the `state-layer.hover` or
   * `state-layer.pressed` opacity: an `action` layer over a surface (what a secondary or tertiary
   * button shows in that state), or the fill's content colour over a filled role
   * (`danger+hover` is `on-danger` over `danger`, the danger button's hover).
   */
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

/** Every surface under a state layer: `canvas+hover`, `surface+hover`, ... */
const layered = (state: 'hover' | 'pressed') => SURFACES.map((s) => `${s}+${state}`);

/** The colour a state layer is mixed from, over a surface. */
export const STATE_LAYER_COLOR = 'action';

/**
 * Filled roles whose state layer is their content colour (the M3 filled-button state layer)
 * instead of `action`: the danger button lays `on-danger` over its `danger` fill.
 */
const FILLED_STATE_LAYER_COLORS: Record<string, string> = { danger: 'on-danger' };

/** The colour of the state layer over `surface`: its content colour if it is a filled role. */
export function stateLayerColor(surface: string): string {
  return FILLED_STATE_LAYER_COLORS[surface] ?? STATE_LAYER_COLOR;
}

/** Splits `surface+hover` into its surface and state; a plain name has no state. */
export function parseBackground(bg: string): { surface: string; state?: 'hover' | 'pressed' } {
  const [surface, state] = bg.split('+');
  return { surface, state: state as 'hover' | 'pressed' | undefined };
}

/** `color` laid over `under` at `opacity`, in sRGB, as `color-mix(in sRGB, …)` renders it. */
function composite(color: string, under: string, opacity: number): string {
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [top, bottom] = [channels(color), channels(under)];
  return `#${top
    .map((c, i) => Math.round(c * opacity + bottom[i] * (1 - opacity)))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** A background's hex value in one theme, with its state layer composited if it has one. */
export function backgroundIn(bg: string, theme: Theme): string {
  const { surface, state } = parseBackground(bg);
  const base = colorIn(`color.semantic.${surface}`, theme);
  if (!state) return base;
  const opacity = Number(token(`state-layer.${state}`).value);
  return composite(colorIn(`color.semantic.${stateLayerColor(surface)}`, theme), base, opacity);
}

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
  ...pairs('action-hover', layered('hover'), 'text', { note: 'Secondary and tertiary hover' }),
  ...pairs('action-active', layered('pressed'), 'text', {
    note: 'Secondary and tertiary pressed',
  }),
  ...pairs('border-strong', SURFACES, 'non-text', { note: 'Control boundaries' }),
  ...pairs('border-strong', layered('hover'), 'non-text', { note: 'Secondary hover border' }),
  ...pairs('action', layered('pressed'), 'non-text', { note: 'Secondary pressed border' }),
  ...pairs('action', layered('hover'), 'non-text', {
    note: 'Selected checkbox box on its hover and focus state layer',
  }),
  ...pairs('border-strong', layered('pressed'), 'non-text', {
    note: 'Unselected checkbox outline on its pressed state layer',
  }),
  ...pairs('text-muted', ['surface-raised+hover', 'surface-raised+pressed'], 'non-text', {
    note: 'Switch handle while off, on its track under the hover, focus and pressed state layer',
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
  ...pairs('on-danger', ['danger'], 'text', { note: 'Filled danger mark; danger button at rest' }),
  ...pairs('on-danger', ['danger+hover', 'danger+pressed'], 'text', {
    note: 'Danger button text on its hover and pressed state layer (on-danger over danger)',
  }),
  ...pairs('danger', SURFACES, 'non-text', { note: 'Danger button fill boundary' }),
  ...pairs('on-danger-subtle', ['danger-subtle'], 'text', { note: 'Danger message text' }),
  ...pairs('danger', ['danger-subtle'], 'text', { note: 'Icon or link in a danger message' }),
  ...pairs('text-disabled', ['surface-disabled', 'canvas'], 'exempt', {
    note: 'Disabled controls are exempt (WCAG 1.4.3)',
  }),
  ...pairs('text', ['surface'], 'text', {
    note: 'Text field value, label and hover outline on surface',
  }),
  ...pairs('text-muted', ['surface'], 'text', {
    note: 'Text field placeholder, helper text and icons on surface',
  }),
  ...pairs(
    'text-muted',
    [
      'canvas+hover',
      'surface+hover',
      'surface-overlay+hover',
      'canvas+pressed',
      'surface+pressed',
      'surface-overlay+pressed',
    ],
    'non-text',
    { note: 'Tertiary and secondary icon button icon on its hover and pressed state layer' },
  ),
  ...pairs('on-action-subtle', ['action-subtle'], 'text', {
    note: 'Text and icons on a tonal container (tonal icon button, selected filter chip)',
  }),
  ...pairs('on-action-subtle', ['action-subtle+hover', 'action-subtle+pressed'], 'text', {
    note: 'Text and icons on a tonal container under the hover and pressed state layer',
  }),
  ...pairs('action', ['action-subtle'], 'non-text', {
    note: 'Selected tonal toggle (action fill) against the unselected tonal container',
  }),
  // The tonal container is quieter than 3:1 against the page, as in M3: the icon or label
  // identifies the control. Recorded so the gap stays visible; never rely on the container alone.
  ...pairs('action-subtle', SURFACES, 'non-text', {
    note: 'Tonal container edge: below 3:1 by design; its content identifies the control',
  }).map((pair) => ({ ...pair, knownFailure: true })),
  ...pairs('text-inverse', ['surface-inverse'], 'text', {
    note: 'Text and icons on an inverse surface (snackbar, plain tooltip)',
  }),
  ...pairs('action-inverse', ['surface-inverse'], 'text', {
    note: 'Action text and icons on an inverse surface (snackbar action)',
  }),
];

/** The pair's contrast ratio in one theme. */
export function contrastOf(pair: Pick<ContrastPair, 'fg' | 'bg'>, theme: Theme): number {
  return contrastRatio(colorIn(`color.semantic.${pair.fg}`, theme), backgroundIn(pair.bg, theme));
}

/** Whether the pair meets its requirement in one theme. Exempt pairs always do. */
export function meetsRequirement(pair: ContrastPair, theme: Theme): boolean {
  return contrastOf(pair, theme) >= MINIMUM[pair.requirement];
}
