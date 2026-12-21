import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inDirection, inTheme, tokenColor, type KpziDirection } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziSliderObject } from './kpzi-slider.object';

interface Args {
  onInput: (value: number) => void;
  onChange: (value: number) => void;
}

const meta: Meta<Args> = {
  title: 'Components/Slider/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onInput: fn(), onChange: fn() },
};

export default meta;
type Story = StoryObj<Args>;

const semantics: Story = {
  render: () => <kpzi-slider label="Volume" value={40} min={0} max={100} />,
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Volume', { user: userEvent });
    await step('Exposes a named native slider', async () => {
      await expect(slider.accessibleName).toBe('Volume');
      await expect(slider.input.getAttribute('role')).toBe(null);
      await expect(slider.input.type).toBe('range');
      await expect(slider.value).toBe(40);
    });
    await step('The track is rendered from the slider token layer', async () => {
      await expect(slider.renderedTrack.getBoundingClientRect().width).toBeGreaterThan(0);
      await expect(tokenColor(slider.host, '--kpzi-slider-thumb')).toBeTruthy();
    });
  },
};
export const SemanticsLight = inTheme('light', semantics);
export const SemanticsDark = inTheme('dark', semantics);

const keyboard = (direction: KpziDirection): Story => ({
  render: ({ onInput, onChange }) => (
    <kpzi-slider
      label="Brightness"
      value={40}
      min={0}
      max={100}
      step={10}
      onInput={(event) => onInput(event.currentTarget.value)}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Brightness', { user: userEvent });
    await step(`Arrow keys move by step in ${direction.toUpperCase()}`, async () => {
      await slider.press('{ArrowRight}');
      await expect(slider.isFocused).toBe(true);
      await expect(slider.value).toBe(direction === 'rtl' ? 30 : 50);
      await slider.press('{ArrowLeft}');
      await expect(slider.value).toBe(40);
    });
    await step('Each key fires input and change once, with the new value', async () => {
      await expect(args.onInput).toHaveBeenCalledTimes(2);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
      await expect(args.onChange).toHaveBeenLastCalledWith(40);
    });
    await step('Home and End go to the ends of the scale', async () => {
      await slider.press('{Home}');
      await expect(slider.value).toBe(0);
      await slider.press('{End}');
      await expect(slider.value).toBe(100);
    });
  },
});

export const KeyboardLight = inTheme('light', inDirection('ltr', keyboard('ltr')));
export const KeyboardDark = inTheme('dark', inDirection('ltr', keyboard('ltr')));
export const KeyboardRtlLight = inTheme('light', inDirection('rtl', keyboard('rtl')));
export const KeyboardRtlDark = inTheme('dark', inDirection('rtl', keyboard('rtl')));

const fill = (direction: KpziDirection): Story => ({
  render: () => (
    <div style={{ inlineSize: '320px' }}>
      <kpzi-slider label="Volume" value={25} labeled />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Volume', { user: userEvent });
    await step(
      `The active track runs from the inline start to the thumb (${direction})`,
      async () => {
        await expect(slider.isRtl).toBe(direction === 'rtl');
        const { start, end } = slider.activeTrack;
        await expect(start).toBe(0);
        await expect(Math.abs(end - slider.thumbCentre())).toBeLessThanOrEqual(3);
      },
    );
    await step('The value label shows while the thumb is focused, centred over it', async () => {
      await expect(slider.valueLabelVisible()).toBe(false);
      await slider.press('{ArrowUp}');
      await expect(slider.valueLabelVisible()).toBe(true);
      await expect(slider.valueLabel()).toBe('26');
      await expect(Math.abs(slider.valueLabelOffset())).toBeLessThanOrEqual(3);
    });
  },
});

export const FillLight = inTheme('light', inDirection('ltr', fill('ltr')));
export const FillDark = inTheme('dark', inDirection('ltr', fill('ltr')));
export const FillRtlLight = inTheme('light', inDirection('rtl', fill('rtl')));
export const FillRtlDark = inTheme('dark', inDirection('rtl', fill('rtl')));

