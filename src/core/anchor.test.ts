import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import {
  anchorPositioningHostStyles,
  anchorPositioningStyles,
  placeOverlay,
  positionAnchor,
  setAnchorPositioningSupport,
} from './anchor';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  setAnchorPositioningSupport(undefined);
});

/** The positioner updates from a ResizeObserver, which delivers before the next paint. */
const nextFrames = async (): Promise<void> => {
  for (let i = 0; i < 2; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
};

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
  it('uses the fallback without anchor names when anchor positioning is unavailable', () => {
    vi.stubGlobal('CSS', { supports: vi.fn(() => false) });
    const { anchor, overlay } = pair();

    const dispose = positionAnchor(anchor, overlay, { placement: 'inline-end-center' });

    expect(anchor.style.getPropertyValue('anchor-name')).toBe('');
    expect(overlay.style.getPropertyValue('position-anchor')).toBe('');
    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(true);
    expect(overlay.classList.contains('kpzi-anchor-placement-inline-end-center')).toBe(true);
    dispose();
    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(false);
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

    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(true);
    expect(overlay.classList.contains(`kpzi-anchor-placement-${placement}`)).toBe(true);
    expect(overlay.style.getPropertyValue('--kpzi-anchor-offset')).toBe('8px');
    expect(anchorPositioningStyles).toContain(`.kpzi-anchor-placement-${placement}`);
  });

  it('restores existing inline properties and attributes when disposed', () => {
    supportAnchors();
    const { anchor, overlay } = pair();
    anchor.style.setProperty('anchor-name', '--existing-anchor');
    overlay.style.setProperty('position-anchor', '--existing-anchor');
    overlay.style.setProperty('--kpzi-anchor-offset', '2px');
    overlay.classList.add('kpzi-anchor-positioned', 'kpzi-anchor-placement-inline-start-end');

    const dispose = positionAnchor(anchor, overlay, { offset: '8px' });
    dispose();
    dispose();

    expect(anchor.style.getPropertyValue('anchor-name')).toBe('--existing-anchor');
    expect(overlay.style.getPropertyValue('position-anchor')).toBe('--existing-anchor');
    expect(overlay.style.getPropertyValue('--kpzi-anchor-offset')).toBe('2px');
    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(true);
    expect(overlay.classList.contains('kpzi-anchor-placement-inline-start-end')).toBe(true);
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
    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(false);
  });
});

const placements = [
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
] as const;
type Placement = (typeof placements)[number];

const OFFSET = 4;
const nativeAnchorPositioning = CSS.supports('anchor-name: --kpzi-test');

/**
 * Real layout in each engine: the overlay's rect against the anchor's, so a rule the browser
 * drops (an invalid selector or `anchor()` value) fails here. Direction is set on the page and,
 * separately, on a section inside an LTR page. The same table runs through the JavaScript fallback
 * (#118), forced on, so it is covered in engines that support anchor positioning natively.
 */
describe.for([
  ['native', true],
  ['fallback', false],
] as const)('positionAnchor() geometry (%s)', ([, native]) => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  // The anchor sits centred with room on every side, so no position-try fallback flips the overlay.
  const layout = async (dir: 'ltr' | 'rtl', scope: 'page' | 'section', placement: Placement) => {
    setAnchorPositioningSupport(native);
    const style = document.createElement('style');
    style.textContent = anchorPositioningStyles;
    const root = document.createElement('div');
    if (scope === 'page') document.documentElement.dir = dir;
    else root.dir = dir;
    const anchor = document.createElement('button');
    anchor.style.cssText =
      'position: fixed; inset-block-start: 120px; inset-inline-start: calc(50vi - 50px); inline-size: 100px; block-size: 30px; margin: 0; padding: 0; border: 0;';
    const overlay = document.createElement('div');
    overlay.popover = 'manual';
    overlay.style.cssText = 'inline-size: 60px; block-size: 20px; padding: 0; border: 0;';
    root.append(anchor, overlay);
    document.body.append(style, root);
    positionAnchor(anchor, overlay, { placement, offset: `${OFFSET}px` });
    overlay.showPopover();
    await nextFrames();
    return { a: anchor.getBoundingClientRect(), o: overlay.getBoundingClientRect() };
  };

  const near = (actual: number, expected: number) => expect(actual).toBeCloseTo(expected, 0);

  for (const scope of ['page', 'section'] as const) {
    for (const dir of ['ltr', 'rtl'] as const) {
      it.for(placements)(
        `places %s against the anchor (${dir} ${scope})`,
        async (placement, ctx) => {
          const [axis, side, align] = placement.split('-') as [string, string, string];
          if (native && !nativeAnchorPositioning) ctx.skip();
          const { a, o } = await layout(dir, scope, placement);
          const start = dir === 'ltr' ? 'left' : 'right';
          const end = dir === 'ltr' ? 'right' : 'left';

          if (axis === 'block') {
            if (side === 'end') near(o.top, a.bottom + OFFSET);
            else near(o.bottom, a.top - OFFSET);
            if (align === 'center') near(o.left + o.width / 2, a.left + a.width / 2);
            else near(o[align === 'start' ? start : end], a[align === 'start' ? start : end]);
          } else {
            // Inline end is right in LTR and left in RTL.
            if ((side === 'end') === (dir === 'ltr')) near(o.left, a.right + OFFSET);
            else near(o.right, a.left - OFFSET);
            if (align === 'center') near(o.top + o.height / 2, a.top + a.height / 2);
            else if (align === 'start') near(o.top, a.top);
            else near(o.bottom, a.bottom);
          }
        },
      );
    }
  }
});

