import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import type { Mock } from 'storybook/test';
import '../../icons/info';
import { inDirection, inTheme } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import './index';
import type {} from './jsx';
import { KpziPopoverObject } from './kpzi-popover.object';

/**
 * Interaction tests for `<kpzi-popover>`. Each behaviour is exported once per theme (`inTheme`);
 * placement, which depends on direction, also right-to-left (`inDirection`). All interaction with
 * the popover goes through `KpziPopoverObject`. Run them with `npm run test-storybook`.
 *
 * Several stories end with the popover open, so the accessibility checks that run after the play
 * function cover the open popover in both themes.
 */

interface InteractionArgs {
  onToggle: Mock<(newState: string) => void>;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Popover/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onToggle: fn() },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

/** Allowed difference, in CSS pixels, between edges that should line up. */
const EDGE = 1.5;

const anchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && CSS.supports('anchor-name: --kpzi-anchor-test');

const listen = (popover: KpziPopoverObject, args: InteractionArgs) => {
  popover.host.addEventListener('toggle', (event) => args.onToggle(event.newState));
};

// ---- Pointer: open, name, focus, placement, close ----

const pointer: Story = {
  render: () => (
    <kpzi-popover heading="Two-step verification">
      <button slot="trigger" type="button" className="kpzi-button">
        Why do we ask?
      </button>
      <p>
        A code from your phone keeps your account safe. <a href="#how">How it works</a>
      </p>
    </kpzi-popover>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'Two-step verification', {
      user: userEvent,
    });
    listen(popover, args);

    await step('Closed at first; the wrapped trigger says it is collapsed', async () => {
      await expect(popover.mode).toBe('wrap');
      await expect(popover.isOpen).toBe(false);
      await expect(popover.triggerExpanded).toBe('false');
    });

    await step('A click on the trigger opens it and fires toggle', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
      await expect(popover.hasOpenAttribute).toBe(true);
      await expect(popover.triggerExpanded).toBe('true');
      await waitFor(() => expect(args.onToggle).toHaveBeenCalledWith('open'));
    });

    await step('It is a dialog named by its heading', async () => {
      await expect(popover.role).toBe('dialog');
      await expect(popover.dialog.getAttribute('aria-labelledby')).toBe(popover.headingElement.id);
      await expect(popover.accessibleName).toBe('Two-step verification');
    });

    await step('Focus moves to the first focusable element, the link', async () => {
      await expect(popover.containsFocus).toBe(true);
      await expect(popover.focusedElement).toBe(popover.bodyLink);
    });

    await step('It renders below the trigger, aligned to its start edge', async () => {
      if (!anchorPositioning()) return; // Progressive enhancement until #118.
      const trigger = popover.triggerRect;
      const box = popover.popoverRect;
      await expect(box.top).toBeGreaterThanOrEqual(trigger.bottom);
      await expect(box.top - trigger.bottom).toBeLessThan(8);
      await expect(Math.abs(box.left - trigger.left)).toBeLessThan(EDGE);
      await expect(popover.computedStyle.boxShadow).not.toBe('none');
    });

    await step('A click inside keeps it open', async () => {
      await popover.clickInside();
      await expect(popover.isOpen).toBe(true);
    });

    await step('A second click on the trigger closes it; focus is on the trigger', async () => {
      await popover.clickTrigger();
      await popover.waitForClosed();
      await expect(popover.hasOpenAttribute).toBe(false);
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerHasFocus).toBe(true);
      await waitFor(() => expect(args.onToggle).toHaveBeenLastCalledWith('closed'));
    });

    await step('Open again, so the accessibility checks cover the open popover', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
    });
  },
};

export const PointerLight = inTheme('light', pointer);
export const PointerDark = inTheme('dark', pointer);

// ---- Keyboard: Enter, Space, Escape, focus on the container ----

