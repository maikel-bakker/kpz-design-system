import {
  KpziComponentObject,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_CHIP_SET_TAG } from './index';
import type { KpziChipSet } from './kpzi-chip-set';
import { KpziChipObject } from './kpzi-chip.object';

export class KpziChipSetObject extends KpziComponentObject<KpziChipSet> {
  static readonly tag = KPZI_CHIP_SET_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziChipSetObject[] {
    return [...root.querySelectorAll<KpziChipSet>(KPZI_CHIP_SET_TAG)].map(
      (host) => new KpziChipSetObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziChipSetObject {
    return pickOne(
      KpziChipSetObject.all(root, options),
      (o) => o.accessibleName,
      label,
      `<${KPZI_CHIP_SET_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziChipSetObject> {
    return waitForObject(() => KpziChipSetObject.get(root, label, options), options.timeout);
  }
  static of(host: KpziChipSet, user?: KpziUser): KpziChipSetObject {
    return new KpziChipSetObject(host, user);
  }
  get accessibleName(): string {
    return this.host.label;
  }
  get chips(): KpziChipObject[] {
    return this.host.chips.map((chip) => KpziChipObject.of(chip, this.user));
  }
  get selectedValues(): string[] {
    return this.chips.filter((chip) => chip.isSelected).map((chip) => chip.host.value);
  }
  get tabStops(): KpziChipObject[] {
    return this.chips.filter((chip) => chip.tabIndex === 0);
  }
  get role(): string | null {
    return this.host.shadowRoot?.querySelector('[part="group"]')?.getAttribute('role') ?? null;
  }
  get value(): string {
    return this.host.value;
  }
}