/**
 * A centred overlay whose parent runs in another direction than the page: Firefox misplaces it
 * natively (#156), so the positioner places it. Covers the parents a component can give it.
 */
describe('positionAnchor() centres across directions', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
    document.body.removeAttribute('dir');
  });

  const parents = {
    'an LTR section in an RTL page': () => {
      document.documentElement.dir = 'rtl';
      const section = document.createElement('section');
      section.dir = 'ltr';
      document.body.append(section);
      return section;
    },
    'an LTR section in an RTL body': () => {
      document.body.dir = 'rtl';
      const section = document.createElement('section');
      section.dir = 'ltr';
      document.body.append(section);
      return section;
    },
    'a page with its direction on body': () => {
      document.body.dir = 'rtl';
      return document.body;
    },
    'the shadow root of an RTL host': () => {
      const host = document.createElement('div');
      host.dir = 'rtl';
      document.body.append(host);
      return host.attachShadow({ mode: 'open' });
    },
    'an RTL slot': () => {
      const host = document.createElement('div');
      document.body.append(host);
      host.attachShadow({ mode: 'open' }).innerHTML = '<div dir="rtl"><slot></slot></div>';
      return host;
    },
  };

  it.for(Object.entries(parents))('in %s', async ([, createParent]) => {
    const parent = createParent();
    const style = document.createElement('style');
    style.textContent = anchorPositioningStyles;
    const anchor = document.createElement('button');
    anchor.style.cssText =
      'position: fixed; top: 120px; left: 150px; width: 100px; height: 30px; margin: 0; padding: 0; border: 0;';
    const overlay = document.createElement('div');
    overlay.popover = 'manual';
    overlay.style.cssText = 'width: 60px; height: 20px; padding: 0; border: 0;';
    parent.append(style, anchor, overlay);
    positionAnchor(anchor, overlay, { placement: 'block-end-center', offset: '4px' });
    overlay.showPopover();
    await nextFrames();
    const a = anchor.getBoundingClientRect();
    const o = overlay.getBoundingClientRect();
    expect(o.left + o.width / 2).toBeCloseTo(a.left + a.width / 2, 0);
    expect(o.top).toBeCloseTo(a.bottom + 4, 0);
  });
});

describe('anchorPositioningHostStyles', () => {
  it('scopes every rule to the host', () => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(anchorPositioningHostStyles);
    const selectors = [...sheet.cssRules].map((rule) => (rule as CSSStyleRule).selectorText);
    expect(selectors).toHaveLength(13);
    for (const selector of selectors) expect(selector).toMatch(/^:host\(\.kpzi-anchor-positioned/);
  });

  it('places a host overlay against its anchor', () => {
    if (!CSS.supports('anchor-name: --kpzi-test')) return;
    const anchor = document.createElement('button');
    anchor.style.cssText =
      'position: fixed; inset-block-start: 120px; inset-inline-start: calc(50vi - 50px); inline-size: 100px; block-size: 30px; margin: 0; padding: 0; border: 0;';
    const host = document.createElement('div');
    host.popover = 'manual';
    const shadow = host.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      `${anchorPositioningHostStyles} :host { inline-size: 60px; block-size: 20px; padding: 0; border: 0; }`,
    );
    shadow.adoptedStyleSheets = [sheet];
    document.body.append(anchor, host);
    positionAnchor(anchor, host, { placement: 'block-end-start', offset: '4px' });
    host.showPopover();
    const a = anchor.getBoundingClientRect();
    const o = host.getBoundingClientRect();
    expect(o.top).toBeCloseTo(a.bottom + 4, 0);
    expect(o.left).toBeCloseTo(a.left, 0);
  });
});

