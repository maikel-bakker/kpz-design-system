import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, spyOn } from 'storybook/test';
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

const oneAtATime: Story = {
  render: () => (
    <>
      <button id="tooltip-first-trigger">Edit</button>
      <kpzi-tooltip for="tooltip-first-trigger">Edit draft</kpzi-tooltip>
      <button id="tooltip-second-trigger">Delete</button>
      <kpzi-tooltip for="tooltip-second-trigger" show-delay="0">
        Delete draft
      </kpzi-tooltip>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const first = await KpziTooltipObject.find(canvasElement, 'Edit draft', { user: userEvent });
    const second = await KpziTooltipObject.find(canvasElement, 'Delete draft', { user: userEvent });
    await step('Opening a second tooltip closes the first', async () => {
      await first.focusTrigger();
      await expect(first.isOpen).toBe(true);
      await second.hoverTrigger();
      await new Promise((resolve) => window.setTimeout(resolve, 10));
      await expect(second.isOpen).toBe(true);
      await expect(first.isOpen).toBe(false);
    });
  },
};

export const OneAtATimeLight = inTheme('light', oneAtATime);
export const OneAtATimeDark = inTheme('dark', oneAtATime);

const missingTrigger: Story = {
  render: () => <kpzi-tooltip for="tooltip-missing-trigger">Orphan tooltip</kpzi-tooltip>,
  play: async ({ canvasElement, userEvent, step }) => {
    const tooltip = await KpziTooltipObject.find(canvasElement, 'Orphan tooltip', {
      user: userEvent,
    });
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await step(
        'A for= naming no element in the tree scope warns once and stays closed',
        async () => {
          tooltip.setFor('tooltip-other-missing-trigger');
          tooltip.show();
          tooltip.show();
          await expect(tooltip.isOpen).toBe(false);
          const calls = warn.mock.calls.filter(([message]) =>
            String(message).includes('for="tooltip-other-missing-trigger"'),
          );
          await expect(calls).toHaveLength(1);
        },
      );
    } finally {
      warn.mockRestore();
    }
  },
};

export const MissingTriggerLight = inTheme('light', missingTrigger);
export const MissingTriggerDark = inTheme('dark', missingTrigger);
