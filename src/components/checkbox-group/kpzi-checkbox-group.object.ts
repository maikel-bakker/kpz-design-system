import { KpziComponentObject, normaliseText, pickOne, waitForObject } from '../../testing';
import type { KpziFindOptions, KpziUser } from '../../testing';
import { KpziCheckboxObject } from '../checkbox/kpzi-checkbox.object';
import type { KpziCheckboxGroup } from './kpzi-checkbox-group';

/** Queries and actions for a checkbox group. */
export class KpziCheckboxGroupObject extends KpziComponentObject<KpziCheckboxGroup> {
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziCheckboxGroupObject[] {
    return [...root.querySelectorAll<KpziCheckboxGroup>('kpzi-checkbox-group')].map(
      (host) => new KpziCheckboxGroupObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziCheckboxGroupObject {
    return pickOne(
      this.all(root, options),
      (group) => group.accessibleName,
      name,
      'checkbox group',
    );
  }
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziCheckboxGroupObject> {
    return waitForObject(() => this.get(root, name, options), options.timeout);
  }
  static of(host: KpziCheckboxGroup, user?: KpziUser): KpziCheckboxGroupObject {
    return new KpziCheckboxGroupObject(host, user);
  }
  get fieldset(): HTMLFieldSetElement {
    return this.shadow.querySelector('fieldset')!;
  }
  get accessibleName(): string {
    return this.accessibleNameOf(this.fieldset, this.fieldset.querySelector('legend')?.textContent);
  }
  get parent(): HTMLInputElement {
    return this.shadow.querySelector('input[type=checkbox]')!;
  }
  get description(): string {
    const id = this.fieldset.getAttribute('aria-describedby');
    return normaliseText(id ? this.shadow.getElementById(id)?.textContent : '');
  }
  get legendColor(): string {
    return getComputedStyle(this.fieldset.querySelector('legend')!).color;
  }
  get options(): KpziCheckboxObject[] {
    return this.host.checkboxes.map((box) => KpziCheckboxObject.of(box, this.user));
  }
  option(name: string | RegExp): KpziCheckboxObject {
    return pickOne(this.options, (box) => box.accessibleName, name, 'checkbox');
  }
  get isMixed(): boolean {
    return this.parent.indeterminate;
  }
  get isChecked(): boolean {
    return this.parent.checked;
  }
  protected override get focusTarget(): Element {
    return this.parent;
  }
  async clickSelectAll(): Promise<void> {
    await this.user.click(this.parent);
  }
  focusSelectAll(): void {
    this.parent.focus();
  }
  async pressSpace(): Promise<void> {
    await this.user.keyboard(' ');
  }
  addOption(label: string, value: string): void {
    const option = document.createElement('kpzi-checkbox');
    option.textContent = label;
    option.value = value;
    this.host.append(option);
  }
  removeOption(name: string): void {
    this.option(name).host.remove();
  }
}
