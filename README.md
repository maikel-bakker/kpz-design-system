# Karpouzi (KPZI) design system

A code-first design system: semantic design tokens, CSS classes for plain HTML, Web Components built on the same styles, and thin React adapters. Light and dark themes are both first-class.

**Storybook and docs:** https://maikel-bakker.github.io/kpz-design-system/

> Status: pre-1.0 and in active development. Expect breaking changes in minor versions until 1.0.

## Install

```bash
npm install @kpzi/design-system
```

## Use

Load the tokens once, at the root of the page. `global.css` includes the tokens, the Noto Sans typeface (`fonts.css`, self-hosted from the package) and base page styles; `tokens.css` is the tokens alone.

The base page styles in `global.css` set the body font, text colour and canvas background from the tokens, `box-sizing: border-box` on every element, `margin: 0` and `min-width: 320px` on `body`, and `font: inherit` on form controls. If your app has its own reset, import `tokens.css` and `fonts.css` instead and add only what you need. Your bundler copies the font files from `dist/fonts/`; a Latin page downloads about 36 KB.

```js
import '@kpzi/design-system/global.css';
```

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

**Themes.** The page follows the operating system's light or dark setting. To force one, set `data-kpzi-theme="light"` or `"dark"` on `<html>` or on a section.

## Package entry points

| Import                                     | Contents                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `@kpzi/design-system`                      | Every component; registers all custom elements                                                                |
| `@kpzi/design-system/button`               | `<kpzi-button>` and its types                                                                                 |
| `@kpzi/design-system/button/react`         | The React adapter for the button                                                                              |
| `@kpzi/design-system/tokens.css`           | Design tokens (CSS custom properties)                                                                         |
| `@kpzi/design-system/fonts.css`            | Noto Sans and Noto Sans Mono, self-hosted (included in `global.css`)                                          |
| `@kpzi/design-system/global.css`           | Tokens, fonts and base page styles                                                                            |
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
