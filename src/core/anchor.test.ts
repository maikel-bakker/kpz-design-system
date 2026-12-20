import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  anchorPositioningStyles,
  positionAnchor,
  type KpziAnchorAlignment,
  type KpziAnchorPlacement,
} from './anchor';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const supportAnchors = () => {
  vi.stubGlobal('CSS', { supports: vi.fn(() => true) });
};

const pair = () => {
  const anchor = document.createElement('button');
  const overlay = document.createElement('div');
  document.body.append(anchor, overlay);
  return { anchor, overlay };
};

describe('positionAnchor()', () => {
  it('does not mutate the pair when anchor positioning is unavailable', () => {
    vi.stubGlobal('CSS', { supports: vi.fn(() => false) });
    const { anchor, overlay } = pair();

    const dispose = positionAnchor(anchor, overlay);

    expect(anchor.getAttribute('style')).toBeNull();
    expect(overlay.getAttribute('style')).toBeNull();
    expect(overlay.classList.contains('kpzi-anchored')).toBe(false);
    dispose();
  });

  it('assigns a unique dashed anchor name to every pair', () => {
    supportAnchors();
    const first = pair();
    const second = pair();

    positionAnchor(first.anchor, first.overlay);
    positionAnchor(second.anchor, second.overlay);

    const firstName = first.anchor.style.getPropertyValue('anchor-name');
    const secondName = second.anchor.style.getPropertyValue('anchor-name');
    expect(firstName).toMatch(/^--kpzi-anchor-\d+$/);
    expect(secondName).toMatch(/^--kpzi-anchor-\d+$/);
    expect(secondName).not.toBe(firstName);
    expect(first.overlay.style.getPropertyValue('position-anchor')).toBe(firstName);
    expect(second.overlay.style.getPropertyValue('position-anchor')).toBe(secondName);
  });

  it.each([
    'block-end-start',
    'block-end-center',
    'block-end-end',
    'block-start-start',
    'block-start-center',
    'block-start-end',
    'inline-end-start',
    'inline-end-center',
    'inline-end-end',
    'inline-start-start',
    'inline-start-center',
    'inline-start-end',
  ] as const)('maps logical placement %s to the shared placement rule', (placement) => {
    supportAnchors();
    const { anchor, overlay } = pair();

    positionAnchor(anchor, overlay, { placement, offset: '8px' });

    expect(overlay.classList.contains('kpzi-anchored')).toBe(true);
    expect(overlay.classList.contains(`kpzi-anchored--${placement}`)).toBe(true);
    expect(overlay.style.getPropertyValue('--kpzi-anchor-offset')).toBe('8px');
    expect(anchorPositioningStyles).toContain(`.kpzi-anchored--${placement} {`);
  });

  it('restores existing inline properties and attributes when disposed', () => {
    supportAnchors();
    const { anchor, overlay } = pair();
    anchor.style.setProperty('anchor-name', '--existing-anchor');
    overlay.style.setProperty('position-anchor', '--existing-anchor');
    overlay.style.setProperty('--kpzi-anchor-offset', '2px');
    overlay.classList.add('kpzi-anchored', 'kpzi-anchored--inline-start-end');

    const dispose = positionAnchor(anchor, overlay, { offset: '8px' });
    expect([...overlay.classList]).toEqual(['kpzi-anchored', 'kpzi-anchored--block-end-start']);
    dispose();
    dispose();

    expect(anchor.style.getPropertyValue('anchor-name')).toBe('--existing-anchor');
    expect(overlay.style.getPropertyValue('position-anchor')).toBe('--existing-anchor');
    expect(overlay.style.getPropertyValue('--kpzi-anchor-offset')).toBe('2px');
    expect([...overlay.classList]).toEqual(['kpzi-anchored', 'kpzi-anchored--inline-start-end']);
  });

  it('warns and leaves a cross-shadow-tree pair untouched', () => {
    supportAnchors();
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const anchor = document.createElement('button');
    const overlay = document.createElement('div');
    shadow.append(anchor);
    document.body.append(host, overlay);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    positionAnchor(anchor, overlay);

    expect(warn).toHaveBeenCalledWith(
      '[KPZI] Anchor and overlay must be in the same tree scope; cross-shadow-tree anchoring is not supported.',
    );
    expect(anchor.getAttribute('style')).toBeNull();
    expect(overlay.getAttribute('style')).toBeNull();
    expect(overlay.classList.contains('kpzi-anchored')).toBe(false);
  });
});

