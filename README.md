# Karpouzi (KPZI) design system

A code-first design system: semantic design tokens, CSS classes for plain HTML, Web Components built on the same styles, and thin React adapters. Light and dark themes are both first-class.

**Storybook and docs:** https://maikel-bakker.github.io/kpz-design-system/

> Status: pre-1.0 and in active development. Expect breaking changes in minor versions until 1.0.

## Install

```bash
npm install @kpzi/design-system
```

## Use

Load the tokens and the Noto Sans typeface once, at the root of the page:

```js
import '@kpzi/design-system/tokens.css';
import '@kpzi/design-system/fonts.css';
```

`fonts.css` self-hosts Noto Sans from the package; your bundler copies the font files from `dist/fonts/`, and a Latin page downloads about 36 KB. Without it, the system font is used.

KPZI has no global styles. It styles only its own components, and the components don't depend on a page reset. `tokens.css` sets custom properties and `color-scheme` on `:root`, and `fonts.css` declares `@font-face` rules; neither styles an element. The page's font, colours, margins and reset are yours; to use the KPZI look for the page:

```css
:root {
  font: var(--kpzi-type-body);
  color: var(--kpzi-color-text);
  background: var(--kpzi-color-canvas);
}
```

**Cascade layers.** The stylesheets sit in the `kpzi.tokens` and `kpzi.components` layers, so your own styles override KPZI at any specificity. That includes an unlayered reset such as `button { font: inherit }`, which would also override the plain-HTML classes in `components.css`. To keep KPZI above your reset, put the reset in a layer declared before KPZI's: `@layer reset, kpzi;`. The Web Components are unaffected either way: their styles live in the shadow root.

**Web Components.** Importing a component registers its custom element.

```js
import '@kpzi/design-system/button';
```

```html
<kpzi-button variant="primary">Save changes</kpzi-button>
```

**Plain HTML and CSS**, without JavaScript:

```js
import '@kpzi/design-system/components.css';
```

```html
<button class="kpzi-button kpzi-button--primary">Save changes</button>
```

**React** (React 18 or later):

```jsx
import { KpziButton } from '@kpzi/design-system/button/react';

<KpziButton variant="primary" onClick={save}>
  Save changes
</KpziButton>;
```

Form-associated components accept a `form` ID, including when rendered outside the form:
`<KpziTextField form="profile" label="Name" name="name" />`. On the custom element,
reading `form` returns the associated `HTMLFormElement` or `null`; assigning a form ID
updates the `form` attribute. Clearing the ID restores the default ancestor form association.

**Themes.** The page follows the operating system's light or dark setting. To force one, set `data-kpzi-theme="light"` or `"dark"` on `<html>` or on a section.

## Server rendering

Use the plain HTML/CSS layer when users need visible, styled controls in the initial HTML.
Load `tokens.css`, `fonts.css` and `components.css` through your application and render the
native markup shown above. A native submit button can submit its form before JavaScript loads.

The component modules and React adapters can be imported in Node.js. With React 19, an adapter
renders a custom-element tag with its light-DOM children and serialisable attributes. Supply
event handlers and object-valued props in client code. The browser registers the element and
builds its shadow DOM when the component module loads. KPZI generates no declarative shadow DOM.
[React 19 custom-element support](https://react.dev/blog/2024/12/05/react-19#support-for-custom-elements)

Use the same initial props and light-DOM content on the server and client for hydration. In a
framework that separates React Server Components from Client Components, import KPZI React adapters
from a Client Component. The package check exercises `react-dom/server` in Node.js, and the
browser unit suite verifies hydration for the Button adapter.

## Browser support

KPZI supports browsers that Baseline calls [widely available](https://web.dev/baseline): the browserslist query `baseline widely available`, which in December 2026 means Chrome and Edge 125, Firefox 127 and Safari 17.5 (macOS and iOS) or later. The package is built for those browsers.

- Core behaviour uses only widely available web platform features. That includes `light-dark()` for the themes, so older browsers without it get no colours.
- Newer features are progressive enhancements: without them a component still works, with less polish (for example no enter and exit transitions).
- Menus, tooltips and popovers use CSS anchor positioning where the browser supports it, and a JavaScript fallback where it doesn't (Safari 18 and older, Firefox before 147, Chromium before 125; [#118](https://github.com/maikel-bakker/kpz-design-system/issues/118)).
- Every component is tested in Chromium, Firefox and WebKit, in both themes.

The full policy, and how a new feature is checked, is in [foundations](.agents/design-system/foundations.md#browser-support).

## Package entry points

| Import                                     | Contents                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `@kpzi/design-system`                      | Every component; registers all custom elements                                                                |
| `@kpzi/design-system/button`               | `<kpzi-button>` and its types                                                                                 |
| `@kpzi/design-system/button/react`         | The React adapter for the button                                                                              |
| `@kpzi/design-system/icon`                 | `<kpzi-icon>`, its types and the icon registry                                                                |
| `@kpzi/design-system/icon/react`           | The React adapter for the icon                                                                                |
| `@kpzi/design-system/icons/<name>`         | One icon (Material Symbols Rounded); importing it registers it for `<kpzi-icon>`                              |
| `@kpzi/design-system/icons/<name>.svg`     | The same icon as an SVG for plain HTML                                                                        |
| `@kpzi/design-system/tokens.css`           | Design tokens (CSS custom properties)                                                                         |
| `@kpzi/design-system/fonts.css`            | Noto Sans and Noto Sans Mono, self-hosted                                                                     |
| `@kpzi/design-system/components.css`       | The CSS classes for plain HTML (load tokens first)                                                            |
| `@kpzi/design-system/custom-elements.json` | [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest) for editors and tooling |
| `@kpzi/design-system/tokens.json`          | The token source in [DTCG format](https://www.designtokens.org/), for design-token tools                      |

## Contributing

Development, conventions and the agent roles are described in [AGENTS.md](AGENTS.md). Open design decisions are [GitHub issues labelled `decision`](https://github.com/maikel-bakker/kpz-design-system/issues?q=is%3Aissue+is%3Aopen+label%3Adecision).

```bash
npm install
npm run storybook        # docs and specimens at http://localhost:6006
npm run test-storybook   # interaction tests
npm run build            # the npm package, into dist/
```

## License

[MIT](LICENSE)
