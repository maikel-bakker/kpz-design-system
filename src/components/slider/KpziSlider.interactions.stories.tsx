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
      await expect(args.onInput).toHaveBeenCalled();
    });
    await step('Home and End use range boundary semantics', async () => {
      await slider.press('{Home}');
      await expect(slider.value).toBe(0);
      await slider.press('{End}');
      await expect(slider.value).toBe(100);
      await expect(args.onChange).toHaveBeenCalled();
    });
  },
});

export const KeyboardLight = inTheme('light', inDirection('ltr', keyboard('ltr')));
export const KeyboardDark = inTheme('dark', inDirection('ltr', keyboard('ltr')));
export const KeyboardRtlLight = inTheme('light', inDirection('rtl', keyboard('rtl')));
export const KeyboardRtlDark = inTheme('dark', inDirection('rtl', keyboard('rtl')));

const discrete: Story = {
  render: () => (
    <kpzi-slider label="Brightness" value={50} min={0} max={100} step={25} ticks labeled />
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Brightness', { user: userEvent });
    await step('Discrete values snap to the configured step', async () => {
      await slider.press('{ArrowRight}');
      await expect(slider.value).toBe(75);
      await expect(slider.valueLabelHidden).toBe(false);
    });
  },
};
export const DiscreteLight = inTheme('light', discrete);
export const DiscreteDark = inTheme('dark', discrete);

const range: Story = {
  render: () => (
    <kpzi-slider label="Price" range value-start={20} value-end={80} min={0} max={100} step={10} />
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Price minimum', { user: userEvent });
    await step('Range mode gives each thumb its own accessible name', async () => {
      await expect(slider.values).toEqual([20, 80]);
      await expect(slider.inputs[1].getAttribute('aria-label')).toBe('Price maximum');
    });
    await step('Thumbs cannot cross', async () => {
      await slider.press('{End}');
      await expect(slider.values).toEqual([80, 80]);
    });
  },
};
export const RangeLight = inTheme('light', range);
export const RangeDark = inTheme('dark', range);

const form: Story = {
  render: () => (
    <form>
      <kpzi-slider label="Volume" name="volume" value={40} />
      <button type="reset">Reset</button>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slider = KpziSliderObject.get(canvasElement, 'Volume', { user: userEvent });
    await slider.press('{End}');
    await step('Reset restores the initial value', async () => {
      await userEvent.click(canvasElement.querySelector('button')!);
      await expect(slider.value).toBe(40);
    });
  },
};
export const FormResetLight = inTheme('light', form);
export const FormResetDark = inTheme('dark', form);
