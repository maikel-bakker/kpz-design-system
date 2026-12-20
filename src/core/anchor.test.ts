import { afterEach, describe, expect, it, vi } from 'vitest';
import { anchorPositioningStyles, positionAnchor } from './anchor';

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
  it('falls back to measured, clamped positioning when anchor positioning is unavailable', () => {
    vi.stubGlobal('CSS', { supports: vi.fn(() => false) });
    const { anchor, overlay } = pair();
    Object.defineProperties(window, {
      innerWidth: { configurable: true, value: 1280 },
      innerHeight: { configurable: true, value: 800 },
    });
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 80, 20));
    vi.spyOn(overlay, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 50));

    const dispose = positionAnchor(anchor, overlay);

    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(true);
    expect(Number.parseFloat(overlay.style.left)).toBeGreaterThanOrEqual(4);
    expect(Number.parseFloat(overlay.style.top)).toBeGreaterThanOrEqual(4);
    dispose();
    expect(overlay.classList.contains('kpzi-anchor-positioned')).toBe(false);
  });

  it('clamps an oversized fallback overlay inside the viewport', () => {
    vi.stubGlobal('CSS', { supports: vi.fn(() => false) });
    const { anchor, overlay } = pair();
    Object.defineProperties(window, {
      innerWidth: { configurable: true, value: 320 },
      innerHeight: { configurable: true, value: 400 },
    });
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 40, 20));
    vi.spyOn(overlay, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 2000, 2000));

    positionAnchor(anchor, overlay, { placement: 'block-end-center' });

    expect(Number.parseFloat(overlay.style.left)).toBeGreaterThanOrEqual(4);
    expect(Number.parseFloat(overlay.style.top)).toBeGreaterThanOrEqual(4);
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
