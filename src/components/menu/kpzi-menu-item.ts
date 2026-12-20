import { KpziElement, bool, oneOf, str } from '../../core';
import { MENU_ITEM_TYPES, menuItemHostStyles, menuStyles } from './kpzi-menu.css';

export type KpziMenuItemType = (typeof MENU_ITEM_TYPES)[number];

export const KPZI_MENU_ITEM_DEFAULT_TYPE: KpziMenuItemType = 'action';

/** The ARIA role the inner button takes for each item type. */
const ROLES: Readonly<Record<KpziMenuItemType, string>> = {
  action: 'menuitem',
  checkbox: 'menuitemcheckbox',
  radio: 'menuitemradio',
};

/**
 * The public attribute/property API of `<kpzi-menu-item>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const menuItemProps = {
  /**
   * `action` (default, `menuitem`) runs a command and closes the menu. `checkbox`
   * (`menuitemcheckbox`) toggles `checked` and keeps the menu open. `radio` (`menuitemradio`)
   * checks this item, unchecks the other radio items in its `group`, and closes the menu.
   */
  type: oneOf(MENU_ITEM_TYPES, KPZI_MENU_ITEM_DEFAULT_TYPE),
  /** Checked state of a `checkbox` or `radio` item, shown with a checkmark. Ignored for actions. */
  checked: bool(),
  /**
   * Disables the item: it cannot be activated, but it stays focusable, so the arrow keys and
   * typeahead reach it and screen readers announce it as unavailable (`aria-disabled`, APG menu
   * pattern, #150). Prefer leaving an unavailable action out, unless its absence would confuse.
   */
  disabled: bool(),
  /** Passed as `detail.value` of the menu's `select` event. Defaults to the item's label text. */
  value: str(),
  /**
   * Radio items with the same `group` are exclusive: checking one unchecks the others. Radio items
   * without a `group` form one group per menu.
   */
  group: str(),
};

/**
 * `<kpzi-menu-item>`: one item of a `<kpzi-menu>`.
 *
 * Renders a native `<button class="kpzi-menu__item">` with the role for its `type` and, for
 * checkbox and radio items, `aria-checked`. The button is never in the Tab order
 * (`tabindex="-1"`); the menu moves focus between items. Visuals come from the HTML/CSS layer
 * (`menu.css`), the same markup as plain HTML; the menu owns the behaviour (activation, `select`,
 * checked state and `change`).
 *
 * @slot - The label (text). It is the item's accessible name, and typeahead matches its start.
 * @slot icon - Optional leading icon, such as a `<kpzi-icon>` (decorative).
 * @slot supporting - Optional trailing supporting text, such as a keyboard shortcut. It is read
 *   after the label, as part of the accessible name.
 * @csspart item - The inner native `<button>`.
 * @csspart icon - Wrapper around the icon slot.
 * @csspart label - Wrapper around the label.
 * @csspart supporting - Wrapper around the supporting-text slot.
 * @fires change - Bubbles and composed, from this item, after the user toggles a checkbox item or
 *   checks a radio item. Not fired for changes made from code.
 */
export class KpziMenuItem extends KpziElement({
  props: menuItemProps,
  styles: [menuStyles, menuItemHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #button: HTMLButtonElement;
  readonly #icon: HTMLSpanElement;
  readonly #supporting: HTMLSpanElement;
  readonly #iconSlot: HTMLSlotElement;
  readonly #supportingSlot: HTMLSlotElement;

  constructor() {
    super();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpzi-menu__item';
    button.tabIndex = -1;
    button.setAttribute('part', 'item');

    const icon = document.createElement('span');
    icon.className = 'kpzi-menu__icon';
    icon.setAttribute('part', 'icon');
    icon.setAttribute('aria-hidden', 'true');
    const iconSlot = document.createElement('slot');
    iconSlot.name = 'icon';
    icon.append(iconSlot);

    const label = document.createElement('span');
    label.className = 'kpzi-menu__label';
    label.setAttribute('part', 'label');
    label.append(document.createElement('slot'));

    const supporting = document.createElement('span');
    supporting.className = 'kpzi-menu__supporting';
    supporting.setAttribute('part', 'supporting');
    const supportingSlot = document.createElement('slot');
    supportingSlot.name = 'supporting';
    supporting.append(supportingSlot);

    button.append(icon, label, supporting);
    this.renderRoot.append(button);
    this.#button = button;
    this.#icon = icon;
    this.#supporting = supporting;
    this.#iconSlot = iconSlot;
    this.#supportingSlot = supportingSlot;

    iconSlot.addEventListener('slotchange', this.#syncSlots);
    supportingSlot.addEventListener('slotchange', this.#syncSlots);
    this.#syncSlots();
    this.updateAll();
  }

  /**
   * The label text (the default slot, without the icon and supporting text), whitespace
   * collapsed. Typeahead matches its start; it is the `select` value when `value` is not set.
   */
  get labelText(): string {
    let text = '';
    for (const node of this.childNodes) {
      if (node instanceof Element && node.hasAttribute('slot')) continue;
      text += node.textContent ?? '';
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  /** Focuses the inner button (it is out of the Tab order, so delegation alone may skip it). */
  override focus(options?: FocusOptions): void {
    this.#button.focus(options);
  }

  #syncSlots = (): void => {
    this.#icon.hidden = this.#iconSlot.assignedNodes().length === 0;
    this.#supporting.hidden = this.#supportingSlot.assignedNodes().length === 0;
  };

  /** Writes the current state into the inner button. Cheap and idempotent. */
  protected override update(): void {
    const button = this.#button;
    const type = this.type;
    button.setAttribute('role', ROLES[type]);
    if (type === 'action') button.removeAttribute('aria-checked');
    else button.setAttribute('aria-checked', String(this.checked));
    // aria-disabled, not the disabled attribute: the item keeps roving focus (#150).
    if (this.disabled) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-menu-item': KpziMenuItem;
  }
}
