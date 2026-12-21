import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SEGMENTED_BUTTON_TAG } from './index';
import type { KpziSegmentedButton } from './kpzi-segmented-button';
import type { KpziSegment } from './kpzi-segment';

export class KpziSegmentedButtonObject extends KpziComponentObject<KpziSegmentedButton> {
  static readonly tag = KPZI_SEGMENTED_BUTTON_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSegmentedButtonObject[] {
    return [...root.querySelectorAll<KpziSegmentedButton>(KPZI_SEGMENTED_BUTTON_TAG)].map(
      (host) => new KpziSegmentedButtonObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSegmentedButtonObject {
    return pickOne(
      KpziSegmentedButtonObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_SEGMENTED_BUTTON_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSegmentedButtonObject> {
    return waitForObject(() => KpziSegmentedButtonObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziSegmentedButton, user?: KpziUser): KpziSegmentedButtonObject {
    return new KpziSegmentedButtonObject(host, user);
  }

  get segments(): KpziSegment[] {
    return [...this.host.querySelectorAll<KpziSegment>('kpzi-segment')];
  }
  get accessibleName(): string {
    return normaliseText(this.host.getAttribute('label') || this.host.label || '');
  }
  get value(): string {
    return this.host.getAttribute('value') || '';
  }
  get isMultiple(): boolean {
    return this.host.multiple;
  }
  get selectedValues(): string[] {
    return this.segments.filter((segment) => segment.selected).map((segment) => segment.value);
  }
  get selectedSegment(): KpziSegment | undefined {
    return this.segments.find((segment) => segment.selected);
  }
  get isDisabled(): boolean {
    return this.host.disabled;
  }
  get isRequired(): boolean {
    return this.host.required;
  }
  get validity(): ValidityState {
    return this.host.validity;
  }

  protected override get focusTarget(): Element {
    return this.selectedSegment?.control ?? this.segments[0]?.control ?? this.host;
  }

  async click(value: string): Promise<void> {
    const segment = this.segments.find((item) => item.value === value);
    if (!segment) throw new Error(`No segment with value "${value}".`);
    await this.user.click(segment.control);
  }

  focus(value?: string): Promise<void> {
    const segment = value
      ? this.segments.find((item) => item.value === value)
      : (this.selectedSegment ?? this.segments[0]);
    segment?.focusControl();
    return Promise.resolve();
  }

  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }
  segmentLabel(value: string): string {
    const segment = this.segments.find((item) => item.value === value);
    return normaliseText(segment?.label || segment?.textContent);
  }
}