const keyboard: Story = {
  render: () => (
    <kpzi-popover label="About auto-archive">
      <button
        slot="trigger"
        type="button"
        className="kpzi-icon-button"
        aria-label="About auto-archive"
      >
        <kpzi-icon name="info"></kpzi-icon>
      </button>
      Conversations with no new messages for 30 days move to the archive.
    </kpzi-popover>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'About auto-archive', {
      user: userEvent,
    });

    await step('Focus on the trigger alone does not open it', async () => {
      await popover.focusTrigger();
      await expect(popover.triggerHasFocus).toBe(true);
      await expect(popover.isOpen).toBe(false);
    });

    await step('Enter opens it; with nothing focusable inside, focus moves to it', async () => {
      await popover.pressEnterOnTrigger();
      await popover.waitForOpen();
      await expect(popover.triggerExpanded).toBe('true');
      await expect(popover.containerHasFocus).toBe(true);
      await expect(popover.accessibleName).toBe('About auto-archive');
    });

    await step('Escape closes it and returns focus to the trigger', async () => {
      await popover.pressEscape();
      await popover.waitForClosed();
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerHasFocus).toBe(true);
    });

    await step('Space opens it too; focus moves into it', async () => {
      await popover.pressSpaceOnTrigger();
      await popover.waitForOpen();
      await expect(popover.containerHasFocus).toBe(true);
    });

    await step('Tab out leaves it open (non-modal, no trap; #168)', async () => {
      await popover.pressTab();
      await expect(popover.containsFocus).toBe(false);
      await expect(popover.isOpen).toBe(true);
    });

    await step('Enter on the trigger of the open popover closes it', async () => {
      await popover.pressEnterOnTrigger();
      await popover.waitForClosed();
      await expect(popover.triggerHasFocus).toBe(true);
      await expect(popover.triggerExpanded).toBe('false');
    });
  },
};

export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

// ---- Light dismiss ----

const lightDismiss: Story = {
  render: () => (
    <kpzi-popover heading="Rename board">
      <button slot="trigger" type="button" className="kpzi-button">
        Rename
      </button>
      <kpzi-button slot="actions" variant="tertiary">
        Cancel
      </kpzi-button>
    </kpzi-popover>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'Rename board', {
      user: userEvent,
    });

    await step('Open it: focus moves to the first action', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
      await expect(popover.actionsShown).toBe(true);
      await expect(popover.containsFocus).toBe(true);
    });

    await step('A click outside closes it and returns focus to the trigger', async () => {
      await popover.clickOutside();
      await popover.waitForClosed();
      await expect(popover.triggerExpanded).toBe('false');
      await waitFor(() => expect(popover.triggerHasFocus).toBe(true));
    });

    await step('hide() closes it the same way', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
      await expect(popover.containsFocus).toBe(true);
      popover.host.hide();
      await popover.waitForClosed();
      await waitFor(() => expect(popover.triggerHasFocus).toBe(true));
    });
  },
};

export const LightDismissLight = inTheme('light', lightDismiss);
export const LightDismissDark = inTheme('dark', lightDismiss);

// ---- Trigger named by for ----

const forAttribute: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-2)' }}>
      <button type="button" className="kpzi-button kpzi-button--tertiary">
        Bold
      </button>
      <button type="button" className="kpzi-button kpzi-button--tertiary" id="for-test-trigger">
        Text size
      </button>
      <kpzi-popover heading="Text size" for="for-test-trigger" id="for-test-popover">
        Sizes follow the type scale.
        <kpzi-button slot="actions" variant="tertiary">
          Reset
        </kpzi-button>
      </kpzi-popover>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'Text size', {
      user: userEvent,
    });

    await step('for finds the trigger; the host is the popover', async () => {
      await expect(popover.mode).toBe('for');
      await expect(popover.popoverElement).toBe(popover.host);
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerControls).toBe('for-test-popover');
    });

    await step('Enter on the trigger opens it; focus moves to the action', async () => {
      await popover.pressEnterOnTrigger();
      await popover.waitForOpen();
      await expect(popover.triggerExpanded).toBe('true');
      await expect(popover.containsFocus).toBe(true);
    });

    await step('It renders below the trigger, aligned to its start edge', async () => {
      if (!anchorPositioning()) return; // Progressive enhancement until #118.
      const trigger = popover.triggerRect;
      const box = popover.popoverRect;
      await expect(box.top).toBeGreaterThanOrEqual(trigger.bottom);
      await expect(Math.abs(box.left - trigger.left)).toBeLessThan(EDGE);
    });

    await step('Escape closes it and returns focus to the trigger', async () => {
      await popover.pressEscape();
      await popover.waitForClosed();
      await expect(popover.triggerHasFocus).toBe(true);
      await expect(popover.triggerExpanded).toBe('false');
    });

    await step('A pointer click opens it again', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
    });
  },
};

