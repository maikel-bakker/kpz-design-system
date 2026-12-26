import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziSnackbarObject } from './kpzi-snackbar.object';
import { showSnackbar } from './kpzi-snackbar';

/**
 * Interaction tests for `<kpzi-snackbar>`. Each behaviour is exported once per theme (`inTheme`). All
 * interaction goes through `KpziSnackbarObject`. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Snackbar/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

// ---- Renders ----

const renders: Story = {
  render: () => (
    <kpzi-snackbar open duration={0}>
      Snackbar content
    </kpzi-snackbar>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziSnackbarObject.find(canvasElement, 'Snackbar content', {
      user: userEvent,
    });
    await step('Renders the HTML/CSS layer class with the default variant', async () => {
      await expect(component.inner.classList.contains('kpzi-snackbar')).toBe(true);
      await expect(component.variant).toBe('default');
      await Promise.all(component.inner.getAnimations().map((animation) => animation.finished));
      const box = component.inner.getBoundingClientRect();
      await expect(Math.abs(window.innerHeight - box.bottom - 16)).toBeLessThanOrEqual(1);
      await expect(Math.abs(box.left + box.width / 2 - window.innerWidth / 2)).toBeLessThanOrEqual(
        1,
      );
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const closedIsInvisible: Story = {
  render: () => (
    <kpzi-snackbar duration={0} closable>
      Photo saved
    </kpzi-snackbar>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziSnackbarObject.find(canvasElement, 'Photo saved', {
      user: userEvent,
    });
    await step('Draws nothing before it opens', async () => {
      await expect(component.isVisible).toBe(false);
      await expect(component.host.getBoundingClientRect().height).toBe(0);
    });
    await step('Draws the bar and only the buttons it was given', async () => {
      component.host.show();
      await expect(component.isVisible).toBe(true);
      await expect(component.isCloseVisible).toBe(true);
      await expect(component.isActionVisible).toBe(false);
    });
    await step('Draws nothing after it closes', async () => {
      await component.clickClose();
      await expect(component.isVisible).toBe(false);
    });
    await step('Has no close button unless closable', async () => {
      component.host.closable = false;
      component.host.show();
      await expect(component.isVisible).toBe(true);
      await expect(component.isCloseVisible).toBe(false);
    });
  },
};

export const ClosedIsInvisibleLight = inTheme('light', closedIsInvisible);
export const ClosedIsInvisibleDark = inTheme('dark', closedIsInvisible);

const actionAndClose: Story = {
  render: () => (
    <kpzi-snackbar open duration={50} action-label="Undo" closable>
      Photo deleted
    </kpzi-snackbar>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziSnackbarObject.find(canvasElement, 'Photo deleted', {
      user: userEvent,
    });
    await new Promise((resolve) => window.setTimeout(resolve, 150));
    await expect(component.isOpen).toBe(true);
    await step('Action closes with the action reason', async () => {
      const onClose = fn();
      component.host.addEventListener('close', onClose);
      await component.clickAction();
      await expect(onClose).toHaveBeenCalledTimes(1);
      const closeEvent = onClose.mock.calls[0][0] as CustomEvent<{ reason: string }>;
      await expect(closeEvent.detail.reason).toBe('action');
      await expect(component.isOpen).toBe(false);
    });
  },
};

export const ActionAndCloseLight = inTheme('light', actionAndClose);
export const ActionAndCloseDark = inTheme('dark', actionAndClose);

const escape: Story = {
  render: () => (
    <kpzi-snackbar open duration={0} closable>
      Dismissible message
    </kpzi-snackbar>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziSnackbarObject.find(canvasElement, 'Dismissible message', {
      user: userEvent,
    });
    const live = component.host.shadowRoot?.querySelector<HTMLElement>('.kpzi-snackbar__live');
    await expect(live?.textContent).toBe('Dismissible message');
    await component.clickClose();
    await expect(component.isOpen).toBe(false);
    await expect(live?.textContent).toBe('');
  },
};

export const EscapeLight = inTheme('light', escape);
export const EscapeDark = inTheme('dark', escape);

const declarativeCloseDoesNotAdvanceQueue: Story = {
  render: () => (
    <kpzi-snackbar open duration={0} closable>
      Declarative message
    </kpzi-snackbar>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const declarative = await KpziSnackbarObject.find(canvasElement, 'Declarative message', {
      user: userEvent,
    });
    const first = showSnackbar({ message: 'Queued first', duration: 0, closable: true });
    const second = showSnackbar({ message: 'Queued second', duration: 0, closable: true });
    await declarative.clickClose();
    const helper = await KpziSnackbarObject.find(document.body, 'Queued first', {
      user: userEvent,
    });
    await expect(helper.isOpen).toBe(true);
    await helper.clickClose();
    await expect(await first).toBe('dismiss');
    const next = await KpziSnackbarObject.find(document.body, 'Queued second', { user: userEvent });
    await next.clickClose();
    await expect(await second).toBe('dismiss');
  },
};

export const DeclarativeCloseDoesNotAdvanceQueueLight = inTheme(
  'light',
  declarativeCloseDoesNotAdvanceQueue,
);
export const DeclarativeCloseDoesNotAdvanceQueueDark = inTheme(
  'dark',
  declarativeCloseDoesNotAdvanceQueue,
);
