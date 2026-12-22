import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import './index';
import { KpziDateRangePickerObject } from './kpzi-date-range-picker.object';

const meta: Meta = { title: 'Components/Date range picker/Interaction tests', tags: ['!autodocs'] };
export default meta;
type Story = StoryObj;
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
      await expect(picker.focusedDate).toBe('2026-12-21');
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
      (canvasElement.querySelector('form') as HTMLFormElement)?.reset();
      await waitFor(() => expect(picker.start).toBe(''));
      await expect(picker.end).toBe('');
    });
  },
};
export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

const semantics: Story = {
  render: () => <kpzi-date-range-picker label="Stay" name="stay" helper="Use DD/MM/YYYY" />,
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDateRangePickerObject.find(canvasElement, 'Stay', { user: userEvent });
    await expect(picker.groupLabel).toBe('Stay');
    await expect(picker.startLabel).toBe('Start date');
    await expect(picker.endLabel).toBe('End date');
    await expect(picker.startDescription).toContain('Use DD/MM/YYYY');
    await expect(picker.endDescription).toContain('Use DD/MM/YYYY');
  },
};
export const SemanticsLight = inTheme('light', semantics);
export const SemanticsDark = inTheme('dark', semantics);

const typingAndConstraints: Story = {
  render: () => (
    <div>
      <kpzi-date-range-picker label="US range" locale="en-US" min="2026-12-01" max="2026-12-31" />
      <kpzi-date-range-picker label="GB range" locale="en-GB" min="2026-12-01" max="2026-12-31" />
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const us = await KpziDateRangePickerObject.find(canvasElement, 'US range', { user: userEvent });
    const gb = await KpziDateRangePickerObject.find(canvasElement, 'GB range', { user: userEvent });
    await us.typeStart('12/21/2026');
    await us.typeEnd('12/24/2026');
    await expect(us.start).toBe('2026-12-21');
    await expect(us.end).toBe('2026-12-24');
    await gb.typeStart('21/12/2026');
    await gb.typeEnd('24/12/2026');
    await expect(gb.start).toBe('2026-12-21');
    await expect(gb.end).toBe('2026-12-24');
    gb.host.start = '2026-12-24';
    gb.host.end = '2026-12-21';
    await expect(gb.hasCustomError).toBe(true);
    gb.host.end = '2027-01-02';
    await expect(gb.hasRangeOverflow).toBe(true);
    gb.host.start = '2026-11-30';
    gb.host.end = '2026-12-21';
    await expect(gb.hasRangeUnderflow).toBe(true);
  },
};
export const TypingAndConstraintsLight = inTheme('light', typingAndConstraints);
export const TypingAndConstraintsDark = inTheme('dark', typingAndConstraints);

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

const modalCancel: Story = {
  render: () => <kpzi-date-range-picker label="Stay" modal start="2026-12-10" end="2026-12-12" />,
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDateRangePickerObject.find(canvasElement, 'Stay', { user: userEvent });
    await picker.open();
    await picker.clickDay('2026-12-20');
    await picker.clickDay('2026-12-24');
    await picker.clickDialogButton('Cancel');
    await waitFor(() => expect(picker.start).toBe('2026-12-10'));
    await expect(picker.end).toBe('2026-12-12');
    await expect(picker.toggleHasFocus).toBe(true);
  },
};
export const ModalCancelLight = inTheme('light', modalCancel);
export const ModalCancelDark = inTheme('dark', modalCancel);
