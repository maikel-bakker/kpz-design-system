import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziSnackbarObject } from './kpzi-snackbar.object';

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