const discrete: Story = {
  render: () => (
    <kpzi-slider label="Brightness" value={50} min={0} max={100} step={25} ticks labeled />
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Brightness', { user: userEvent });
    await step('A tick at each step, marked active up to the value', async () => {
      await expect(slider.ticks).toEqual({ count: 5, active: 3 });
    });
    await step('Discrete values snap to the step', async () => {
      await slider.press('{ArrowRight}');
      await expect(slider.value).toBe(75);
      await expect(slider.ticks).toEqual({ count: 5, active: 4 });
      await expect(slider.valueLabelVisible()).toBe(true);
    });
  },
};
export const DiscreteLight = inTheme('light', discrete);
export const DiscreteDark = inTheme('dark', discrete);

const range = (direction: KpziDirection): Story => ({
  render: ({ onChange }) => (
    <div style={{ inlineSize: '320px' }}>
      <kpzi-slider
        label="Price"
        label-start="Minimum price"
        label-end="Maximum price"
        value-text-start="€20"
        value-text-end="€80"
        range
        value-start={20}
        value-end={80}
        min={0}
        max={100}
        step={10}
        onChange={(event) => onChange(event.currentTarget.valueEnd)}
      />
    </div>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Minimum price', { user: userEvent });
    await step('Each thumb has its own name and value text', async () => {
      await expect(slider.values).toEqual([20, 80]);
      await expect(slider.inputs[1].getAttribute('aria-label')).toBe('Maximum price');
      await expect(slider.inputs.map((input) => input.getAttribute('aria-valuetext'))).toEqual([
        '€20',
        '€80',
      ]);
    });
    await step(`The active track spans the two thumbs (${direction})`, async () => {
      const { start, end } = slider.activeTrack;
      await expect(Math.abs(start - slider.thumbCentre(0))).toBeLessThanOrEqual(3);
      await expect(Math.abs(end - slider.thumbCentre(1))).toBeLessThanOrEqual(3);
    });
    await step('Pressing the track moves the nearest thumb there', async () => {
      await slider.pressTrackAt(0.02);
      await expect(slider.values).toEqual([0, 80]);
      await slider.pressTrackAt(0.98);
      await expect(slider.values).toEqual([0, 100]);
      await expect(args.onChange).toHaveBeenLastCalledWith(100);
    });
    await step('Thumbs cannot cross', async () => {
      await slider.press('{End}');
      await expect(slider.values).toEqual([100, 100]);
    });
  },
});
export const RangeLight = inTheme('light', inDirection('ltr', range('ltr')));
export const RangeDark = inTheme('dark', inDirection('ltr', range('ltr')));
export const RangeRtlLight = inTheme('light', inDirection('rtl', range('rtl')));
export const RangeRtlDark = inTheme('dark', inDirection('rtl', range('rtl')));

const form: Story = {
  render: () => (
    <form>
      <kpzi-slider label="Volume" name="volume" value={40} />
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Volume', { user: userEvent });
    await slider.press('{End}');
    await expect(slider.value).toBe(100);
    await step('Reset restores the initial value', async () => {
      slider.resetForm();
      await expect(slider.value).toBe(40);
    });
  },
};
export const FormResetLight = inTheme('light', form);
export const FormResetDark = inTheme('dark', form);

const rangeForm: Story = {
  render: () => (
    <form>
      <kpzi-slider label="Price" name="price" range value-start={20} value-end={80} />
    </form>
  ),
  play: async ({ canvasElement, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Minimum Price', { user: undefined });
    await step('Range form entries use derived names', async () => {
      const data = new FormData(slider.host.form!);
      await expect(data.get('price-start')).toBe('20');
      await expect(data.get('price-end')).toBe('80');
    });
  },
};
export const RangeFormLight = inTheme('light', rangeForm);
export const RangeFormDark = inTheme('dark', rangeForm);
