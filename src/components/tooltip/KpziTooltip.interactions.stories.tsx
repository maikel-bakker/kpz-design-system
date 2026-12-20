import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useRef } from 'react';
import { inDirection, inTheme } from '../../testing';
import '../dialog/index';
import type {} from '../dialog/jsx';
import type { KpziDialog } from '../dialog/kpzi-dialog';
import { KpziDialogObject } from '../dialog/kpzi-dialog.object';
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
      <button
        id="tooltip-focus-trigger"
        className="kpzi-button kpzi-button--secondary"
        aria-label="Edit"
      >
        Edit
      </button>
      <kpzi-tooltip for="tooltip-focus-trigger" show-delay={500}>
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
      <button id="tooltip-hover-trigger" className="kpzi-button kpzi-button--secondary">
        Edit
      </button>
      <kpzi-tooltip for="tooltip-hover-trigger" show-delay={20} hide-delay={20}>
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
      <button id="tooltip-hoverable-trigger" className="kpzi-button kpzi-button--secondary">
        Edit
      </button>
      <kpzi-tooltip for="tooltip-hoverable-trigger" show-delay={0} hide-delay={40}>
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

const OFFSET = 4;
const near = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);

/** A trigger in the middle of the canvas and one at its top edge, where block-start has no room. */
const positioned: Story = {
  render: () => (
    <div style={{ blockSize: '60vh', display: 'grid', placeItems: 'center' }}>
      <button
        id="tooltip-top-trigger"
        className="kpzi-button kpzi-button--secondary"
        style={{ position: 'fixed', insetBlockStart: 0, insetInlineStart: '40%' }}
      >
        Top
      </button>
      <kpzi-tooltip for="tooltip-top-trigger" show-delay={0}>
        Flipped below
      </kpzi-tooltip>
      <button id="tooltip-centre-trigger" className="kpzi-button kpzi-button--secondary">
        Centre
      </button>
      <kpzi-tooltip for="tooltip-centre-trigger" show-delay={0}>
        Above and centred
      </kpzi-tooltip>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const centre = await KpziTooltipObject.find(canvasElement, 'Above and centred', {
      user: userEvent,
    });
    const top = await KpziTooltipObject.find(canvasElement, 'Flipped below', { user: userEvent });
    await step('Opens visibly above the trigger, centred on it', async () => {
      centre.host.show();
      await expect(await centre.settledOpacity()).toBe(1);
      await near(centre.rect.bottom, centre.triggerRect.top - OFFSET);
      await near(
        centre.rect.left + centre.rect.width / 2,
        centre.triggerRect.left + centre.triggerRect.width / 2,
      );
      centre.hide();
    });
    await step('Flips below a trigger at the top edge', async () => {
      top.host.show();
      await near(top.rect.top, top.triggerRect.bottom + OFFSET);
      await near(
        top.rect.left + top.rect.width / 2,
        top.triggerRect.left + top.triggerRect.width / 2,
      );
      top.hide();
    });
  },
};

export const PositionedLight = inTheme('light', positioned);
export const PositionedDark = inTheme('dark', positioned);
export const PositionedRtlLight = inTheme('light', inDirection('rtl', positioned));
export const PositionedRtlDark = inTheme('dark', inDirection('rtl', positioned));

function TooltipInDialog() {
  const dialog = useRef<KpziDialog>(null);
  return (
    <>
      <kpzi-button onClick={() => dialog.current?.show()}>Open dialog</kpzi-button>
      <kpzi-dialog ref={dialog} headline="Edit draft">
        <button id="tooltip-dialog-trigger" className="kpzi-button kpzi-button--secondary">
          Format
        </button>
        <kpzi-tooltip for="tooltip-dialog-trigger" show-delay={0}>
          Text formatting
        </kpzi-tooltip>
      </kpzi-dialog>
    </>
  );
}

const escapeInDialog: Story = {
  render: () => <TooltipInDialog />,
  play: async ({ canvasElement, userEvent, step }) => {
    const dialog = await KpziDialogObject.find(canvasElement, 'Edit draft', { user: userEvent });
    const tooltip = await KpziTooltipObject.find(canvasElement, 'Text formatting', {
      user: userEvent,
    });
    dialog.host.show();
    await step('The first Escape closes only the tooltip', async () => {
      tooltip.trigger.focus();
      tooltip.host.show();
      await expect(tooltip.isOpen).toBe(true);
      await tooltip.pressEscape();
      await expect(tooltip.isOpen).toBe(false);
      await expect(dialog.isOpen).toBe(true);
    });
    await step('The next Escape closes the dialog', async () => {
      await tooltip.pressEscape();
      await expect(dialog.isOpen).toBe(false);
    });
  },
};

export const EscapeInDialogLight = inTheme('light', escapeInDialog);
export const EscapeInDialogDark = inTheme('dark', escapeInDialog);
