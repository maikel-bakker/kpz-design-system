import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import '../../icons/add';
import '../../icons/edit';
import '../../icons/person';
import { inDirection, inTheme, tokenColor } from '../../testing';
import '../fab/index';
import type {} from '../fab/jsx';
import '../icon/index';
import './index';
import type {} from './jsx';
import { KpziFabMenuObject } from './kpzi-fab-menu.object';
import type { KpziFabMenuSelectDetail } from './kpzi-fab-menu';

const meta: Meta = {
  title: 'Components/Fab menu/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

const stageStyle = {
  display: 'flex',
  minBlockSize: '400px',
  minInlineSize: '360px',
  alignItems: 'flex-end',
  justifyContent: 'flex-end',
  padding: 'var(--kpzi-space-8)',
};

const ThreeActions = ({ fixed = false }: { fixed?: boolean }) => (
  <div style={stageStyle}>
    <kpzi-fab-menu>
      <kpzi-fab
        slot="trigger"
        label="Create"
        icon="add"
        style={
          fixed
            ? {
                position: 'fixed',
                insetBlockEnd: 'var(--kpzi-space-8)',
                insetInlineEnd: 'var(--kpzi-space-8)',
              }
            : undefined
        }
      />
      <kpzi-fab-menu-item icon="edit">New message</kpzi-fab-menu-item>
      <kpzi-fab-menu-item icon="person">New group</kpzi-fab-menu-item>
      <kpzi-fab-menu-item icon="add">New channel</kpzi-fab-menu-item>
    </kpzi-fab-menu>
  </div>
);

const renders: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    await step('The FAB keeps its name and exposes a closed menu button', async () => {
      await expect(menu.triggerName).toBe('Create');
      await expect(menu.triggerHasPopup).toBe('menu');
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.role).toBe('menu');
      await expect(menu.accessibleName).toBe('Create');
      await expect(menu.isOpen).toBe(false);
    });
    await step('Items have menuitem roles and useful names', async () => {
      await expect(menu.itemNames).toEqual(['New message', 'New group', 'New channel']);
      for (const name of menu.itemNames) await expect(menu.itemRole(name)).toBe('menuitem');
    });
    await step('The icon container uses the semantic component token', async () => {
      await expect(menu.iconBackgroundColor).toBe(
        tokenColor(menu.host, '--kpzi-fab-menu-item-icon-background'),
      );
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const pointerOpen: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    await step('Click opens the menu and focuses its first action', async () => {
      await menu.clickTrigger();
      await waitFor(() => expect(menu.isOpen).toBe(true));
      await expect(menu.focusedItem).toBe('New message');
      await expect(menu.triggerName).toBe('Create');
      await expect(menu.triggerExpanded).toBe('true');
      // Allow subpixel geometry rounding while still enforcing the 44px target size.
      await expect(menu.firstItemHeight).toBeGreaterThanOrEqual(43.99);
    });
    await step('Clicking the FAB again closes the menu and keeps the FAB focused', async () => {
      await menu.clickTrigger();
      await waitFor(() => expect(menu.isOpen).toBe(false));
      await expect(menu.isFocused).toBe(true);
      await expect(menu.triggerName).toBe('Create');
      await expect(menu.triggerExpanded).toBe('false');
    });
  },
};

export const PointerOpenLight = inTheme('light', pointerOpen);
export const PointerOpenDark = inTheme('dark', pointerOpen);

const triggerKeyboard: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    await menu.focusTrigger();
    await expect(menu.isFocused).toBe(true);
    await step('Enter opens the menu and places focus on the first item', async () => {
      await menu.press('{Enter}');
      await waitFor(() => expect(menu.isOpen).toBe(true));
      await expect(menu.focusedItem).toBe('New message');
      await expect(menu.isItemFocusVisible).toBe(true);
    });
    await step('Escape closes it and returns focus to the unchanged FAB', async () => {
      await menu.press('{Escape}');
      await waitFor(() => expect(menu.isOpen).toBe(false));
      await expect(menu.isFocused).toBe(true);
      await expect(menu.triggerName).toBe('Create');
    });
    await step('Space opens the same menu and focuses the first item', async () => {
      await menu.press(' ');
      await waitFor(() => expect(menu.isOpen).toBe(true));
      await expect(menu.focusedItem).toBe('New message');
      await expect(menu.isItemFocusVisible).toBe(true);
    });
    await step('Escape returns focus to the FAB after Space activation', async () => {
      await menu.press('{Escape}');
      await waitFor(() => expect(menu.isOpen).toBe(false));
      await expect(menu.isFocused).toBe(true);
    });
  },
};

export const TriggerKeyboardLight = inTheme('light', triggerKeyboard);
export const TriggerKeyboardDark = inTheme('dark', triggerKeyboard);

const arrowKeys: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    await menu.focusTrigger();
    await menu.press('{ArrowDown}');
    await waitFor(() => expect(menu.isOpen).toBe(true));
    await expect(menu.focusedItem).toBe('New message');
    await step('Arrow keys move through items and wrap at either end', async () => {
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('New group');
      await expect(menu.isItemFocusVisible).toBe(true);
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('New channel');
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('New message');
      await menu.press('{ArrowUp}');
      await expect(menu.focusedItem).toBe('New channel');
    });
    await step('Home and End focus the first and last actions', async () => {
      await menu.press('{Home}');
      await expect(menu.focusedItem).toBe('New message');
      await menu.press('{End}');
      await expect(menu.focusedItem).toBe('New channel');
    });
    await step('Escape closes the menu and returns focus to the trigger', async () => {
      await menu.press('{Escape}');
      await waitFor(() => expect(menu.isOpen).toBe(false));
      await expect(menu.isFocused).toBe(true);
    });
  },
};