describe('placeOverlay()', () => {
  const viewport = { width: 400, height: 300 };
  const size = { inline: 100, block: 50 };
  const anchor = { left: 150, right: 250, top: 100, bottom: 130 };

  it('places on the requested side and alignment when it fits', () => {
    expect(placeOverlay(anchor, size, 'block-end-start', 'ltr', 4, viewport)).toEqual({
      x: 150,
      y: 134,
      fits: true,
    });
    // Inline start is the right edge in RTL.
    expect(placeOverlay(anchor, size, 'block-end-start', 'rtl', 4, viewport)).toEqual({
      x: 150,
      y: 134,
      fits: true,
    });
    expect(placeOverlay(anchor, size, 'inline-end-center', 'rtl', 4, viewport)).toEqual({
      x: 46,
      y: 90,
      fits: true,
    });
  });

  it('flips the block side first, then the inline alignment, then both', () => {
    const low = { left: 150, right: 250, top: 260, bottom: 290 };
    expect(placeOverlay(low, size, 'block-end-start', 'ltr', 4, viewport)).toMatchObject({
      y: 206,
      fits: true,
    });
    const right = { left: 340, right: 390, top: 100, bottom: 130 };
    expect(placeOverlay(right, size, 'block-end-start', 'ltr', 4, viewport)).toMatchObject({
      x: 290,
      y: 134,
      fits: true,
    });
    const corner = { left: 340, right: 390, top: 260, bottom: 290 };
    expect(placeOverlay(corner, size, 'block-end-start', 'ltr', 4, viewport)).toEqual({
      x: 290,
      y: 206,
      fits: true,
    });
  });

  it('shifts and clamps into the viewport when no flip fits', () => {
    const wide = { inline: 380, block: 280 };
    const result = placeOverlay(anchor, wide, 'block-end-start', 'ltr', 4, viewport);
    expect(result.fits).toBe(false);
    // Shifted back only as far as needed: 4px from the inline-end and the bottom edge.
    expect(result.x).toBe(16);
    expect(result.y).toBe(16);
    // Larger than the room minus the margins: centred, never off-screen.
    const huge = { inline: 400, block: 300 };
    expect(placeOverlay(anchor, huge, 'inline-start-end', 'rtl', 4, viewport)).toEqual({
      x: 0,
      y: 0,
      fits: false,
    });
  });
});

/**
 * Reflow (#172): at 320 CSS px wide and at 400 CSS px tall, an overlay too large for any side
 * stays inside the viewport, through the native path and the fallback, in both directions.
 */
describe('positionAnchor() keeps overlays in the viewport', () => {
  afterEach(async () => {
    document.documentElement.removeAttribute('dir');
    await page.viewport(414, 896);
  });

  const cases = [
    {
      name: '320px wide',
      width: 320,
      height: 640,
      overlay: 'inline-size: 300px; block-size: 80px;',
    },
    {
      name: '400px tall',
      width: 1280,
      height: 400,
      overlay: 'inline-size: 200px; block-size: 380px;',
    },
  ];

  for (const native of [true, false]) {
    for (const dir of ['ltr', 'rtl'] as const) {
      it.for(cases)(
        `$name (${native ? 'native' : 'fallback'}, ${dir})`,
        async ({ width, height, overlay: overlaySize }, ctx) => {
          if (native && !nativeAnchorPositioning) ctx.skip();
          await page.viewport(width, height);
          setAnchorPositioningSupport(native);
          document.documentElement.dir = dir;
          const style = document.createElement('style');
          style.textContent = anchorPositioningStyles;
          const anchor = document.createElement('button');
          anchor.style.cssText =
            'position: fixed; inset-block-start: calc(50vb - 15px); inset-inline-start: calc(50vi - 30px); inline-size: 60px; block-size: 30px; margin: 0; padding: 0; border: 0;';
          const overlay = document.createElement('div');
          overlay.popover = 'manual';
          overlay.style.cssText = `${overlaySize} padding: 0; border: 0;`;
          document.body.append(style, anchor, overlay);
          positionAnchor(anchor, overlay, { placement: 'block-end-start', offset: '4px' });
          overlay.showPopover();
          await nextFrames();
          const o = overlay.getBoundingClientRect();
          const view = document.documentElement;
          expect(o.left).toBeGreaterThanOrEqual(-0.5);
          expect(o.top).toBeGreaterThanOrEqual(-0.5);
          expect(o.right).toBeLessThanOrEqual(view.clientWidth + 0.5);
          expect(o.bottom).toBeLessThanOrEqual(view.clientHeight + 0.5);
        },
      );
    }
  }
});