export const ForAttributeLight = inTheme('light', forAttribute);
export const ForAttributeDark = inTheme('dark', forAttribute);

// ---- The same trigger switches from for to wrap ----

const modeChange: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-2)' }}>
      <button type="button" className="kpzi-button" id="mode-test-trigger">
        Text size
      </button>
      <kpzi-popover heading="Text size" for="mode-test-trigger" id="mode-test-popover">
        Sizes follow the type scale.
        <kpzi-button slot="actions" variant="tertiary">
          Reset
        </kpzi-button>
      </kpzi-popover>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'Text size', {
      user: userEvent,
    });
    const trigger = popover.trigger;

    await step('Open with the trigger named by for', async () => {
      await expect(popover.mode).toBe('for');
      await popover.clickTrigger();
      await popover.waitForOpen();
      await expect(popover.popoverElement).toBe(popover.host);
      await expect(popover.triggerControls).toBe('mode-test-popover');
    });

    await step('Move the trigger into slot="trigger" (app markup changes)', async () => {
      trigger?.setAttribute('slot', 'trigger');
      if (trigger) popover.host.prepend(trigger);
      await waitFor(() => expect(popover.mode).toBe('wrap'));
    });

    await step('Still open, now on the inner popup; ARIA follows the mode', async () => {
      await popover.waitForOpen();
      await expect(popover.host.hasAttribute('popover')).toBe(false);
      await expect(popover.popoverElement).toBe(popover.dialog);
      await expect(popover.triggerExpanded).toBe('true');
      await expect(popover.triggerControls).toBeNull();
    });

    await step('Anchored again: below the trigger, aligned to its start edge', async () => {
      if (!anchorPositioning()) return; // Progressive enhancement until #118.
      const box = popover.popoverRect;
      const triggerBox = popover.triggerRect;
      await expect(box.top).toBeGreaterThanOrEqual(triggerBox.bottom);
      await expect(Math.abs(box.left - triggerBox.left)).toBeLessThan(EDGE);
    });

    await step('Escape closes it and returns focus to the trigger', async () => {
      await popover.focusTrigger();
      await popover.pressEscape();
      await popover.waitForClosed();
      await expect(popover.triggerHasFocus).toBe(true);
      await expect(popover.triggerExpanded).toBe('false');
    });
  },
};

export const ModeChangeLight = inTheme('light', modeChange);
export const ModeChangeDark = inTheme('dark', modeChange);

// ---- KPZI button trigger ----

const kpziButtonTrigger: Story = {
  render: () => (
    <kpzi-popover heading="Filters">
      <kpzi-button slot="trigger">Filters</kpzi-button>
      Filters apply to this view only.
    </kpzi-popover>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'Filters', { user: userEvent });

    await step('The inner button exposes its collapsed dialog state', async () => {
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerHasPopup).toBe('dialog');
    });
    await step('A click on the inner button opens it; focus moves to the container', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
      await expect(popover.triggerExpanded).toBe('true');
      await expect(popover.containerHasFocus).toBe(true);
    });

    await step('Escape returns focus to the inner button of the trigger', async () => {
      await popover.pressEscape();
      await popover.waitForClosed();
      await expect(popover.triggerHasFocus).toBe(true);
      await expect(popover.focusedElement).toBe(popover.triggerControl);
    });

    await step('The inner button exposes its collapsed state again', async () => {
      await expect(popover.triggerExpanded).toBe('false');
    });
  },
};

export const KpziButtonTriggerLight = inTheme('light', kpziButtonTrigger);
export const KpziButtonTriggerDark = inTheme('dark', kpziButtonTrigger);

