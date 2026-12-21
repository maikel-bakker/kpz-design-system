import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SLIDER_TAG } from './index';
import type { KpziSlider } from './kpzi-slider';

export class KpziSliderObject extends KpziComponentObject<KpziSlider> {
  static readonly tag = KPZI_SLIDER_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSliderObject[] {
    return [...root.querySelectorAll<KpziSlider>(KPZI_SLIDER_TAG)].map(
      (host) => new KpziSliderObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSliderObject {
    return pickOne(
      KpziSliderObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_SLIDER_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSliderObject> {
    return waitForObject(() => KpziSliderObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziSlider, user?: KpziUser): KpziSliderObject {
    return new KpziSliderObject(host, user);
  }

  get inputs(): HTMLInputElement[] {
    return [...this.shadow.querySelectorAll<HTMLInputElement>('.kpzi-slider__input')];
  }
  get input(): HTMLInputElement {
    const input = this.inputs[0];
    if (!input) throw new Error('<kpzi-slider> rendered no native range input.');
    return input;
  }
  get accessibleName(): string {
    return normaliseText(this.input.getAttribute('aria-label'));
  }
  get value(): number {
    return this.input.valueAsNumber;
  }
  get values(): number[] {
    return this.inputs.map((input) => input.valueAsNumber);
  }
  get isDisabled(): boolean {
    return this.input.disabled;
  }
  get isInvalid(): boolean {
    return this.input.getAttribute('aria-invalid') === 'true';
  }
  get description(): string {
    const id = this.input.getAttribute('aria-describedby');
    return normaliseText(id ? this.shadow.getElementById(id)?.textContent : '');
  }
  get renderedTrack(): HTMLElement {
    const track = this.shadow.querySelector<HTMLElement>('.kpzi-slider__track');
    if (!track) throw new Error('<kpzi-slider> rendered no track.');
    return track;
  }
  get activeTrackWidth(): number {
    return this.renderedTrack.getBoundingClientRect().width;
  }
  get valueLabelHidden(): boolean {
    return Boolean(this.shadow.querySelector<HTMLElement>('.kpzi-slider__value')?.hidden ?? true);
  }
  protected override get focusTarget(): Element {
    return this.input;
  }

  focus(): Promise<void> {
    this.input.focus();
    return Promise.resolve();
  }
  async press(key: string): Promise<void> {
    await this.focus();
    await this.user.keyboard(key);
  }
  async click(): Promise<void> {
    await this.user.click(this.input);
  }
}
