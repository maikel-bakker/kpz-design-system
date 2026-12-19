import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_DIALOG_TAG } from './index';
import type { KpziDialog } from './kpzi-dialog';

/**
 * The focused element, following focus into open shadow roots: the element a keyboard user is
 * on, rather than the shadow host `document.activeElement` stops at.
 */
export function deepActiveElement(root: Document | ShadowRoot = document): Element | null {
  let active = root.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/**
 * Component object for `<kpzi-dialog>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * The dialog renders in the top layer, but its host stays where it is in the page, so the finders
 * search the story canvas as for any component. Find a dialog by its accessible name (the
 * headline, or `label`), whether it is open or not:
 *
 * ```ts
 * const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', { user: userEvent });
 * await opener.click();
 * await dialog.waitForOpen();
 * await dialog.pressEscape();
 * await expect(dialog.isOpen).toBe(false);
 * ```
 *
 * Buttons inside the dialog are slotted light DOM: reach them with their own component objects
 * (`KpziButtonObject.get(dialog.host, 'Cancel')`).
 */
export class KpziDialogObject extends KpziComponentObject<KpziDialog> {
  static readonly tag = KPZI_DIALOG_TAG;

  // ---- Finders ----

  /** Every `<kpzi-dialog>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziDialogObject[] {
    return [...root.querySelectorAll<KpziDialog>(KPZI_DIALOG_TAG)].map(
      (host) => new KpziDialogObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-dialog>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziDialogObject {
    return pickOne(
      KpziDialogObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_DIALOG_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziDialogObject> {
    return waitForObject(() => KpziDialogObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziDialog, user?: KpziUser): KpziDialogObject {
    return new KpziDialogObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<dialog>`: what is shown in the top layer. */
  get dialog(): HTMLDialogElement {
    const dialog = this.shadow.querySelector<HTMLDialogElement>('dialog');
    if (!dialog) throw new Error('<kpzi-dialog> rendered no inner <dialog>.');
    return dialog;
  }

  /** The `<h2>` that shows the headline. */
  get headlineElement(): HTMLHeadingElement {
    const headline = this.shadow.querySelector<HTMLHeadingElement>('h2');
    if (!headline) throw new Error('<kpzi-dialog> rendered no headline element.');
    return headline;
  }

  /**
   * Accessible name: the text of the element `aria-labelledby` points to (the headline), or
   * `aria-label` when there is no headline.
   */
  get accessibleName(): string {
    const dialog = this.dialog;
    const ids = dialog.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
    if (ids.length > 0) {
      return normaliseText(
        ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
      );
    }
    return normaliseText(dialog.getAttribute('aria-label'));
  }

  /** Accessible description (`aria-describedby`, set for alert dialogs): the content text. */
  get description(): string {
    const ids = this.dialog.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids
        .map((id) => this.shadow.getElementById(id))
        .flatMap((element) =>
          [...(element?.querySelectorAll('slot') ?? [])].flatMap((slot) =>
            slot.assignedNodes({ flatten: true }).map((node) => node.textContent ?? ''),
          ),
        )
        .join(' '),
    );
  }

  /** `dialog` or `alertdialog`. */
  get role(): string {
    return this.dialog.getAttribute('role') ?? 'dialog';
  }

  /** True while the inner dialog is open. */
  get isOpen(): boolean {
    return this.dialog.open;
  }

  /** True while the dialog is open as a modal: in the top layer, with the page inert. */
  get isModal(): boolean {
    return this.dialog.matches(':modal');
  }

  /** The host's reflected `open` attribute. */
  get hasOpenAttribute(): boolean {
    return this.host.hasAttribute('open');
  }

  get returnValue(): string {
    return this.host.returnValue;
  }

  /** The element keyboard focus is on, followed into shadow roots. */
  get focusedElement(): Element | null {
    return deepActiveElement();
  }

  /**
   * True when focus is inside the dialog: on its slotted content (including inside the shadow
   * root of a slotted component, such as a `<kpzi-button>`) or in its own shadow root.
   */
  get containsFocus(): boolean {
    let node: Node | null = deepActiveElement();
    while (node) {
      if (node === this.host) return true;
      node = node instanceof ShadowRoot ? node.host : node.parentNode;
    }
    return false;
  }

  /** The content wrapper around the default slot (CSS part `content`). */
  get contentElement(): HTMLElement {
    const content = this.shadow.querySelector<HTMLElement>('[part~="content"]');
    if (!content) throw new Error('<kpzi-dialog> rendered no content element.');
    return content;
  }

  /** True when the content area is taller than its box and scrolls. */
  get contentScrolls(): boolean {
    const content = this.contentElement;
    return content.scrollHeight > content.clientHeight;
  }

  /** True when the actions row is rendered (it is hidden when the `actions` slot is empty). */
  get actionsShown(): boolean {
    const actions = this.shadow.querySelector<HTMLElement>('[part~="actions"]');
    return actions !== null && getComputedStyle(actions).display !== 'none';
  }

  /** The inner dialog's computed style, for parity checks against the HTML/CSS layer. */
  get computedStyle(): CSSStyleDeclaration {
    return getComputedStyle(this.dialog);
  }

  // ---- Actions ----

  /** Presses Escape where focus is, as a keyboard user closing the dialog. */
  async pressEscape(): Promise<void> {
    await this.user.keyboard('{Escape}');
  }

  /** Clicks the backdrop (the scrim) near the top-start corner of the viewport, outside the dialog. */
  async clickBackdrop(): Promise<void> {
    await this.user.pointer({
      keys: '[MouseLeft]',
      target: this.dialog,
      coords: { clientX: 2, clientY: 2 },
    });
  }

  /** Clicks inside the dialog on its headline, away from any control. */
  async clickInside(): Promise<void> {
    await this.user.click(this.headlineElement);
  }

  /** Waits until the dialog is open. */
  waitForOpen(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (!this.isOpen) throw new Error('<kpzi-dialog> is not open.');
    }, timeout);
  }

  /** Waits until the dialog is closed. */
  waitForClosed(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (this.isOpen) throw new Error('<kpzi-dialog> is still open.');
    }, timeout);
  }
}
