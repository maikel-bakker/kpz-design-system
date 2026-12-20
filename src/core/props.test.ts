import { describe, expect, it } from 'vitest';
import { bool, num, oneOf, str, toAttributeName } from './props';

describe('bool()', () => {
  const def = bool();

  it('defaults to false', () => {
    expect(def.kind).toBe('boolean');
    expect(def.default).toBe(false);
  });

  it('reads presence as true, whatever the value', () => {
    expect(def.fromAttribute(null)).toBe(false);
    expect(def.fromAttribute('')).toBe(true);
    expect(def.fromAttribute('false')).toBe(true);
  });

  it('writes true as an empty attribute and false as removal', () => {
    expect(def.toAttribute(true)).toBe('');
    expect(def.toAttribute(false)).toBeNull();
    expect(def.toAttribute(null)).toBeNull();
    expect(def.toAttribute(undefined)).toBeNull();
  });
});

describe('str()', () => {
  it('defaults to an empty string', () => {
    const def = str();
    expect(def.default).toBe('');
    expect(def.fromAttribute(null)).toBe('');
  });

  it('reads an absent or empty attribute as the fallback', () => {
    const def = str('Loading');
    expect(def.default).toBe('Loading');
    expect(def.fromAttribute(null)).toBe('Loading');
    expect(def.fromAttribute('')).toBe('Loading');
    expect(def.fromAttribute('Saving invoice')).toBe('Saving invoice');
  });

  it('removes the attribute for null and undefined instead of writing "undefined"', () => {
    const def = str();
    expect(def.toAttribute(null)).toBeNull();
    expect(def.toAttribute(undefined)).toBeNull();
    expect(def.toAttribute('Edit invoice')).toBe('Edit invoice');
    expect(def.toAttribute('')).toBe('');
  });
});

describe('num()', () => {
  it('reads finite numbers and falls back for absent or invalid values', () => {
    const def = num(null);
    expect(def.kind).toBe('number');
    expect(def.default).toBeNull();
    expect(def.fromAttribute(null)).toBeNull();
    expect(def.fromAttribute('')).toBeNull();
    expect(def.fromAttribute('40')).toBe(40);
    expect(def.fromAttribute('nope')).toBeNull();
    expect(def.fromAttribute('Infinity')).toBeNull();
  });

  it('uses a numeric fallback and serialises numbers', () => {
    const def = num(1);
    expect(def.fromAttribute(null)).toBe(1);
    expect(def.fromAttribute('0.5')).toBe(0.5);
    expect(def.toAttribute(40)).toBe('40');
    expect(def.toAttribute(null)).toBeNull();
    expect(def.toAttribute(undefined)).toBeNull();
  });
});

describe('oneOf()', () => {
  const def = oneOf(['primary', 'secondary', 'tertiary'] as const, 'secondary');

  it('exposes its options and fallback', () => {
    expect(def.kind).toBe('enum');
    expect(def.default).toBe('secondary');
    expect(def.options).toEqual(['primary', 'secondary', 'tertiary']);
  });

  it('reads a listed value as itself', () => {
    expect(def.fromAttribute('primary')).toBe('primary');
    expect(def.fromAttribute('tertiary')).toBe('tertiary');
  });

  it('reads absent, empty, invalid or wrongly cased values as the fallback', () => {
    expect(def.fromAttribute(null)).toBe('secondary');
    expect(def.fromAttribute('')).toBe('secondary');
    expect(def.fromAttribute('danger')).toBe('secondary');
    expect(def.fromAttribute('Primary')).toBe('secondary');
  });

  it('removes the attribute for null and undefined', () => {
    expect(def.toAttribute(null)).toBeNull();
    expect(def.toAttribute(undefined)).toBeNull();
    expect(def.toAttribute('primary')).toBe('primary');
  });
});

describe('toAttributeName()', () => {
  it.each([
    ['variant', 'variant'],
    ['fullWidth', 'full-width'],
    ['loadingLabel', 'loading-label'],
    ['ariaValueNow', 'aria-value-now'],
  ])('%s -> %s', (key, attribute) => {
    expect(toAttributeName(key)).toBe(attribute);
  });
});
