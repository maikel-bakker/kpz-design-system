import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import './index';
import { KpziDateRangePickerObject } from './kpzi-date-range-picker.object';

const meta: Meta = { title: 'Components/Date range picker/Interaction tests', tags: ['!autodocs'] };
export default meta;
type Story = StoryObj;
const dayName = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));

const selection: Story = {
  render: () => (
    <form>
      <kpzi-date-range-picker label="Stay" name="stay" min="2026-12-01" max="2026-12-31" />
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDateRangePickerObject.find(canvasElement, 'Stay', { user: userEvent });
    await step('Selects start and end dates in the docked calendar', async () => {
      await picker.open();
      await picker.clickDay('2026-12-21');
      await expect(picker.start).toBe('');
      await picker.clickDay('2026-12-24');
      await waitFor(() => expect(picker.start).toBe('2026-12-21'));
      await expect(picker.end).toBe('2026-12-24');
      await expect(picker.inRangeCount).toBeGreaterThan(0);
      await expect(picker.toggleHasFocus).toBe(true);
    });
    await step('Uses two explicit form entries', async () => {
      const values = [
        ...new FormData(
          canvasElement.querySelector('form') ?? document.createElement('form'),
        ).entries(),
      ];
      await expect(values).toContainEqual(['stay-start', '2026-12-21']);
      await expect(values).toContainEqual(['stay-end', '2026-12-24']);
    });
  },
};
export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

const keyboard: Story = {
  render: () => (
    <div dir="rtl">
      <kpzi-date-range-picker label="Stay" start="2026-12-21" />
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDateRangePickerObject.find(canvasElement, 'Stay', { user: userEvent });
    await picker.open();
    await expect(picker.focusedDay).toContain('21, 2026');
    await picker.press('{ArrowLeft}');
    await expect(picker.focusedDay).not.toBe('');
    await picker.press('{ArrowDown}');
    await expect(picker.tabStops).toHaveLength(1);
  },
};
export const KeyboardRtlLight = inTheme('light', inDirection('rtl', keyboard));
export const KeyboardRtlDark = inTheme('dark', inDirection('rtl', keyboard));

const modal: Story = {
  render: () => (
    <kpzi-date-range-picker label="Stay" modal name="stay" min="2026-12-01" max="2026-12-31" />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDateRangePickerObject.find(canvasElement, 'Stay', { user: userEvent });
    await picker.open();
    await expect(picker.isModal).toBe(true);
    await picker.clickDay('2026-12-21');
    await picker.clickDay('2026-12-24');
    await picker.clickDialogButton('OK');
    await waitFor(() => expect(picker.start).toBe('2026-12-21'));
    await expect(picker.end).toBe('2026-12-24');
  },
};
export const ModalLight = inTheme('light', modal);
export const ModalDark = inTheme('dark', modal);
