import { KpziElement, bool, oneOf, str } from '../../core';
import { LIST_ITEM_VARIANTS, listItemHostStyles, listItemStyles } from './kpzi-list-item.css';

export type KpziListItemVariant = (typeof LIST_ITEM_VARIANTS)[number];

export const KPZI_LIST_ITEM_DEFAULT_VARIANT: KpziListItemVariant = 'default';

/**
 * The public attribute/property API of `<kpzi-list-item>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 * TODO: replace the placeholder with the real API agreed in the component proposal.
 */
export const listItemProps = {
  /** Placeholder variant. Invalid values fall back to `default`. */
  variant: oneOf(LIST_ITEM_VARIANTS, KPZI_LIST_ITEM_DEFAULT_VARIANT),
  /** Visible headline. */
  headline: str(),
  /** Optional supporting text. */
  supportingText: str(),
  /** Optional overline above the headline. */
  overline: str(),
  /** Primary action kind. `static` has no interactive target. */
  type: oneOf(['static', 'link', 'button'] as const, 'static'),
  /** Link destination for link items. */
  href: str(),
  /** Prevents primary and slotted control activation. */
  disabled: bool(),
  /** Exposes selected state for consumers of a single-choice list. */
  selected: bool(),
};

/**
 * `<kpzi-list-item>`.
 *
 * Visuals come from the HTML/CSS layer (`list-item.css`): the inner element carries the same
 * `.kpzi-list-item` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * A list row with optional leading/trailing content and a native primary target. Secondary slotted
 * controls stay separate from the stretched primary target, following decision #184.
 *
 * @slot leading - Icon, avatar, image or form control before the content.
 * @slot trailing - Supporting text or a secondary action.
 * @slot - Fallback headline content when `headline` is empty.
 * @slot - Content.
 * @csspart list-item - The inner native `<li>`.
 */
export class KpziListItem extends KpziElement({
  props: listItemProps,
  styles: [listItemStyles, listItemHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  #action: HTMLElement;
  readonly #headline: HTMLSpanElement;
  readonly #headlineSlot: HTMLSlotElement;
  readonly #supporting: HTMLSpanElement;
  readonly #overline: HTMLSpanElement;

  constructor() {
    super();
    const inner = document.createElement('div');
    inner.className = 'kpzi-list-item';
    inner.setAttribute('part', 'list-item');
    const action = document.createElement('div');
    action.className = 'kpzi-list-item__action';
    action.setAttribute('part', 'action');
    const leading = document.createElement('span');
    leading.className = 'kpzi-list-item__leading';
    const leadingSlot = document.createElement('slot');
    leadingSlot.name = 'leading';
    leading.append(leadingSlot);
    const content = document.createElement('span');
    content.className = 'kpzi-list-item__content';
    const overline = document.createElement('span');
    overline.className = 'kpzi-list-item__overline';
    const headline = document.createElement('span');
    headline.className = 'kpzi-list-item__headline';
    const headlineSlot = document.createElement('slot');
    headline.append(headlineSlot);
    const supporting = document.createElement('span');
    supporting.className = 'kpzi-list-item__supporting';
    content.append(overline, headline, supporting);
    const trailing = document.createElement('span');
    trailing.className = 'kpzi-list-item__trailing';
    const trailingSlot = document.createElement('slot');
    trailingSlot.name = 'trailing';
    trailing.append(trailingSlot);
    action.append(leading, content, trailing);
    inner.append(action);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#action = action;
    this.#headline = headline;
    this.#headlineSlot = headlineSlot;
    this.#supporting = supporting;
    this.#overline = overline;
    this.addEventListener('click', this.#onClickCapture, { capture: true });
    this.updateAll();
  }

  connectedCallback(): void {
    this.setAttribute('role', 'listitem');
    this.update();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    // The same classes plain-HTML users put on a native <li> (HTML/CSS layer). The bare
    // block is the default; the explicit default modifier is accepted too, as for Button.
    this.#inner.className = `kpzi-list-item kpzi-list-item--${this.variant}`;
    if (this.disabled) this.#inner.setAttribute('aria-disabled', 'true');
    else this.#inner.removeAttribute('aria-disabled');
    if (this.selected) this.#inner.setAttribute('aria-selected', 'true');
    else this.#inner.removeAttribute('aria-selected');
    this.#overline.textContent = this.overline;
    this.#supporting.textContent = this.supportingText;
    this.#overline.hidden = !this.overline;
    this.#supporting.hidden = !this.supportingText;
    const type = this.type === 'link' ? 'a' : this.type === 'button' ? 'button' : 'div';
    if (this.isConnected && this.#action.localName !== type) {
      const replacement = document.createElement(type);
      replacement.className = this.#action.className;
      replacement.setAttribute('part', 'action');
      while (this.#action.firstChild) replacement.append(this.#action.firstChild);
      this.#action.replaceWith(replacement);
      this.#action = replacement;
    }
    const action = this.#action;
    action.className = `kpzi-list-item__action${type === 'div' ? '' : ' kpzi-list-item__action--interactive'}`;
    if (type === 'a') {
      action.setAttribute('href', this.href || '#');
      if (this.disabled) action.setAttribute('aria-disabled', 'true');
      else action.removeAttribute('aria-disabled');
      action.removeAttribute('tabindex');
    } else if (type === 'button') {
      (action as HTMLButtonElement).disabled = this.disabled;
      action.removeAttribute('aria-disabled');
    } else {
      action.removeAttribute('href');
      action.removeAttribute('aria-disabled');
      action.removeAttribute('disabled');
    }
    if (this.headline) {
      this.#headlineSlot.hidden = true;
      let label = this.#headline.querySelector<HTMLSpanElement>(
        ':scope > .kpzi-list-item__headline-text',
      );
      if (!label) {
        label = document.createElement('span');
        label.className = 'kpzi-list-item__headline-text';
        this.#headline.prepend(label);
      }
      label.textContent = this.headline;
    } else {
      this.#headlineSlot.hidden = false;
      this.#headline.querySelector('.kpzi-list-item__headline-text')?.remove();
    }
  }

  #onClickCapture = (event: MouseEvent): void => {
    const target = event
      .composedPath()
      .find((node): node is HTMLElement => node instanceof HTMLElement);
    if (this.disabled && target && (target === this || this.contains(target))) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (target?.closest('[slot="leading"], [slot="trailing"]')) return;
    if (this.type === 'static') {
      const control = this.querySelector<HTMLElement>(
        'input[type="checkbox"], input[type="radio"], kpzi-switch',
      );
      if (control && target && target !== control && !control.contains(target)) {
        control.click();
      }
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-list-item': KpziListItem;
  }
}
