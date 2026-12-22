import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import '../menu/index';
import type {} from '../menu/jsx';
import type { KpziMenuSelectDetail } from '../menu/kpzi-menu';
import { KpziSplitButtonObject } from './kpzi-split-button.object';

/**
 * Interaction tests for `<kpzi-split-button>`. Each behavior runs in both themes; menu-opening
 * keyboard behavior and the layout also run right-to-left. All input and queries go through the
 * component object.
 */
interface InteractionArgs {
  onClick: (event: Event) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Split button/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onClick: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

const renderSplit = () => (
  <kpzi-split-button label="Save">
    <kpzi-menu-item value="save-as">Save as…</kpzi-menu-item>
    <kpzi-menu-item value="save-copy">Save a copy</kpzi-menu-item>
  </kpzi-split-button>
);

// ---- Accessible names, menu state and rendered output ----

const renders: Story = {
  render: renderSplit,
  play: async ({ canvasElement, userEvent }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });
    await expect(split.primaryName).toBe('Save');
    await expect(split.menuButtonName).toBe('More options for Save');
    await expect(split.menuHasPopup).toBe('menu');
    await expect(split.menuExpanded).toBe('false');
    await expect(split.menuItemNames).toEqual(['Save as…', 'Save a copy']);
    await expect(split.primaryControl.tabIndex).toBe(0);
    await expect(split.menuButtonControl.tabIndex).toBe(0);
    await expect(split.primaryColor).toBe(
      tokenColor(split.host, '--kpzi-button-primary-background'),
    );
    await expect(split.menuButtonColor).toBe(split.primaryColor);
    await expect(split.primaryJoinRadius).toBe('0px');
    await expect(split.menuJoinRadius).toBe('0px');
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

// ---- Primary action activation ----

const primaryActivation: Story = {
  render: renderSplit,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });
    split.listenForPrimaryClick(args.onClick);

    await step('Pointer activation affects only the primary action', async () => {
      await split.clickPrimary();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
      await expect(split.isFocused).toBe(true);
    });

    await step('Enter activates the focused primary action once', async () => {
      split.focusPrimary();
      await expect(split.isFocused).toBe(true);
      await split.pressPrimary('{Enter}');
      await expect(split.isFocused).toBe(true);
      await expect(args.onClick).toHaveBeenCalledTimes(2);
    });

    await step('Space activates the focused primary action once', async () => {
      split.focusPrimary();
      await expect(split.isFocused).toBe(true);
      await split.pressPrimary(' ');
      await expect(split.isFocused).toBe(true);
      await expect(args.onClick).toHaveBeenCalledTimes(3);
    });
  },
};

export const PrimaryActivationLight = inTheme('light', primaryActivation);
export const PrimaryActivationDark = inTheme('dark', primaryActivation);

// ---- Menu button keyboard behavior ----

const opensMenuWithArrowDown: Story = {
  render: renderSplit,
  play: async ({ canvasElement, userEvent, step }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });
    await step('Arrow Down opens the menu and focuses its first item', async () => {
      split.focusMenuButton();
      await expect(split.isMenuButtonFocused).toBe(true);
      await split.pressKey('{ArrowDown}');
      await split.waitForMenuOpen();
      await expect(split.menuExpanded).toBe('true');
      await expect(split.focusedMenuItemName).toBe('Save as…');
    });
  },
};

export const ArrowDownLight = inTheme('light', inDirection('ltr', opensMenuWithArrowDown));
export const ArrowDownDark = inTheme('dark', inDirection('ltr', opensMenuWithArrowDown));
export const ArrowDownRtlLight = inTheme('light', inDirection('rtl', opensMenuWithArrowDown));
export const ArrowDownRtlDark = inTheme('dark', inDirection('rtl', opensMenuWithArrowDown));

// ---- Escape, toggle, selection and focus restoration ----

const closesAndRestoresFocus: Story = {
  render: renderSplit,
  play: async ({ canvasElement, userEvent, step }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });

    await step('Escape closes the menu and restores focus to its button', async () => {
      split.focusMenuButton();
      await expect(split.isMenuButtonFocused).toBe(true);
      await split.pressKey('{ArrowDown}');
      await split.waitForMenuOpen();
      await expect(split.focusedMenuItemName).toBe('Save as…');
      await split.pressKey('{Escape}');
      await split.waitForMenuClosed();
      await expect(split.menuExpanded).toBe('false');
      await expect(split.isMenuButtonFocused).toBe(true);
    });

    await step('Enter and Space also open the menu from its button', async () => {
      split.focusMenuButton();
      await expect(split.isMenuButtonFocused).toBe(true);
      await split.pressKey('{Enter}');
      await split.waitForMenuOpen();
      await expect(split.focusedMenuItemName).toBe('Save as…');
      await split.pressKey('{Escape}');
      await split.waitForMenuClosed();
      await expect(split.isMenuButtonFocused).toBe(true);

      await split.pressKey(' ');
      await split.waitForMenuOpen();
      await expect(split.focusedMenuItemName).toBe('Save as…');
      await split.pressKey('{Escape}');
      await split.waitForMenuClosed();
      await expect(split.isMenuButtonFocused).toBe(true);
    });

    await step('The menu button toggles the menu closed', async () => {
      await split.clickMenuButton();
      await split.waitForMenuOpen();
      await expect(split.menuExpanded).toBe('true');
      await split.clickMenuButton();
      await split.waitForMenuClosed();
      await expect(split.menuExpanded).toBe('false');
      await expect(split.isMenuButtonFocused).toBe(true);
    });
  },
};

