import { afterEach, describe, expect, it, vi } from 'vitest';
import { anchorPositioningHostStyles, anchorPositioningStyles, positionAnchor } from './anchor';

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
    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(false);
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
const isFirefox = navigator.userAgent.includes('Firefox');

/**
 * Real layout in each engine: the overlay's rect against the anchor's, so a rule the browser
 * drops (an invalid selector or `anchor()` value) fails here. Direction is set on the page and,
 * separately, on a section inside an LTR page. Older engines without anchor positioning are covered
 * by the fallback in #118.
 */
describe.skipIf(!nativeAnchorPositioning)('positionAnchor() geometry', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  // The anchor sits centred with room on every side, so no position-try fallback flips the overlay.
  const layout = (dir: 'ltr' | 'rtl', scope: 'page' | 'section', placement: Placement) => {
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
    return { a: anchor.getBoundingClientRect(), o: overlay.getBoundingClientRect() };
  };

  const near = (actual: number, expected: number) => expect(actual).toBeCloseTo(expected, 0);

  for (const scope of ['page', 'section'] as const) {
    for (const dir of ['ltr', 'rtl'] as const) {
      it.for(placements)(`places %s against the anchor (${dir} ${scope})`, (placement, ctx) => {
        const [axis, side, align] = placement.split('-') as [string, string, string];
        // Firefox misplaces centred overlays whose direction differs from the page's (#156).
        if (isFirefox && scope === 'section' && dir === 'rtl' && align === 'center') ctx.skip();
        const { a, o } = layout(dir, scope, placement);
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
      });
    }
  }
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
