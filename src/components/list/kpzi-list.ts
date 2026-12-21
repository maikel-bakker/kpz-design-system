import { KpziElement, oneOf, str } from '../../core';
import { LIST_VARIANTS, listHostStyles, listStyles } from './kpzi-list.css';

export type KpziListVariant = (typeof LIST_VARIANTS)[number];

export const KPZI_LIST_DEFAULT_VARIANT: KpziListVariant = 'default';

/**
 * The public attribute/property API of `<kpzi-list>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 * TODO: replace the placeholder with the real API agreed in the component proposal.
 */
export const listProps = {
  /** Whether rows are separated by dividers. */
  variant: oneOf(LIST_VARIANTS, KPZI_LIST_DEFAULT_VARIANT),
  /** Accessible name for the list. Prefer a visible heading when possible. */
  label: str(),
  /** Default line count for item content: one, two or three. */
  lines: oneOf(['1', '2', '3'] as const, '1'),
};

/**
 * `<kpzi-list>`.
 *
 * Visuals come from the HTML/CSS layer (`list.css`): the inner element carries the same
 * `.kpzi-list` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * A vertical list of related items. Children are native `<li>` elements or `<kpzi-list-item>`.
 * The list is not a composite widget: focus stays on native links, buttons and controls.
 *
 * @slot - List items and optional subheaders.
 * @attr label - Accessible name for the inner list.
 * @attr lines - Default one-, two- or three-line density for child items.
 * @slot - Content.
 * @csspart list - The inner native `<ul>`.
 */
export class KpziList extends KpziElement({
  props: listProps,
  styles: [listStyles, listHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;

  constructor() {
    super();
    const inner = document.createElement('div');
    inner.className = 'kpzi-list';
    inner.setAttribute('part', 'list');
    inner.append(document.createElement('slot'));
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.updateAll();
  }

  connectedCallback(): void {
    this.setAttribute('role', 'list');
    if (this.label) this.setAttribute('aria-label', this.label);
    else this.removeAttribute('aria-label');
    this.update();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    // The same classes plain-HTML users put on a native <ul> (HTML/CSS layer). The bare
    // block is the default; the explicit default modifier is accepted too, as for Button.
    this.#inner.className = `kpzi-list kpzi-list--${this.variant}`;
    if (this.isConnected) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }
    this.#inner.dataset.lines = this.lines;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-list': KpziList;
  }
}
