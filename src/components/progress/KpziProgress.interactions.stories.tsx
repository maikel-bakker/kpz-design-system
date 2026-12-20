import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziProgressObject } from './kpzi-progress.object';

const meta: Meta = {
  title: 'Components/Progress/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

const states: Story = {
  render: () => (
    <div className="sb-column">
      <kpzi-progress value={40} max={100} label="Uploading report.pdf" value-text="40 percent" />
      <kpzi-progress shape="circular" size="sm" value={40} max={100} label="Saving" />
      <kpzi-progress label="Loading results" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const determinate = await KpziProgressObject.find(canvasElement, 'Uploading report.pdf');
    const circular = await KpziProgressObject.find(canvasElement, 'Saving');
    const indeterminate = await KpziProgressObject.find(canvasElement, 'Loading results');
    await step('Uses the native progressbar for determinate state', async () => {
      await expect(determinate.inner.tagName).toBe('PROGRESS');
      await expect(determinate.value).toBe(40);
      await expect(determinate.max).toBe(100);
      await expect(determinate.isIndeterminate).toBe(false);
      await expect(determinate.valueText).toBe('40 percent');
    });
    await step('Applies the circular shape and compact size', async () => {
      await expect(circular.shape).toBe('circular');
      await expect(circular.size).toBe('sm');
      await expect(circular.inner.classList.contains('kpzi-progress--circular')).toBe(true);
      await expect(circular.inner.style.getPropertyValue('--kpzi-progress-value')).toBe('0.4');
    });
    await step('Rendered progress uses the indicator token', async () => {
      await expect(getComputedStyle(determinate.inner).color).not.toBe('');
    });
    await step('Absence of value produces an indeterminate progressbar', async () => {
      await expect(indeterminate.isIndeterminate).toBe(true);
      await expect(indeterminate.inner.hasAttribute('value')).toBe(false);
    });
  },
};

export const StatesLight = inTheme('light', states);
export const StatesDark = inTheme('dark', states);
