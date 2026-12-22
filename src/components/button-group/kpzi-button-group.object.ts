import {
  KpziComponentObject,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KpziButtonObject } from '../button/kpzi-button.object';
import { KpziIconButtonObject } from '../icon-button/kpzi-icon-button.object';
import { KPZI_BUTTON_GROUP_TAG } from './index';
import type { KpziButtonGroup } from './kpzi-button-group';

export class KpziButtonGroupObject extends KpziComponentObject<KpziButtonGroup> {
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziButtonGroupObject[] {
    return [...root.querySelectorAll<KpziButtonGroup>(KPZI_BUTTON_GROUP_TAG)].map(
      (host) => new KpziButtonGroupObject(host, options.user),
    );
  }
  static get(root: ParentNode, name: string | RegExp, options: KpziFindOptions = {}) {
    return pickOne(
      this.all(root, options),
      (group) => group.accessibleName,
      name,
      KPZI_BUTTON_GROUP_TAG,
    );
  }
  static find(root: ParentNode, name: string | RegExp, options: KpziFindOptions = {}) {
    return waitForObject(() => this.get(root, name, options), options.timeout);
  }
  static of(host: KpziButtonGroup, user?: KpziUser) {
    return new KpziButtonGroupObject(host, user);
  }
  get accessibleName() {
    return this.host.label;
  }
  get gap() {
    const inner = this.shadow.querySelector<HTMLElement>('[part="button-group"]');
    if (!inner) throw new Error('Missing button group container');
    return getComputedStyle(inner).columnGap;
  }
  button(name: string) {
    return KpziButtonObject.get(this.host, name, { user: this.user });
  }
  iconButton(name: string) {
    return KpziIconButtonObject.get(this.host, name, { user: this.user });
  }
  corner(name: string, corner: 'borderTopLeftRadius' | 'borderTopRightRadius') {
    return getComputedStyle(this.button(name).button)[corner];
  }
  iconCorner(name: string, corner: 'borderTopLeftRadius' | 'borderTopRightRadius') {
    return getComputedStyle(this.iconButton(name).button, '::before')[corner];
  }
  get direction() {
    return getComputedStyle(this.host).direction;
  }
  width(name: string) {
    return this.button(name).host.getBoundingClientRect().width;
  }
  flexGrow(name: string) {
    return Number(getComputedStyle(this.button(name).host).flexGrow);
  }
  async holdKey(key: 'Space' | 'Enter') {
    await this.user.keyboard(key === 'Space' ? '[Space>]' : '{Enter>}');
  }
  async releaseKey(key: 'Space' | 'Enter') {
    await this.user.keyboard(key === 'Space' ? '[/Space]' : '{/Enter}');
  }
}
