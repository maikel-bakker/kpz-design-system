import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_LIST_ITEM_TAG } from './index';
import type { KpziListItem } from './kpzi-list-item';

export class KpziListItemObject extends KpziComponentObject<KpziListItem> {
  static readonly tag = KPZI_LIST_ITEM_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziListItemObject[] {
    return [...root.querySelectorAll<KpziListItem>(KPZI_LIST_ITEM_TAG)].map(
      (host) => new KpziListItemObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziListItemObject {
    return pickOne(
      KpziListItemObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_LIST_ITEM_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziListItemObject> {
    return waitForObject(() => KpziListItemObject.get(root, name, options), options.timeout);
  }
  static of(host: KpziListItem, user?: KpziUser): KpziListItemObject {
    return new KpziListItemObject(host, user);
  }
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-list-item');
    if (!inner) throw new Error('<kpzi-list-item> rendered no inner row.');
    return inner;
  }

  /** The headline element: the `<a>`, `<button>` or `<label>` target, or a `<span>` on static rows. */
  get action(): HTMLElement {
    const action = this.shadow.querySelector<HTMLElement>('[part="action"]');
    if (!action) throw new Error('<kpzi-list-item> rendered no headline.');
    return action;
  }

  /** The row's name: the headline's text alone. */
  get accessibleName(): string {
    return this.host.headline || normaliseText(this.host.textContent);
  }

  /** The headline as drawn in the row (the property or the slot), not read from the host. */
  get renderedHeadline(): string {
    const slot = this.action.querySelector('slot');
    const slotted = slot && !slot.hidden ? slot.assignedNodes({ flatten: true }) : [];
    return normaliseText([this.action, ...slotted].map((node) => node.textContent ?? '').join(''));
  }

  /** Whether the headline takes up space in the row. */
  get isHeadlineVisible(): boolean {
    const { width, height } = this.action.getBoundingClientRect();
    return this.action.checkVisibility() && width > 0 && height > 0;
  }

  get text(): string {
    return normaliseText(this.host.textContent);
  }

  /** The tag of the headline element: `a`, `button`, `label` or `span`. */
  get actionTag(): string {
    return this.action.localName;
  }

  get isDisabled(): boolean {
    return this.host.disabled;
  }

  /** Whether the link row has a destination (a disabled link row has none). */
  get hasHref(): boolean {
    return this.action.hasAttribute('href');
  }

  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }

  /** The slotted element in the trailing slot, if any. */
  get trailing(): HTMLElement | null {
    return this.host.querySelector<HTMLElement>(':scope > [slot="trailing"]');
  }

  /** Whether `element` is inside the headline target in the flat tree (it must never be). */
  isInsideAction(element: Element): boolean {
    return (
      this.action.contains(element) || element.assignedSlot?.closest('[part="action"]') != null
    );
  }

  /**
   * What a pointer would hit at the centre of a part, by hit testing rather than dispatching to
   * it: `'action'` when the stretched headline target covers it, `'own'` when the part (or what is
   * slotted into it) takes the pointer itself.
   */
  targetAt(part: 'leading' | 'supporting' | 'trailing'): 'action' | 'own' | 'other' {
    const box = this.shadow.querySelector(`.kpzi-list-item__${part}`);
    if (!box) throw new Error(`<kpzi-list-item> rendered no ${part} part.`);
    const rect = box.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const hit = this.shadow.elementFromPoint(x, y);
    if (hit?.closest('[part="action"]')) return 'action';
    if (hit && (box.contains(hit) || this.host.contains(hit))) return 'own';
    return 'other';
  }

  protected override get focusTarget(): Element {
    return this.action;
  }

  /** Clicks the headline target. */
  async click(): Promise<void> {
    await this.user.click(this.action);
  }

  /** Clicks the supporting text: on a control row, that toggles the control. */
  async clickSupportingText(): Promise<void> {
    const supporting = this.shadow.querySelector<HTMLElement>('.kpzi-list-item__supporting');
    if (!supporting) throw new Error('<kpzi-list-item> rendered no supporting text.');
    await this.user.click(supporting);
  }

  focus(): Promise<void> {
    this.action.focus();
    return Promise.resolve();
  }
}
