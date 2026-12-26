import { KpziElement, bool, oneOf, str } from '../../core';
import { LIST_ITEM_TYPES, listItemHostStyles, listItemStyles } from './kpzi-list-item.css';

export type KpziListItemType = (typeof LIST_ITEM_TYPES)[number];

/** Slotted controls a static row toggles from anywhere on the row. */
const ROW_CONTROL =
  'input[type="checkbox"], input[type="radio"], kpzi-checkbox, kpzi-radio, kpzi-switch';

/** Elements that are their own target: a click on one is never forwarded to the row's control. */
const OWN_TARGET =
  'a[href], button, input, select, textarea, label, [tabindex], kpzi-button, kpzi-icon-button, kpzi-checkbox, kpzi-radio, kpzi-switch';

/**
 * The public attribute/property API of `<kpzi-list-item>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 */
export const listItemProps = {
  /** The headline. When empty, the default slot's text is the headline. */
  headline: str(),
  /** Supporting text below the headline. */
  supportingText: str(),
  /** Small text above the headline. */
  overline: str(),
  /**
   * The row's primary target: `link` (needs `href`), `button` (fires `click`) or `static`. A static
   * row with a slotted checkbox, radio or switch toggles it from anywhere on the row.
   */
  type: oneOf(LIST_ITEM_TYPES, 'static'),
  /** The destination of a `link` row. */
  href: str(),
  /** Turns off the row's primary target and dims it. */
  disabled: bool(),
};

/**
 * `<kpzi-list-item>`: a row in a `<kpzi-list>`.
 *
 * Visuals come from the HTML/CSS layer (`list-item.css`): the inner element carries the same
 * `.kpzi-list-item` classes as plain HTML and the shadow root adopts that stylesheet. The host is a
 * `listitem` (through `ElementInternals`).
 *
 * The headline is the row's only primary target, a real `<a href>` or `<button>` whose `::after`
 * covers the row (#147, stretched link). The leading and trailing slots are outside it, so a
 * trailing icon button or switch stays its own target and its name is not part of the row's.
 *
 * @slot - The headline text, when `headline` is empty. Text only: never a control.
 * @slot leading - An icon, avatar, image, checkbox or radio before the content.
 * @slot trailing - Text, an icon, a switch or checkbox, or a secondary icon button.
 * @csspart item - The inner row.
 * @csspart action - The headline: an `<a>`, `<button>`, or a `<span>` for static rows.
 */
export class KpziListItem extends KpziElement({
  props: listItemProps,
  styles: [listItemStyles, listItemHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #internals: ElementInternals = this.attachInternals();
  readonly #inner: HTMLElement;
  readonly #overline: HTMLElement;
  readonly #supporting: HTMLElement;
  readonly #headlineText = document.createTextNode('');
  readonly #headlineSlot = document.createElement('slot');
  readonly #leadingSlot = document.createElement('slot');
  readonly #trailingSlot = document.createElement('slot');
  #action: HTMLElement = document.createElement('span');

  constructor() {
    super();
    this.#internals.role = 'listitem';
    const inner = document.createElement('div');
    inner.className = 'kpzi-list-item';
    inner.setAttribute('part', 'item');

    const leading = document.createElement('span');
    leading.className = 'kpzi-list-item__leading';
    this.#leadingSlot.name = 'leading';
    leading.append(this.#leadingSlot);

    const content = document.createElement('span');
    content.className = 'kpzi-list-item__content';
    const overline = document.createElement('span');
    overline.className = 'kpzi-list-item__overline';
    const supporting = document.createElement('span');
    supporting.className = 'kpzi-list-item__supporting';
    // update() moves these only when the row's tag changes, and a static row keeps this first <span>.
    this.#action.append(this.#headlineText, this.#headlineSlot);
    content.append(overline, this.#action, supporting);

    const trailing = document.createElement('span');
    trailing.className = 'kpzi-list-item__trailing';
    this.#trailingSlot.name = 'trailing';
    trailing.append(this.#trailingSlot);

    inner.append(leading, content, trailing);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#overline = overline;
    this.#supporting = supporting;

    for (const [slot, part] of [
      [this.#leadingSlot, leading],
      [this.#trailingSlot, trailing],
    ] as const) {
      slot.addEventListener('slotchange', () => {
        part.hidden = slot.assignedElements().length === 0;
        this.update();
      });
      part.hidden = true;
    }
    this.addEventListener('click', this.#onClick);
    this.updateAll();
  }

  /** The slotted checkbox, radio or switch a static row toggles, if any. */
  get #control(): HTMLElement | undefined {
    for (const element of [
      ...this.#leadingSlot.assignedElements(),
      ...this.#trailingSlot.assignedElements(),
    ]) {
      const control = element.matches(ROW_CONTROL) ? element : element.querySelector(ROW_CONTROL);
      if (control instanceof HTMLElement) return control;
    }
    return undefined;
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    const control = this.type === 'static' ? this.#control : undefined;
    // A static row with a control gets a <label> headline: the layer gives it the row-wide target,
    // the state layer and the pointer. A <label> can't point at a slotted control across the
    // shadow boundary, so #onClick forwards the click instead.
    const tag =
      this.type === 'link' ? 'a' : this.type === 'button' ? 'button' : control ? 'label' : 'span';
    if (this.#action.localName !== tag) {
      const action = document.createElement(tag);
      action.append(this.#headlineText, this.#headlineSlot);
      if (action instanceof HTMLButtonElement) action.type = 'button';
      this.#action.replaceWith(action);
      this.#action = action;
    }
    const action = this.#action;
    action.className = tag === 'span' ? 'kpzi-list-item__headline' : 'kpzi-list-item__action';
    action.setAttribute('part', 'action');
    this.#headlineText.data = this.headline;
    this.#headlineSlot.hidden = Boolean(this.headline);

    if (action instanceof HTMLAnchorElement) {
      if (this.href && !this.disabled) action.href = this.href;
      else action.removeAttribute('href');
    } else if (action instanceof HTMLButtonElement) {
      action.disabled = this.disabled;
    }
    // The row says it is disabled too: static and control rows have no native disabled state, and
    // a link without href is not a disabled control (aria-disabled also exempts the dimmed text
    // from contrast requirements, as WCAG 1.4.3 does for inactive components).
    if (this.disabled) this.#inner.setAttribute('aria-disabled', 'true');
    else this.#inner.removeAttribute('aria-disabled');

    this.#overline.textContent = this.overline;
    this.#overline.hidden = !this.overline;
    this.#supporting.textContent = this.supportingText;
    this.#supporting.hidden = !this.supportingText;
  }

  /** A click anywhere on a control row (but on its own targets) toggles the row's control. */
  #onClick = (event: MouseEvent): void => {
    if (this.type !== 'static' || this.disabled || event.defaultPrevented) return;
    const control = this.#control;
    if (!control) return;
    const path = event.composedPath();
    const ownTarget = path.some(
      (node) => node instanceof Element && node !== this && node.matches(OWN_TARGET),
    );
    if (ownTarget && !path.includes(this.#action)) return;
    // Selecting text on the row is not a click on it.
    const selection = this.ownerDocument.getSelection();
    if (selection && !selection.isCollapsed && this.contains(selection.anchorNode)) return;
    control.click();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-list-item': KpziListItem;
  }
}
