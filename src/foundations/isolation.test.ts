import { afterEach, describe, expect, it } from 'vitest';
import '../components/button';
import componentsCss from '../styles/components.css?inline';
import tokensCss from '../styles/tokens.css?inline';

/**
 * No global styles (#63): loading KPZI changes nothing it doesn't own, KPZI components don't
 * depend on a page reset, and an app's own styles override KPZI's cascade layers.
 */

/** Layout and type properties a page reset would touch. Colours are left out: `color-scheme` on
 * :root is the one deliberate global, and it changes the browser's default text colour. */
const PROPERTIES = [
  'box-sizing',
  'margin-block-start',
  'margin-inline-start',
  'padding-block-start',
  'font-family',
  'font-size',
  'line-height',
] as const;

const ELEMENTS = ['p', 'div', 'button', 'input', 'h1'] as const;

const added: Element[] = [];
const add = <T extends Element>(element: T) => {
  added.push(element);
  return element;
};
afterEach(() => {
  for (const element of added.splice(0)) element.remove();
});

function addStyle(css: string) {
  const style = add(document.createElement('style'));
  style.textContent = css;
  document.head.append(style);
}

/** The PROPERTIES of each of ELEMENTS, rendered in a fresh container. */
function snapshot() {
  const container = add(document.createElement('div'));
  container.innerHTML = ELEMENTS.map((tag) => `<${tag}></${tag}>`).join('');
  document.body.append(container);
  const result = Object.fromEntries(
    [...container.children].map((element) => {
      const style = getComputedStyle(element);
      return [
        element.tagName,
        Object.fromEntries(PROPERTIES.map((p) => [p, style.getPropertyValue(p)])),
      ];
    }),
  );
  container.remove();
  return result;
}

async function webComponentButton() {
  const host = add(document.createElement('kpzi-button'));
  host.textContent = 'Save';
  document.body.append(host);
  await customElements.whenDefined('kpzi-button');
  return getComputedStyle(host.shadowRoot!.querySelector('button')!);
}

describe('no global styles', () => {
  it('leaves elements KPZI does not own at the browser defaults', () => {
    const before = snapshot();
    addStyle(`${tokensCss}\n${componentsCss}`);
    expect(snapshot()).toEqual(before);
  });

  it('keeps the Web Component styled under a hostile page reset', async () => {
    addStyle(tokensCss);
    const expected = await webComponentButton();
    const values = Object.fromEntries(PROPERTIES.map((p) => [p, expected.getPropertyValue(p)]));
    added.pop()?.remove();

    addStyle(`
      * { box-sizing: content-box; }
      button { margin: 20px; padding: 20px; font: 30px/3 serif; }`);
    const reset = await webComponentButton();
    expect(Object.fromEntries(PROPERTIES.map((p) => [p, reset.getPropertyValue(p)]))).toEqual(
      values,
    );
    expect(values['box-sizing']).toBe('border-box');
  });
});

describe('cascade layers', () => {
  it('lets an app override a component class at equal specificity', () => {
    addStyle(`${tokensCss}\n${componentsCss}\n.kpzi-button { border-radius: 3px; }`);
    const button = add(document.createElement('button'));
    button.className = 'kpzi-button';
    document.body.append(button);
    expect(getComputedStyle(button).borderTopLeftRadius).toBe('3px');
  });

  it('lets an app override a token on :root', () => {
    addStyle(`${tokensCss}\n:root { --kpzi-space-4: 13px; }`);
    expect(
      getComputedStyle(document.documentElement).getPropertyValue('--kpzi-space-4').trim(),
    ).toBe('13px');
  });
});
