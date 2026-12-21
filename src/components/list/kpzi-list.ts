import { KpziElement, oneOf, str } from '../../core';
import { LIST_LINES, LIST_VARIANTS, listHostStyles, listStyles } from './kpzi-list.css';

export type KpziListVariant = (typeof LIST_VARIANTS)[number];
export type KpziListLines = (typeof LIST_LINES)[number];

export const KPZI_LIST_DEFAULT_VARIANT: KpziListVariant = 'default';

/**
 * The public attribute/property API of `<kpzi-list>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 */
export const listProps = {
  /** `divided` draws a divider between rows. */
  variant: oneOf(LIST_VARIANTS, KPZI_LIST_DEFAULT_VARIANT),
  /** Accessible name of the list, when it has no visible subheader. */
  label: str(),
  /** A short visible label above the rows. It also names the list unless `label` is set. */
  subheader: str(),
  /** The minimum line count of every row: `1`, `2` or `3`. Rows still grow with their content. */
  lines: oneOf(LIST_LINES, '1'),
};

/**
 * `<kpzi-list>`: a vertical list of related rows (`<kpzi-list-item>`).
 *
 * Visuals come from the HTML/CSS layer (`list.css`): the inner element carries the same
 * `.kpzi-list` classes as plain HTML and the shadow root adopts that stylesheet. The host is the
 * list (role `list`, set through `ElementInternals`), and each `<kpzi-list-item>` is a `listitem`,
 * so assistive technology announces "list, 5 items" across the shadow boundary.
 *
 * The list is not a composite widget: Tab moves through the rows' links, buttons and controls.
 *
 * @slot - `<kpzi-list-item>` rows.
 * @csspart list - The inner list container.
 * @csspart subheader - The visible subheader.
 */
export class KpziList extends KpziElement({
  props: listProps,
  styles: [listStyles, listHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #internals: ElementInternals = this.attachInternals();
  readonly #inner: HTMLElement;
  readonly #subheader: HTMLElement;

  constructor() {
    super();
    this.#internals.role = 'list';
    const inner = document.createElement('div');
    inner.setAttribute('part', 'list');
    const subheader = document.createElement('div');
    subheader.className = 'kpzi-list__subheader';
    subheader.setAttribute('part', 'subheader');
    // The subheader names the list instead (below), so it is not read twice.
    subheader.setAttribute('aria-hidden', 'true');
    inner.append(subheader, document.createElement('slot'));
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#subheader = subheader;
    this.updateAll();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    const modifiers = [
      this.variant === 'divided' ? ' kpzi-list--divided' : '',
      this.lines === '2'
        ? ' kpzi-list--two-line'
        : this.lines === '3'
          ? ' kpzi-list--three-line'
          : '',
    ].join('');
    this.#inner.className = `kpzi-list${modifiers}`;
    this.#subheader.textContent = this.subheader;
    this.#subheader.hidden = !this.subheader;
    this.#internals.ariaLabel = this.label || this.subheader || null;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-list': KpziList;
  }
}
