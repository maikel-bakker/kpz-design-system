import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, spyOn, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import '../../icons/add';
import '../../icons/edit';
import './index';
import type {} from './jsx';
import { KpziFabObject } from './kpzi-fab.object';

const meta: Meta = {
  title: 'Components/Fab/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj<{ onClick: (event: unknown) => void }>;

const renders: Story = {
  render: () => <kpzi-fab label="Compose" icon="edit" extended />,
  play: async ({ canvasElement, userEvent, step, globals }) => {
    const fab = await KpziFabObject.find(canvasElement, 'Compose', { user: userEvent });
    await step('Resolves the pinned theme', async () => {
      await expect(fab.theme).toBe(globals.kpziTheme);
    });
    await step('Has a 56px default target and token colour', async () => {
      await expect(fab.renderedSize.height).toBe(56);
      await expect(fab.backgroundColor).toBe(tokenColor(fab.host, '--kpzi-fab-subtle-background'));
    });
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const popupState: Story = {
  render: () => <kpzi-fab label="Actions" icon="add" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const fab = KpziFabObject.get(canvasElement, 'Actions', { user: userEvent });
    await step('Popup state is absent unless configured', async () => {
      await expect(fab.popupState).toEqual([null, null]);
    });
    await step('Properties reflect and survive unrelated updates', async () => {
      fab.host.expanded = 'false';
      fab.host.haspopup = 'menu';
      fab.host.size = 'medium';
      await expect(fab.popupState).toEqual(['false', 'menu']);
      fab.host.expanded = 'true';
      await expect(fab.popupState).toEqual(['true', 'menu']);
    });
    await step('Invalid and removed values clear the inner ARIA', async () => {
      fab.host.setAttribute('expanded', 'invalid');
      fab.host.removeAttribute('haspopup');
      await expect(fab.popupState).toEqual([null, null]);
    });
  },
};
export const PopupStateLight = inTheme('light', popupState);
export const PopupStateDark = inTheme('dark', popupState);

const activation: Story = {
  args: { onClick: fn() },
  render: ({ onClick }) => <kpzi-fab label="Add item" icon="add" onClick={onClick} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const fab = KpziFabObject.get(canvasElement, 'Add item', { user: userEvent });
    await step('Pointer activation fires once', async () => {
      await fab.click();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });
    await step('Keyboard focus and activation use the real button', async () => {
      await fab.focus();
      await expect(fab.isFocused).toBe(true);
      await expect(fab.isFocusVisible).toBe(true);
      await fab.pressEnter();
      await expect(fab.isFocused).toBe(true);
      await expect(args.onClick).toHaveBeenCalledTimes(2);
      await fab.pressSpace();
      await expect(fab.isFocused).toBe(true);
      await expect(args.onClick).toHaveBeenCalledTimes(3);
    });
  },
};
export const ActivationLight = inTheme('light', activation);
export const ActivationDark = inTheme('dark', activation);
export const ActivationRtlLight = inTheme('light', inDirection('rtl', activation));
export const ActivationRtlDark = inTheme('dark', inDirection('rtl', activation));

const extended: Story = {
  render: () => <kpzi-fab label="Compose" icon="edit" extended />,
  play: async ({ canvasElement, userEvent }) => {
    const fab = KpziFabObject.get(canvasElement, 'Compose', { user: userEvent });
    await expect(fab.isExtended).toBe(true);
    await expect(fab.accessibleName).toBe('Compose');
    fab.host.extended = false;
    await expect(fab.accessibleName).toBe('Compose');
    await expect(fab.isExtended).toBe(false);
  },
};
export const ExtendedLight = inTheme('light', extended);
export const ExtendedDark = inTheme('dark', extended);

const disabled: Story = {
  args: { onClick: fn() },
  render: ({ onClick }) => <kpzi-fab label="Delete" icon="add" disabled onClick={onClick} />,
  play: async ({ args, canvasElement, userEvent }) => {
    const fab = KpziFabObject.get(canvasElement, 'Delete', { user: userEvent });
    await expect(fab.isDisabled).toBe(true);
    await fab.focus();
    await expect(fab.isFocused).toBe(false);
    await fab.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

const shrinking: Story = {
  render: () => (
    <div className="sb-column">
      <div
        id="fab-interaction-scroll-target"
        tabIndex={0}
        style={{
          maxBlockSize: 180,
          overflow: 'auto',
          padding: 'var(--kpzi-space-4)',
          border: '1px solid var(--kpzi-color-border)',
        }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Scrollable content {i + 1}</p>
        ))}
      </div>
      <kpzi-fab
        label="Compose"
        icon="edit"
        extended
        scroll-target="fab-interaction-scroll-target"
      />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const fab = KpziFabObject.get(canvasElement, 'Compose', { user: userEvent });
    await step('Shrinks after the target scrolls away from its top', async () => {
      await expect(fab.isExtended).toBe(true);
      await fab.scrollContentTo(200);
      await waitFor(() => expect(fab.isShrunk).toBe(true), { timeout: 5000 });
      await expect(fab.accessibleName).toBe('Compose');
    });
    await step('Restores the extended presentation at the top', async () => {
      await fab.scrollContentTo(0);
      await waitFor(() => expect(fab.isShrunk).toBe(false), { timeout: 5000 });
      await expect(fab.isExtended).toBe(true);
    });
  },
};
export const ShrinkingLight = inTheme('light', shrinking);
export const ShrinkingDark = inTheme('dark', shrinking);

const labelRequired: Story = {
  render: () => <div className="sb-row" data-testid="slot" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const container = canvasElement.querySelector<HTMLElement>('[data-testid="slot"]')!;
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const unnamed = document.createElement('kpzi-fab');
    try {
      await step('An unnamed FAB warns once', async () => {
        container.append(unnamed);
        await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
        await expect(warn).toHaveBeenCalledWith(
          expect.stringContaining('missing `label`'),
          unnamed,
        );
        await expect(KpziFabObject.of(unnamed, userEvent).accessibleName).toBe('');
      });

      await step('Reconnecting the same FAB does not warn again', async () => {
        unnamed.remove();
        container.append(unnamed);
        await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
      });
    } finally {
      unnamed.remove();
      warn.mockRestore();
    }
  },
};
export const LabelRequiredLight = inTheme('light', labelRequired);
export const LabelRequiredDark = inTheme('dark', labelRequired);

