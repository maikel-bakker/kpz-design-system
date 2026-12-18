import { KpziElement, oneOf, str } from '../../core';
import { ICON_SIZES, iconHostStyles, iconStyles } from './kpzi-icon.css';
import { KPZI_ICON_VIEW_BOX, getIcon, onIconRegistered } from './registry';

export type KpziIconSize = (typeof ICON_SIZES)[number];

/** Default size: 24px, the Material Symbols optical size. Use `sm` (18px) inside controls. */
export const KPZI_ICON_DEFAULT_SIZE: KpziIconSize = 'md';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * The public attribute/property API of `<kpzi-icon>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const iconProps = {
  /**
   * Registered icon name, kebab-case (`arrow-back`). Import the icon's module first:
   * `@kpzi/design-system/icons/arrow-back`. Draws nothing until the name is registered.
   */
  name: str(),
  /** `sm` 18px inside controls, `md` 24px standalone (default), `lg` 36px for emphasis. */
  size: oneOf(ICON_SIZES, KPZI_ICON_DEFAULT_SIZE),
  /**
   * Accessible name for an icon that carries meaning on its own (a status icon with no text).
   * Without it the icon is decorative and hidden from assistive technology. An icon inside a
   * labelled control never gets a label: name the control instead.
   */
  label: str(),
};

/**
 * `<kpzi-icon>`: one icon from the KPZI set (Material Symbols Rounded), or one registered by the app.
 *
 * Visuals come from the HTML/CSS layer (`icon.css`): the inner `<svg>` carries the same
 * `.kpzi-icon` classes as a pasted plain-HTML icon and the shadow root adopts that stylesheet.
 * This class adds behaviour only: it looks the name up in the icon registry, applies the size and
 * the `mirror` flag of directional icons, and sets the accessible name.
 *
 * Colour is `currentColor`: the icon takes the text colour around it, in both themes and in
 * forced-colors mode.
 *
 * Decorative by default (`aria-hidden="true"` on the inner `<svg>`). With `label`, the `<svg>`
 * gets `role="img"` and that label as its accessible name.
 *
 * @csspart icon - The inner `<svg>`.
 */
export class KpziIcon extends KpziElement({
  props: iconProps,
  styles: [iconStyles, iconHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #svg: SVGSVGElement;
  readonly #path: SVGPathElement;
  #unsubscribe: (() => void) | undefined;

  constructor() {
    super();
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', KPZI_ICON_VIEW_BOX);
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('part', 'icon');
    const path = document.createElementNS(SVG_NS, 'path');
    svg.append(path);
    this.renderRoot.append(svg);
    this.#svg = svg;
    this.#path = path;
    this.updateAll();
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    // The icon's module may load after the element renders (lazy chunks): redraw when it does.
    this.#unsubscribe ??= onIconRegistered((name) => {
      if (name === this.name) this.update();
    });
    this.update();
  }

  disconnectedCallback(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = undefined;
  }

  // ---- Internals ----

  /** Writes the current state into the inner `<svg>`. Cheap and idempotent, so it ignores `changed`. */
  protected override update(): void {
    const icon = this.name ? getIcon(this.name) : undefined;

    // The same classes plain-HTML users put on a pasted <svg> (HTML/CSS layer, icon.css).
    const classes = ['kpzi-icon', `kpzi-icon--${this.size}`];
    if (icon?.mirror) classes.push('kpzi-icon--mirror');
    this.#svg.setAttribute('class', classes.join(' '));

    if (icon) this.#path.setAttribute('d', icon.path);
    else this.#path.removeAttribute('d');

    const label = this.label;
    if (label) {
      this.#svg.removeAttribute('aria-hidden');
      this.#svg.setAttribute('role', 'img');
      this.#svg.setAttribute('aria-label', label);
    } else {
      this.#svg.setAttribute('aria-hidden', 'true');
      this.#svg.removeAttribute('role');
      this.#svg.removeAttribute('aria-label');
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-icon': KpziIcon;
  }
}
