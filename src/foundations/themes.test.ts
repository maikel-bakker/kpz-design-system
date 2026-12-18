import { afterEach, describe, expect, it } from 'vitest';
import '../components/button';
import componentsCss from '../styles/components.css?inline';
import tokensCss from '../styles/tokens.css?inline';
import { colorIn } from './tokens';

/**
 * Scoped themes: `data-kpzi-theme` on a section, not on `<html>`. Component tokens are declared
 * at `:root`, but `light-dark()` stays unresolved through `var()` and picks its branch from the
 * `color-scheme` of the element that uses it, so a section (and the shadow roots inside it)
 * follows its own theme.
 */

type Theme = 'light' | 'dark';

/** `#RRGGBB` as the `rgb(r, g, b)` string `getComputedStyle` returns. */
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};

const style = document.createElement('style');
style.textContent = `${tokensCss}\n${componentsCss}`;
document.head.append(style);

let section: HTMLElement | undefined;
afterEach(() => {
  section?.remove();
  delete document.documentElement.dataset.kpziTheme;
});

/** A page forced to `page`, with a section forced to `scoped` holding both button layers. */
async function render(page: Theme, scoped: Theme) {
  document.documentElement.dataset.kpziTheme = page;
  section = document.createElement('section');
  section.dataset.kpziTheme = scoped;
  section.innerHTML = `
    <button type="button" class="kpzi-button kpzi-button--primary">Plain</button>
    <kpzi-button variant="primary">Web Component</kpzi-button>
    <p>Text</p>`;
  document.body.append(section);
  await customElements.whenDefined('kpzi-button');
  const host = section.querySelector('kpzi-button')!;
  const inner = host.shadowRoot!.querySelector('button')!;
  return {
    plain: getComputedStyle(section.querySelector('button')!),
    webComponent: getComputedStyle(inner),
    text: getComputedStyle(section.querySelector('p')!),
  };
}

describe('data-kpzi-theme on a section', () => {
  for (const [page, scoped] of [
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const) {
    it(`gives a ${scoped} section on a ${page} page ${scoped} component colours`, async () => {
      const { plain, webComponent } = await render(page, scoped);
      const background = rgb(colorIn('color.semantic.action', scoped));
      const text = rgb(colorIn('color.semantic.on-action', scoped));

      expect(plain.backgroundColor).toBe(background);
      expect(plain.color).toBe(text);
      expect(webComponent.backgroundColor).toBe(background);
      expect(webComponent.color).toBe(text);
    });
  }

  it('leaves the rest of the page in the page theme', async () => {
    await render('light', 'dark');
    document.body.style.color = 'var(--kpzi-color-text)';
    try {
      expect(getComputedStyle(document.body).color).toBe(
        rgb(colorIn('color.semantic.text', 'light')),
      );
    } finally {
      document.body.style.color = '';
    }
  });
});
