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
  /** Whether the track runs right-to-left. */
  get isRtl(): boolean {
    return getComputedStyle(this.renderedTrack).direction === 'rtl';
  }

  /** The active track's start and end, in px from the track's inline-start edge. */
  get activeTrack(): { start: number; end: number } {
    const after = getComputedStyle(this.renderedTrack, '::after');
    const start = parseFloat(after.insetInlineStart);
    return { start, end: start + parseFloat(after.inlineSize) };
  }

  /** The centre of thumb `index`, in px from the track's inline-start edge. */
  thumbCentre(index = 0): number {
    const input = this.inputs[index];
    const width = this.renderedTrack.getBoundingClientRect().width;
    const thumb =
      parseFloat(getComputedStyle(this.host).getPropertyValue('--kpzi-slider-thumb-width')) || 4;
    const fraction =
      (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
    return thumb / 2 + fraction * (width - thumb);
  }

  /** Tick marks drawn, and how many of them sit on the active track. */
  get ticks(): { count: number; active: number } {
    return {
      count: this.shadow.querySelectorAll('.kpzi-slider__tick').length,
      active: this.shadow.querySelectorAll('.kpzi-slider__tick--active').length,
    };
  }

  /** Whether thumb `index`'s value label is shown. */
  valueLabelVisible(index = 0): boolean {
    const label = this.shadow.querySelectorAll<HTMLElement>('.kpzi-slider__value')[index];
    return Boolean(label) && getComputedStyle(label).visibility === 'visible';
  }

  /** The text of thumb `index`'s value label. */
  valueLabel(index = 0): string {
    return normaliseText(this.shadow.querySelectorAll('.kpzi-slider__value')[index]?.textContent);
  }

  /** The value label's centre relative to its thumb's centre, in px (0 when centred). */
  valueLabelOffset(index = 0): number {
    const labels = this.shadow.querySelectorAll('.kpzi-slider__value-text');
    const label = labels[index]?.getBoundingClientRect();
    const track = this.renderedTrack.getBoundingClientRect();
    if (!label) return Number.NaN;
    const centre = label.left + label.width / 2;
    const fromStart = this.isRtl ? track.right - centre : centre - track.left;
    return fromStart - this.thumbCentre(index);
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

  /** Presses the track at `fraction` (0 to 1) of the scale, measured from the inline start. */
  async pressTrackAt(fraction: number): Promise<void> {
    const track = this.renderedTrack;
    const rect = track.getBoundingClientRect();
    const offset = fraction * rect.width;
    const clientX = this.isRtl ? rect.right - offset : rect.left + offset;
    await this.user.pointer({
      keys: '[MouseLeft]',
      target: track,
      coords: { clientX, clientY: rect.top + rect.height / 2 },
    });
  }

  /** Resets the slider's form. */
  resetForm(): void {
    this.host.form?.reset();
  }
}