const kpziForTrigger: Story = {
  render: () => (
    <div>
      <kpzi-icon-button id="popover-trigger-first" label="Details">
        <kpzi-icon name="info"></kpzi-icon>
      </kpzi-icon-button>
      <kpzi-icon-button id="popover-trigger-second" label="Other details">
        <kpzi-icon name="info"></kpzi-icon>
      </kpzi-icon-button>
      <kpzi-popover for="popover-trigger-first" id="popover-for-custom" heading="Details">
        More information.
      </kpzi-popover>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const popover = await KpziPopoverObject.find(canvasElement, 'Details', { user: userEvent });
    await step(
      'The inner control exposes the dialog state without a cross-shadow idref',
      async () => {
        await expect(popover.triggerExpanded).toBe('false');
        await expect(popover.triggerHasPopup).toBe('dialog');
        await expect(popover.triggerControls).toBeNull();
      },
    );
    await step('Opening and closing updates the state', async () => {
      await popover.clickTrigger();
      await popover.waitForOpen();
      await expect(popover.triggerExpanded).toBe('true');
      await popover.pressEscape();
      await popover.waitForClosed();
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerHasFocus).toBe(true);
    });
    await step('Reassociation and disconnection clean up the old state', async () => {
      popover.useTrigger('popover-trigger-second');
      await expect(popover.triggerStateOf('popover-trigger-first')).toEqual([null, null]);
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerHasPopup).toBe('dialog');
      await expect(popover.disconnectAndReconnect()).toEqual([null, null]);
      await expect(popover.triggerExpanded).toBe('false');
      await expect(popover.triggerHasPopup).toBe('dialog');
    });
  },
};

export const KpziForTriggerLight = inTheme('light', kpziForTrigger);
export const KpziForTriggerDark = inTheme('dark', kpziForTrigger);

// ---- Placement flips at the viewport edge, in both directions ----

const flip: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <>
      <div style={{ position: 'fixed', insetBlockStart: 8, insetInlineStart: 8 }}>
        <kpzi-popover label="Near the start corner">
          <button slot="trigger" type="button" className="kpzi-button">
            Start corner
          </button>
          Below the trigger, aligned to its start edge.
        </kpzi-popover>
      </div>
      <div style={{ position: 'fixed', insetBlockEnd: 8, insetInlineEnd: 8 }}>
        <kpzi-popover label="Near the end corner">
          <button slot="trigger" type="button" className="kpzi-button">
            End corner
          </button>
          No room below or past the end edge, so it flips above and aligns to the end edge.
        </kpzi-popover>
      </div>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const rtl = getComputedStyle(canvasElement).direction === 'rtl';
    const startEdge = (rect: DOMRect) => (rtl ? rect.right : rect.left);
    const endEdge = (rect: DOMRect) => (rtl ? rect.left : rect.right);
    const start = await KpziPopoverObject.find(canvasElement, 'Near the start corner', {
      user: userEvent,
    });
    const end = KpziPopoverObject.get(canvasElement, 'Near the end corner', { user: userEvent });

    await step('With room: below the trigger, aligned to its start edge', async () => {
      await start.clickTrigger();
      await start.waitForOpen();
      await expect(start.containerHasFocus).toBe(true);
      if (!anchorPositioning()) return; // Progressive enhancement until #118.
      const trigger = start.triggerRect;
      const box = start.popoverRect;
      await expect(box.top).toBeGreaterThanOrEqual(trigger.bottom);
      await expect(Math.abs(startEdge(box) - startEdge(trigger))).toBeLessThan(EDGE);
    });

    await step('Opening the other closes the first (popover="auto")', async () => {
      await end.clickTrigger();
      await end.waitForOpen();
      await start.waitForClosed();
      await expect(end.containerHasFocus).toBe(true);
    });

    await step('At the block-end and inline-end edges: flipped above, end-aligned', async () => {
      if (!anchorPositioning()) return; // Progressive enhancement until #118.
      const trigger = end.triggerRect;
      const box = end.popoverRect;
      await expect(box.bottom).toBeLessThanOrEqual(trigger.top);
      await expect(Math.abs(endEdge(box) - endEdge(trigger))).toBeLessThan(EDGE);
      await expect(box.left).toBeGreaterThanOrEqual(0);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    });
  },
};

export const FlipLight = inTheme('light', flip);
export const FlipDark = inTheme('dark', flip);
export const FlipRtlLight = inTheme('light', inDirection('rtl', flip));
export const FlipRtlDark = inTheme('dark', inDirection('rtl', flip));
