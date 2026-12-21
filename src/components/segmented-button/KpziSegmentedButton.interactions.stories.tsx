import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziSegmentedButtonObject } from './kpzi-segmented-button.object';

interface Args {
  onChange: () => void;
}
const meta: Meta<Args> = {
  title: 'Components/Segmented button/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj<Args>;

const single = (onChange?: () => void) => (
  <kpzi-segmented-button label="View" name="view" value="day" onChange={onChange}>
    <kpzi-segment value="day" label="Day" selected>
      Day
    </kpzi-segment>
    <kpzi-segment value="week" label="Week">
      Week
    </kpzi-segment>
    <kpzi-segment value="month" label="Month">
      Month
    </kpzi-segment>
  </kpzi-segmented-button>
);

const clickSingle: Story = {
  render: ({ onChange }) => single(onChange),
  args: { onChange: fn() },
  play: async ({ args, canvasElement, userEvent, step }) => {
    const button = KpziSegmentedButtonObject.get(canvasElement, 'View', { user: userEvent });
    await step('The selected segment is rendered and the group is named', async () => {
      await expect(button.selectedValues).toEqual(['day']);
      await expect(button.accessibleName).toBe('View');
    });
    await button.click('week');
    await step('Clicking a segment selects only it and emits one change', async () => {
      await expect(button.selectedValues).toEqual(['week']);
      await expect(button.value).toBe('week');
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
  },
};
export const ClickSingleLight = inTheme('light', clickSingle);
export const ClickSingleDark = inTheme('dark', clickSingle);

const arrowKeys: Story = {
  render: () => single(),
  play: async ({ canvasElement, userEvent, step }) => {
    const button = KpziSegmentedButtonObject.get(canvasElement, 'View', { user: userEvent });
    await button.focus('day');
    await button.press('ArrowRight');
    await step('Arrow Right moves, selects and focuses the next segment', async () => {
      await expect(button.selectedValues).toEqual(['week']);
      await expect(button.isFocused).toBe(true);
    });
    await button.press('ArrowRight');
    await button.press('ArrowRight');
    await expect(button.selectedValues).toEqual(['day']);
  },
};
export const ArrowKeysLight = inTheme('light', inDirection('ltr', arrowKeys));
export const ArrowKeysDark = inTheme('dark', inDirection('ltr', arrowKeys));
export const ArrowKeysRtlLight = inTheme('light', inDirection('rtl', arrowKeys));
export const ArrowKeysRtlDark = inTheme('dark', inDirection('rtl', arrowKeys));

const multiple: Story = {
  render: ({ onChange }) => (
    <kpzi-segmented-button label="Filters" name="filters" multiple onChange={onChange}>
      <kpzi-segment value="open" label="Open">
        Open
      </kpzi-segment>
      <kpzi-segment value="assigned" label="Assigned">
        Assigned
      </kpzi-segment>
      <kpzi-segment value="closed" label="Closed">
        Closed
      </kpzi-segment>
    </kpzi-segmented-button>
  ),
  args: { onChange: fn() },
  play: async ({ args, canvasElement, userEvent, step }) => {
    const button = KpziSegmentedButtonObject.get(canvasElement, 'Filters', { user: userEvent });
    await button.click('open');
    await button.click('assigned');
    await step('Multiple mode toggles independently and keeps every segment tabbable', async () => {
      await expect(button.selectedValues).toEqual(['open', 'assigned']);
      await expect(button.segments.every((segment) => segment.control.tabIndex === 0)).toBe(true);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    });
    await button.focus('open');
    await button.press(' ');
    await expect(button.selectedValues).toEqual(['assigned']);
  },
};
export const MultipleLight = inTheme('light', multiple);
export const MultipleDark = inTheme('dark', multiple);

const form: Story = {
  render: () => (
    <form>
      <kpzi-segmented-button label="View" name="view" value="week" required>
        <kpzi-segment value="day" label="Day">
          Day
        </kpzi-segment>
        <kpzi-segment value="week" label="Week" selected>
          Week
        </kpzi-segment>
      </kpzi-segmented-button>
      <button type="submit">Submit</button>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const button = KpziSegmentedButtonObject.get(canvasElement, 'View', { user: userEvent });
    const formElement = within(canvasElement).getByRole('form');
    await step('The selected value is exposed through form data', async () => {
      const data = new FormData(formElement as HTMLFormElement);
      await expect(data.get('view')).toBe('week');
      await expect(button.validity.valid).toBe(true);
    });
  },
};
export const FormLight = inTheme('light', form);
export const FormDark = inTheme('dark', form);