const iconRendering: Story = {
  render: () => (
    <div className="sb-row">
      <kpzi-fab label="Slotted action">
        <kpzi-icon slot="icon" name="add" />
      </kpzi-fab>
      <kpzi-fab label="Named action" icon="add" />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const slotted = KpziFabObject.get(canvasElement, 'Slotted action', { user: userEvent });
    const named = KpziFabObject.get(canvasElement, 'Named action', { user: userEvent });
    await step('Renders the default icon slot', async () => {
      await expect(slotted.assignedIcon?.getAttribute('name')).toBe('add');
    });
    await step('Keeps the kpzi-icon node when its name changes', async () => {
      const icon = named.iconElement;
      if (!icon) throw new Error('Expected the named FAB to render a kpzi-icon.');
      named.host.icon = 'edit';
      await expect(named.iconElement).toBe(icon);
      await expect(icon.getAttribute('name')).toBe('edit');
    });
  },
};
export const IconRenderingLight = inTheme('light', iconRendering);
export const IconRenderingDark = inTheme('dark', iconRendering);

const stableScrollState: Story = {
  render: () => (
    <div className="sb-column">
      <div
        id="fab-stable-scroll-target"
        tabIndex={0}
        style={{ maxBlockSize: 180, overflow: 'auto', padding: 'var(--kpzi-space-4)' }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Scrollable content {i + 1}</p>
        ))}
      </div>
      <kpzi-fab
        label="Compose"
        icon="edit"
        extended={false}
        scroll-target="fab-stable-scroll-target"
      />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const fab = KpziFabObject.get(canvasElement, 'Compose', { user: userEvent });
    await fab.scrollContentTo(200);
    await step('Uses stored scroll state when extended is enabled', async () => {
      fab.host.extended = true;
      await waitFor(() => expect(fab.isShrunk).toBe(true), { timeout: 5000 });
      await expect(fab.isExtended).toBe(false);
    });
    await step('Clears the state when the target changes', async () => {
      fab.host.scrollTarget = '';
      await expect(fab.isShrunk).toBe(false);
      await expect(fab.isExtended).toBe(true);
    });
  },
};
export const StableScrollStateLight = inTheme('light', stableScrollState);
export const StableScrollStateDark = inTheme('dark', stableScrollState);

