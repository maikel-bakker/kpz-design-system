import { afterEach, describe, expect, it, vi } from 'vitest';
import { KpziElement, defineElement } from './kpzi-element';
import { bool, oneOf, str } from './props';

const props = {
  variant: oneOf(['primary', 'secondary'] as const, 'secondary'),
  disabled: bool(),
  loadingLabel: str('Loading'),
};

let tagCounter = 0;
/** A fresh tag per test: custom element registrations cannot be undone. */
const nextTag = () => `kpzi-unit-${++tagCounter}`;

/** Defines a test element and returns its class, with every `update` call recorded. */
function defineTestElement(options: Partial<Parameters<typeof KpziElement<typeof props>>[0]> = {}) {
  const calls: string[][] = [];
  class TestElement extends KpziElement({ props, ...options }) {
    constructor() {
      super();
      this.updateAll();
    }
    get root(): ShadowRoot {
      return this.renderRoot;
    }
    protected override update(changed: ReadonlySet<string>): void {
      calls.push([...changed].sort());
    }
  }
  const tag = nextTag();
  defineElement(tag, TestElement);
  const create = () => {
    const element = document.createElement(tag) as TestElement;
    document.body.append(element);
    return element;
  };
  return { TestElement, tag, calls, create };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe('KpziElement()', () => {
  it('derives observedAttributes from the schema in kebab-case', () => {
    const { TestElement } = defineTestElement();
    expect(TestElement.observedAttributes).toEqual(['variant', 'disabled', 'loading-label']);
    expect(TestElement.props).toBe(props);
  });

  it('generates accessors that read normalised attribute values', () => {
    const { create } = defineTestElement();
    const element = create();
    expect(element.variant).toBe('secondary');
    expect(element.disabled).toBe(false);
    expect(element.loadingLabel).toBe('Loading');

    element.setAttribute('variant', 'primary');
    element.setAttribute('disabled', '');
    element.setAttribute('loading-label', 'Saving');
    expect(element.variant).toBe('primary');
    expect(element.disabled).toBe(true);
    expect(element.loadingLabel).toBe('Saving');

    element.setAttribute('variant', 'nonsense');
    expect(element.variant).toBe('secondary');
  });

  it('reflects property writes to attributes, and removes them for false, null and undefined', () => {
    const { create } = defineTestElement();
    const element = create();

    element.variant = 'primary';
    element.disabled = true;
    element.loadingLabel = 'Saving';
    expect(element.getAttribute('variant')).toBe('primary');
    expect(element.getAttribute('disabled')).toBe('');
    expect(element.getAttribute('loading-label')).toBe('Saving');

    element.disabled = false;
    (element as { loadingLabel: string | null }).loadingLabel = null;
    (element as { variant: string | undefined }).variant = undefined;
    expect(element.hasAttribute('disabled')).toBe(false);
    expect(element.hasAttribute('loading-label')).toBe(false);
    expect(element.hasAttribute('variant')).toBe(false);
  });

  it('calls update with every prop on updateAll, then with only the changed prop', () => {
    const { create, calls } = defineTestElement();
    const element = create();
    expect(calls).toEqual([['disabled', 'loadingLabel', 'variant']]);

    element.setAttribute('loading-label', 'Saving');
    expect(calls.at(-1)).toEqual(['loadingLabel']);

    element.disabled = true;
    expect(calls.at(-1)).toEqual(['disabled']);
  });

  it('does not call update when an attribute is set to the value it already has', () => {
    const { create, calls } = defineTestElement();
    const element = create();
    element.setAttribute('variant', 'primary');
    const count = calls.length;
    element.setAttribute('variant', 'primary');
    expect(calls).toHaveLength(count);
  });

  it('ignores attributes outside the schema', () => {
    const { create, calls } = defineTestElement();
    const element = create();
    const count = calls.length;
    element.setAttribute('data-test', 'x');
    element.setAttribute('title', 'x');
    expect(calls).toHaveLength(count);
  });

  it('attaches an open shadow root by default and passes custom shadow options through', () => {
    const open = defineTestElement().create();
    expect(open.shadowRoot).toBe(open.root);
    expect(open.root.mode).toBe('open');

    const closed = defineTestElement({ shadow: { mode: 'closed', delegatesFocus: true } }).create();
    expect(closed.shadowRoot).toBeNull();
    expect(closed.root.mode).toBe('closed');
    expect(closed.root.delegatesFocus).toBe(true);
  });

  it('adopts the styles in order, parsed once and shared by every instance', () => {
    const { create } = defineTestElement({
      styles: [':host { display: block; }', '.a { color: red; }'],
    });
    const first = create();
    const second = create();
    const sheets = first.root.adoptedStyleSheets;
    expect(sheets).toHaveLength(2);
    expect(sheets[0].cssRules[0].cssText).toContain(':host');
    expect(sheets[1].cssRules[0].cssText).toContain('.a');
    expect(second.root.adoptedStyleSheets[0]).toBe(sheets[0]);
    expect(second.root.adoptedStyleSheets[1]).toBe(sheets[1]);
  });

  it('accepts a single style string', () => {
    const element = defineTestElement({ styles: '.a { color: red; }' }).create();
    expect(element.root.adoptedStyleSheets).toHaveLength(1);
  });

  it('adopts nothing when there are no styles', () => {
    const element = defineTestElement().create();
    expect(element.root.adoptedStyleSheets).toHaveLength(0);
    expect(element.root.querySelector('style')).toBeNull();
  });

  it('falls back to <style> elements without constructable stylesheets', () => {
    const { create } = defineTestElement({ styles: ['.a { color: red; }', '.b { color: blue; }'] });
    vi.stubGlobal('CSSStyleSheet', undefined);
    const element = create();
    const styles = [...element.root.querySelectorAll('style')].map((style) => style.textContent);
    expect(styles).toEqual(['.a { color: red; }', '.b { color: blue; }']);
    expect(element.root.adoptedStyleSheets).toHaveLength(0);
  });
});

describe('defineElement()', () => {
  it('registers a tag once and ignores later registrations', () => {
    const tag = nextTag();
    class First extends HTMLElement {}
    class Second extends HTMLElement {}
    defineElement(tag, First);
    expect(() => defineElement(tag, Second)).not.toThrow();
    expect(customElements.get(tag)).toBe(First);
  });
});
