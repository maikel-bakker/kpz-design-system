import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziTooltipObject } from './kpzi-tooltip.object';

const meta: Meta = {
  title: 'Components/Tooltip/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

const focusAndDescription: Story = {
  render: () => (
    <>
      <button id="tooltip-focus-trigger" aria-label="Edit">
        Edit
      </button>
      <kpzi-tooltip for="tooltip-focus-trigger" show-delay="500">
        Edit draft
      </kpzi-tooltip>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const tooltip = await KpziTooltipObject.find(canvasElement, 'Edit draft', { user: userEvent });
    await step('Focus opens immediately and describes the trigger', async () => {
      await tooltip.focusTrigger();
      await expect(tooltip.isOpen).toBe(true);
      await expect(tooltip.describedBy.split(/\s+/)).toContain(tooltip.host.id);
      await expect(tooltip.trigger.getAttribute('aria-label')).toBe('Edit');
    });
  },
};

export const FocusAndDescriptionLight = inTheme('light', focusAndDescription);
export const FocusAndDescriptionDark = inTheme('dark', focusAndDescription);

const hoverDelayAndDismiss: Story = {
  render: () => (
    <>
      <button id="tooltip-hover-trigger">Edit</button>
      <kpzi-tooltip for="tooltip-hover-trigger" show-delay="20" hide-delay="20">
        Edit draft
      </kpzi-tooltip>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const tooltip = await KpziTooltipObject.find(canvasElement, 'Edit draft', { user: userEvent });
    await step('Hover opens after the configured delay', async () => {
      await tooltip.focusTrigger();
      tooltip.hide();
      await tooltip.hoverTrigger();
      await new Promise((resolve) => window.setTimeout(resolve, 30));
      await expect(tooltip.isOpen).toBe(true);
    });
    await step('Escape hides the tooltip and leaves focus on the trigger', async () => {
      await tooltip.pressEscape();
      await expect(tooltip.isOpen).toBe(false);
      await expect(document.activeElement).toBe(tooltip.trigger);
    });
  },
};

export const HoverDelayAndDismissLight = inTheme('light', hoverDelayAndDismiss);
export const HoverDelayAndDismissDark = inTheme('dark', hoverDelayAndDismiss);

const hoverable: Story = {
  render: () => (
    <>
      <button id="tooltip-hoverable-trigger">Edit</button>
      <kpzi-tooltip for="tooltip-hoverable-trigger" show-delay="0" hide-delay="40">
        Edit draft
      </kpzi-tooltip>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const tooltip = await KpziTooltipObject.find(canvasElement, 'Edit draft', { user: userEvent });
    await step('Moving onto the tooltip keeps it open', async () => {
      await tooltip.hoverTrigger();
      await new Promise((resolve) => window.setTimeout(resolve, 10));
      await userEvent.hover(tooltip.host);
      await new Promise((resolve) => window.setTimeout(resolve, 60));
      await expect(tooltip.isOpen).toBe(true);
    });
  },
};

export const HoverableLight = inTheme('light', hoverable);
export const HoverableDark = inTheme('dark', hoverable);
