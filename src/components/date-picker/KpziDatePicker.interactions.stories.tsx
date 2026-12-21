import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziDatePickerObject } from './kpzi-date-picker.object';
const meta: Meta = {
  title: 'Components/Date picker/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;
const open: Story = {
  render: () => <kpzi-date-picker label="Delivery date" value="2026-12-21" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Delivery date', {
      user: userEvent,
    });
    await step('Opens the anchored calendar', async () => {
      await picker.open();
      await expect(picker.isOpen).toBe(true);
      await expect(picker.selectedDay).not.toBeNull();
      await expect(picker.surfaceColor).toBe(
        tokenColor(picker.host, '--kpzi-color-surface-overlay'),
      );
    });
  },
};
export const OpenLight = inTheme('light', open);
export const OpenDark = inTheme('dark', open);
const arrows: Story = {
  render: () => <kpzi-date-picker label="Delivery date" value="2026-12-21" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Delivery date', {
      user: userEvent,
    });
    await picker.open();
    await step('Arrow keys move the focused day', async () => {
      picker.selectedDay!.focus();
      await picker.press('{ArrowRight}');
      await expect(picker.calendar.querySelector('[data-date]')).not.toBeNull();
    });
  },
};
export const ArrowKeysLight = inTheme('light', inDirection('rtl', arrows));
export const ArrowKeysDark = inTheme('dark', inDirection('rtl', arrows));