const lateShadowTarget: Story = {
  render: () => (
    <div>
      <div id="fab-late-target" style={{ blockSize: 180, overflow: 'auto' }}>
        <div style={{ blockSize: 600 }} />
      </div>
      <div data-testid="shadow-host" />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const shadowHost = canvasElement.querySelector<HTMLElement>('[data-testid="shadow-host"]')!;
    const shadow = shadowHost.attachShadow({ mode: 'open' });
    const host = document.createElement('kpzi-fab');
    host.label = 'Compose';
    host.extended = true;
    host.scrollTarget = 'fab-late-target';
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      shadow.append(host);
      const fab = KpziFabObject.of(host, userEvent);
      await step('Ignores an id in a different tree scope', async () => {
        const outside = canvasElement.querySelector<HTMLElement>('#fab-late-target')!;
        outside.scrollTop = 200;
        await expect(fab.isExtended).toBe(true);
        await expect(warn).toHaveBeenCalledWith(
          expect.stringContaining('was not found in its tree scope'),
        );
      });
      await step('Observes a target added later in the FAB tree', async () => {
        const target = document.createElement('div');
        target.id = 'fab-late-target';
        target.style.cssText = 'block-size: 180px; overflow: auto;';
        const content = document.createElement('div');
        content.style.blockSize = '600px';
        target.append(content);
        shadow.append(target);
        await fab.scrollContentTo(200);
        await waitFor(() => expect(fab.isShrunk).toBe(true), { timeout: 5000 });
        await expect(fab.isExtended).toBe(false);
        await expect(fab.accessibleName).toBe('Compose');
        await fab.scrollContentTo(0);
        await waitFor(() => expect(fab.isExtended).toBe(true), { timeout: 5000 });
      });
    } finally {
      host.remove();
      warn.mockRestore();
    }
  },
};
export const LateShadowTargetLight = inTheme('light', lateShadowTarget);
export const LateShadowTargetDark = inTheme('dark', lateShadowTarget);

const noIntersectionObserver: Story = {
  render: () => <div data-testid="observer-fallback" />,
  play: async ({ canvasElement, userEvent }) => {
    const container = canvasElement.querySelector<HTMLElement>(
      '[data-testid="observer-fallback"]',
    )!;
    const descriptor = Object.getOwnPropertyDescriptor(window, 'IntersectionObserver');
    const host = document.createElement('kpzi-fab');
    host.label = 'Compose';
    host.extended = true;
    host.scrollTarget = 'unavailable-target';
    try {
      Object.defineProperty(window, 'IntersectionObserver', {
        configurable: true,
        value: undefined,
      });
      container.append(host);
      const fab = KpziFabObject.of(host, userEvent);
      await expect(fab.isExtended).toBe(true);
      fab.host.extended = false;
      await expect(fab.isExtended).toBe(false);
    } finally {
      host.remove();
      if (descriptor) Object.defineProperty(window, 'IntersectionObserver', descriptor);
    }
  },
};
export const NoIntersectionObserverLight = inTheme('light', noIntersectionObserver);
export const NoIntersectionObserverDark = inTheme('dark', noIntersectionObserver);
