import {
  KpziComponentObject,
  deepActiveElement,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TOOLBAR_TAG } from './index';
import type { KpziToolbar, KpziToolbarOrientation, KpziToolbarVariant } from './kpzi-toolbar';

const CONTROL_SELECTOR =
  'button, input[type="button"], input[type="submit"], input[type="reset"], [role="button"], kpzi-button, kpzi-icon-button, kpzi-fab';
const SHADOW_BUTTON_HOSTS = new Set(['kpzi-button', 'kpzi-icon-button', 'kpzi-fab']);

/** Component object for `<kpzi-toolbar>`; queries and actions only, with no assertions. */
export class KpziToolbarObject extends KpziComponentObject<KpziToolbar> {
  static readonly tag = KPZI_TOOLBAR_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziToolbarObject[] {
    return [...root.querySelectorAll<KpziToolbar>(KPZI_TOOLBAR_TAG)].map(
      (host) => new KpziToolbarObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziToolbarObject {
    return pickOne(
      KpziToolbarObject.all(root, options),
      (toolbar) => toolbar.accessibleName,
      name,
      `<${KPZI_TOOLBAR_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziToolbarObject> {
    return waitForObject(() => KpziToolbarObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziToolbar, user?: KpziUser): KpziToolbarObject {
    return new KpziToolbarObject(host, user);
  }

  get inner(): HTMLElement {
    const toolbar = this.host.shadowRoot?.querySelector<HTMLElement>('[role="toolbar"]');
    if (!toolbar) throw new Error('<kpzi-toolbar> rendered no role="toolbar" element.');
    return toolbar;
  }

  get accessibleName(): string {
    return normaliseText(this.inner.getAttribute('aria-label'));
  }

  get variant(): KpziToolbarVariant {
    return this.host.variant;
  }

  get orientation(): KpziToolbarOrientation {
    return this.host.orientation;
  }

  get ariaOrientation(): string | null {
    return this.inner.getAttribute('aria-orientation');
  }

  get direction(): string {
    return getComputedStyle(this.inner).direction;
  }

  get controls(): HTMLElement[] {
    const result: HTMLElement[] = [];
    const add = (element: Element): void => {
      if (!(element instanceof HTMLElement)) return;
      if (element.matches(CONTROL_SELECTOR)) {
        const target = SHADOW_BUTTON_HOSTS.has(element.localName)
          ? element.shadowRoot?.querySelector<HTMLElement>('[part="button"]')
          : null;
        result.push(target ?? element);
        return;
      }
      for (const child of element.children) add(child);
    };

    for (const name of ['', 'fab']) {
      const slot = [...this.inner.querySelectorAll('slot')].find(
        (candidate) => candidate.name === name,
      );
      if (slot) {
        for (const element of slot.assignedElements({ flatten: true })) add(element);
      }
    }
    return result;
  }

  get tabStopControls(): HTMLElement[] {
    return this.controls.filter((control) => control.tabIndex === 0);
  }

  get focusedControl(): HTMLElement | null {
    const active = deepActiveElement(this.host.ownerDocument);
    return this.controls.find((control) => control === active) ?? null;
  }

  get focusedControlName(): string {
    const control = this.focusedControl;
    return control ? this.controlName(control) : '';
  }

  get backgroundColor(): string {
    return getComputedStyle(this.inner).backgroundColor;
  }

  get input(): HTMLInputElement | null {
    return this.host.querySelector<HTMLInputElement>('input:not([type]), input[type="text"]');
  }

  protected override get focusTarget(): Element {
    return this.focusedControl ?? this.controls[0] ?? this.inner;
  }

  control(name: string | RegExp): HTMLElement {
    return pickOne(this.controls, (control) => this.controlName(control), name, 'toolbar control');
  }

  isDisabled(name: string | RegExp): boolean {
    const control = this.control(name);
    const root = control.getRootNode();
    return (
      control.matches(':disabled') ||
      control.hasAttribute('disabled') ||
      (root instanceof ShadowRoot &&
        (root.host.matches(':disabled') || root.host.hasAttribute('disabled')))
    );
  }

  isAriaDisabled(name: string | RegExp): boolean {
    return this.control(name).getAttribute('aria-disabled') === 'true';
  }

  focusControl(name: string | RegExp): Promise<void> {
    this.control(name).focus();
    return Promise.resolve();
  }

  async press(name: string | RegExp, key: string): Promise<void> {
    await this.focusControl(name);
    await this.user.keyboard(key);
  }

  async pressFocused(key: string): Promise<void> {
    await this.user.keyboard(key);
  }

  async tab(shift = false): Promise<void> {
    await this.user.tab(shift ? { shift: true } : undefined);
  }

  focusInput(): Promise<void> {
    this.input?.focus();
    return Promise.resolve();
  }

  async clickControl(name: string | RegExp): Promise<void> {
    await this.user.click(this.control(name));
  }

  private controlName(control: HTMLElement): string {
    const root = control.getRootNode();
    const host = root instanceof ShadowRoot ? root.host : control;
    return (
      normaliseText(control.getAttribute('aria-label')) ||
      normaliseText(control.textContent) ||
      normaliseText(host.getAttribute('label')) ||
      normaliseText(host.textContent)
    );
  }
}