export const ArrowKeysLight = inTheme('light', arrowKeys);
export const ArrowKeysDark = inTheme('dark', arrowKeys);
export const ArrowKeysRtlLight = inTheme('light', inDirection('rtl', arrowKeys));
export const ArrowKeysRtlDark = inTheme('dark', inDirection('rtl', arrowKeys));

const placement: Story = {
  render: () => <ThreeActions fixed />,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    await menu.clickTrigger();
    await waitFor(() => expect(menu.isOpen).toBe(true));
    await expect(menu.focusedItem).toBe('New message');
    await step('The menu sits above and aligns to the FAB inline-end', async () => {
      await waitFor(() =>
        expect(menu.menuRect.bottom).toBeLessThanOrEqual(menu.triggerRect.top + 2),
      );
      await expect(menu.alignedAtInlineEnd).toBe(true);
      await expect(menu.direction).toBe(getComputedStyle(canvasElement).direction);
    });
  },
};

export const PlacementLight = inTheme('light', placement);
export const PlacementDark = inTheme('dark', placement);
export const PlacementRtlLight = inTheme('light', inDirection('rtl', placement));
export const PlacementRtlDark = inTheme('dark', inDirection('rtl', placement));

const triggerChange: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    const previous = menu.trigger;
    await menu.clickTrigger();
    await waitFor(() => expect(menu.isOpen).toBe(true));
    await expect(previous.getAttribute('icon')).toBe('close');
    const replacement = document.createElement('kpzi-fab');
    replacement.setAttribute('slot', 'trigger');
    replacement.setAttribute('label', 'Create');
    replacement.setAttribute('icon', 'add');
    await step('Replacing an open trigger closes the menu and releases the old FAB', async () => {
      previous.replaceWith(replacement);
      await waitFor(() => expect(menu.trigger).toBe(replacement));
      await waitFor(() => expect(menu.isOpen).toBe(false));
      await expect(previous.getAttribute('icon')).toBe('add');
      await expect(previous.hasAttribute('haspopup')).toBe(false);
      await expect(previous.hasAttribute('expanded')).toBe(false);
      await expect(replacement.getAttribute('expanded')).toBe('false');
    });
  },
};

export const TriggerChangeLight = inTheme('light', triggerChange);
export const TriggerChangeDark = inTheme('dark', triggerChange);

const selection: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    const onSelect = fn<(detail: KpziFabMenuSelectDetail) => void>();
    menu.host.addEventListener('select', (event) =>
      onSelect((event as CustomEvent<KpziFabMenuSelectDetail>).detail),
    );
    await menu.clickTrigger();
    await waitFor(() => expect(menu.isOpen).toBe(true));
    await expect(menu.focusedItem).toBe('New message');
    await step('Selecting an action emits once, closes, and returns focus', async () => {
      await menu.clickItem('New group');
      await waitFor(() => expect(menu.isOpen).toBe(false));
      await expect(onSelect).toHaveBeenCalledTimes(1);
      await expect(onSelect.mock.calls[0][0].value).toBe('New group');
      await expect(menu.isFocused).toBe(true);
    });
  },
};

export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

const disabled: Story = {
  render: () => (
    <div style={stageStyle}>
      <kpzi-fab-menu>
        <kpzi-fab slot="trigger" label="Create" icon="add" />
        <kpzi-fab-menu-item icon="edit">New message</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="person" disabled>
          New group
        </kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="add">New channel</kpzi-fab-menu-item>
      </kpzi-fab-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    const onSelect = fn<(detail: KpziFabMenuSelectDetail) => void>();
    menu.host.addEventListener('select', (event) =>
      onSelect((event as CustomEvent<KpziFabMenuSelectDetail>).detail),
    );
    await menu.focusTrigger();
    await expect(menu.isFocused).toBe(true);
    await menu.press('{ArrowDown}');
    await waitFor(() => expect(menu.isOpen).toBe(true));
    await expect(menu.focusedItem).toBe('New message');
    await step('Disabled actions remain keyboard-reachable but cannot be chosen', async () => {
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('New group');
      await expect(menu.isItemFocusVisible).toBe(true);
      await expect(menu.itemDisabled('New group')).toBe(true);
      await menu.press('{Enter}');
      await expect(menu.isOpen).toBe(true);
      await expect(menu.focusedItem).toBe('New group');
      await expect(onSelect).not.toHaveBeenCalled();
    });
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

const reducedMotion: Story = {
  render: ThreeActions,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziFabMenuObject.find(canvasElement, 'Create', { user: userEvent });
    await step(
      'Reduced-motion CSS removes menu transitions without changing interaction',
      async () => {
        await menu.clickTrigger();
        await waitFor(() => expect(menu.isOpen).toBe(true));
        await expect(menu.focusedItem).toBe('New message');
        await expect(menu.reducedMotionTransitionDuration).toBe('0ms');
      },
    );
  },
};

export const ReducedMotionLight = inTheme('light', reducedMotion);
export const ReducedMotionDark = inTheme('dark', reducedMotion);
