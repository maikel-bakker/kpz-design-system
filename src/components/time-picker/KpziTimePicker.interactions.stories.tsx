import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziTimePickerObject } from './kpzi-time-picker.object';

const meta: Meta = {
  title: 'Components/Time picker/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;
const renders: Story = {
  render: () => <kpzi-time-picker label="Start time" value="09:15" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Start time', {
      user: userEvent,
    });
    await step('The input renders with the theme text token', async () => {
      await expect(component.textColor).toBe(
        tokenColor(component.host, '--kpzi-time-picker-field-text'),
      );
    });
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);
const opens: Story = {
  render: () => <kpzi-time-picker label="Appointment" value="09:15" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Appointment', {
      user: userEvent,
    });
    await step('The clock button opens the modal and focuses the hour', async () => {
      await component.open();
      await expect(component.isOpen).toBe(true);
      await expect(component.focusedElement).toBe(component.hour);
    });
    await step('Cancel closes without changing the value', async () => {
      await component.cancel();
      await expect(component.value).toBe('09:15');
    });
  },
};
export const OpensLight = inTheme('light', opens);
export const OpensDark = inTheme('dark', opens);
const rtlKeys: Story = {
  render: () => <kpzi-time-picker label="RTL time" value="09:15" mode="dial" />,
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'RTL time', {
      user: userEvent,
    });
    await component.open();
    await userEvent.keyboard('{ArrowRight}');
    await expect(component.focusedElement).toBe(component.hour);
    await component.cancel();
  },
};
export const RtlKeysLight = inTheme('light', inDirection('rtl', rtlKeys));
export const RtlKeysDark = inTheme('dark', inDirection('rtl', rtlKeys));