export const CloseAndRestoreLight = inTheme('light', closesAndRestoresFocus);
export const CloseAndRestoreDark = inTheme('dark', closesAndRestoresFocus);

const selectsMenuAction: Story = {
  render: renderSplit,
  play: async ({ canvasElement, userEvent }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });
    const onSelect = fn<(detail: KpziMenuSelectDetail) => void>();
    split.listenForMenuSelect((event) => {
      onSelect((event as CustomEvent<KpziMenuSelectDetail>).detail);
    });
    split.focusMenuButton();
    await expect(split.isMenuButtonFocused).toBe(true);
    await split.pressKey('{ArrowDown}');
    await split.waitForMenuOpen();
    await expect(split.focusedMenuItemName).toBe('Save as…');

    await split.pressKey('{Enter}');
    await expect(onSelect).toHaveBeenCalledTimes(1);
    await expect(onSelect.mock.calls[0][0].value).toBe('save-as');
    await split.waitForMenuClosed();
    await expect(split.isMenuButtonFocused).toBe(true);

    await split.clickMenuButton();
    await split.waitForMenuOpen();
    await split.clickMenuItem('Save a copy');
    await expect(onSelect).toHaveBeenCalledTimes(2);
    await expect(onSelect.mock.calls[1][0].value).toBe('save-copy');
    await split.waitForMenuClosed();
    await expect(split.isMenuButtonFocused).toBe(true);
  },
};

export const SelectLight = inTheme('light', selectsMenuAction);
export const SelectDark = inTheme('dark', selectsMenuAction);

// ---- Disabled and right-to-left layout ----

const disabled: Story = {
  render: () => (
    <kpzi-split-button label="Save" disabled>
      <kpzi-menu-item>Save as…</kpzi-menu-item>
    </kpzi-split-button>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });
    split.listenForPrimaryClick(args.onClick);
    await expect(split.isDisabled).toBe(true);
    split.focusPrimary();
    await expect(split.isFocused).toBe(false);
    split.focusMenuButton();
    await expect(split.isMenuButtonFocused).toBe(false);
    await split.clickPrimary();
    await split.clickMenuButton();
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(split.isMenuOpen).toBe(false);
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

const disabledWhileOpen: Story = {
  render: renderSplit,
  play: async ({ canvasElement, userEvent }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'Save', { user: userEvent });
    split.focusMenuButton();
    await expect(split.isMenuButtonFocused).toBe(true);
    await split.pressKey('{ArrowDown}');
    await split.waitForMenuOpen();
    await expect(split.isMenuOpen).toBe(true);
    split.host.disabled = true;
    await split.waitForMenuClosed();
    await expect(split.isDisabled).toBe(true);
    await expect(split.menuExpanded).toBe('false');
  },
};

export const DisabledWhileOpenLight = inTheme('light', disabledWhileOpen);
export const DisabledWhileOpenDark = inTheme('dark', disabledWhileOpen);

const rtlLayout: Story = {
  render: () => (
    <kpzi-split-button label="حفظ" menu-label="خيارات إضافية للحفظ">
      <kpzi-menu-item>حفظ باسم…</kpzi-menu-item>
      <kpzi-menu-item>حفظ نسخة</kpzi-menu-item>
    </kpzi-split-button>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const split = await KpziSplitButtonObject.find(canvasElement, 'حفظ', { user: userEvent });
    await expect(split.direction).toBe('rtl');
    await expect(split.menuButtonRect.left).toBeLessThan(split.primaryRect.left);
    split.focusMenuButton();
    await expect(split.isMenuButtonFocused).toBe(true);
    await split.pressKey('{ArrowDown}');
    await split.waitForMenuOpen();
    await expect(split.focusedMenuItemName).toBe('حفظ باسم…');
  },
};

export const LayoutRtlLight = inTheme('light', inDirection('rtl', rtlLayout));
export const LayoutRtlDark = inTheme('dark', inDirection('rtl', rtlLayout));