const PLACEMENTS = [
  'block-end-start',
  'block-end-center',
  'block-end-end',
  'block-start-start',
  'block-start-center',
  'block-start-end',
  'inline-end-start',
  'inline-end-center',
  'inline-end-end',
  'inline-start-start',
  'inline-start-center',
  'inline-start-end',
] as const satisfies readonly KpziAnchorPlacement[];

const nativeAnchorPositioning =
  typeof CSS !== 'undefined' && CSS.supports('anchor-name: --kpzi-anchor-test');

/**
 * Where the overlay should be, in physical pixels, for a placement and direction. The inline
 * start is the left edge left-to-right and the right edge right-to-left; the block axis does not
 * change with direction.
 */
const expectedRect = (
  placement: KpziAnchorPlacement,
  dir: 'ltr' | 'rtl',
  a: DOMRect,
  size: { width: number; height: number },
  gap: number,
): { left: number; top: number } => {
  const [axis, sideEdge, alignment] = placement.split('-') as [
    'block' | 'inline',
    'start' | 'end',
    KpziAnchorAlignment,
  ];
  const rtl = dir === 'rtl';
  const inlineStart = (start: number, end: number) => (rtl ? end : start);

  if (axis === 'block') {
    const top = sideEdge === 'end' ? a.bottom + gap : a.top - gap - size.height;
    const left =
      alignment === 'center'
        ? a.left + a.width / 2 - size.width / 2
        : (alignment === 'start') !== rtl
          ? a.left
          : a.right - size.width;
    return { left, top };
  }

  const toInlineEnd = sideEdge === 'end';
  const left = inlineStart(
    toInlineEnd ? a.right + gap : a.left - gap - size.width,
    toInlineEnd ? a.left - gap - size.width : a.right + gap,
  );
  const top =
    alignment === 'center'
      ? a.top + a.height / 2 - size.height / 2
      : alignment === 'start'
        ? a.top
        : a.bottom - size.height;
  return { left, top };
};

// Without native support the helper is a no-op until the fallback positioner lands:
// https://github.com/maikel-bakker/kpz-design-system/issues/118
describe.skipIf(!nativeAnchorPositioning)('positionAnchor() geometry', () => {
  const size = { width: 60, height: 20 };
  const gap = 4;

  afterEach(() => document.documentElement.removeAttribute('dir'));

  const place = (placement: KpziAnchorPlacement, dir: 'ltr' | 'rtl') => {
    const style = document.createElement('style');
    style.textContent = anchorPositioningStyles;
    // A fixed or top-layer overlay resolves its logical insets against its containing block, the
    // viewport, so direction comes from the root element, as it does in a page.
    document.documentElement.dir = dir;
    const anchor = document.createElement('button');
    const overlay = document.createElement('div');
    // Physical coordinates keep the anchor in the middle of the viewport, with room on every
    // side, so no placement flips.
    Object.assign(anchor.style, {
      position: 'fixed',
      left: `${Math.round(window.innerWidth / 2) - 50}px`,
      top: `${Math.round(window.innerHeight / 2) - 15}px`,
      width: '100px',
      height: '30px',
      padding: '0',
      border: '0',
    });
    Object.assign(overlay.style, {
      width: `${size.width}px`,
      height: `${size.height}px`,
      padding: '0',
      border: '0',
    });
    document.body.append(style, anchor, overlay);
    positionAnchor(anchor, overlay, { placement, offset: `${gap}px` });
    return { anchor: anchor.getBoundingClientRect(), overlay: overlay.getBoundingClientRect() };
  };

  for (const dir of ['ltr', 'rtl'] as const) {
    it.each(PLACEMENTS)(`places %s next to its anchor (${dir})`, (placement) => {
      const { anchor, overlay } = place(placement, dir);
      const expected = expectedRect(placement, dir, anchor, size, gap);

      expect(overlay.width).toBeCloseTo(size.width, 0);
      expect(overlay.height).toBeCloseTo(size.height, 0);
      expect(Math.abs(overlay.left - expected.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(overlay.top - expected.top)).toBeLessThanOrEqual(1);
    });
  }
});
