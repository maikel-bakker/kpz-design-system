import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import '../../icons/more-vert';
import { inDirection, inTheme } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import '../fab/index';
import type {} from '../fab/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import './index';
import type {} from './jsx';
import type { KpziMenuSelectDetail } from './kpzi-menu';
import { KpziMenuObject } from './kpzi-menu.object';

/**
 * Interaction tests for `<kpzi-menu>` and `<kpzi-menu-item>`. Each behaviour is exported once per
 * theme (`inTheme`); the keyboard and placement behaviours also run right-to-left
 * (`inDirection`). All interaction goes through `KpziMenuObject`, with real user-event input.
 * Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Menu/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, layout: 'centered' },
};

export default meta;
type Story = StoryObj;

/** Room below and beside the trigger for the open menu. */
const stage = { minBlockSize: 320, minInlineSize: 360, display: 'flex', justifyContent: 'center' };

/** A file menu with a disabled item, on a native button trigger. */
const FileMenu = () => (
  <div style={stage}>
    <kpzi-menu>
      <button slot="trigger" className="kpzi-button">
        File
      </button>
      <kpzi-menu-item>New</kpzi-menu-item>
      <kpzi-menu-item disabled>Save</kpzi-menu-item>
      <kpzi-menu-item>Save as</kpzi-menu-item>
      <kpzi-menu-item>Print</kpzi-menu-item>
    </kpzi-menu>
  </div>
);

// ---- Renders ----

const renders: Story = {
  render: () => (
    <div style={stage}>
      <kpzi-menu>
        <button slot="trigger" className="kpzi-button">
          Sort
        </button>
        <kpzi-menu-item>Refresh</kpzi-menu-item>
        <kpzi-menu-item type="checkbox" checked>
          Show archived
        </kpzi-menu-item>
        <kpzi-menu-item type="radio" checked>
          Newest first
        </kpzi-menu-item>
        <kpzi-menu-item type="radio">Oldest first</kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'Sort', { user: userEvent });
    await step('The trigger announces a closed menu', async () => {
      await expect(menu.triggerMode).toBe('wrap');
      await expect(menu.triggerHasPopup).toBe('menu');
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.isOpen).toBe(false);
    });
    await step('The container is a menu named by the trigger', async () => {
      await expect(menu.role).toBe('menu');
      await expect(menu.accessibleName).toBe('Sort');
    });
    await step('Each item type has its role and checked state', async () => {
      await expect(menu.itemRole('Refresh')).toBe('menuitem');
      await expect(menu.itemChecked('Refresh')).toBeNull();
      await expect(menu.itemRole('Show archived')).toBe('menuitemcheckbox');
      await expect(menu.itemChecked('Show archived')).toBe('true');
      await expect(menu.itemRole('Newest first')).toBe('menuitemradio');
      await expect(menu.itemChecked('Newest first')).toBe('true');
      await expect(menu.itemChecked('Oldest first')).toBe('false');
    });
    await step('The items sit in the menu container in the flat tree', async () => {
      for (const item of menu.items) {
        await expect(item.assignedSlot?.parentElement).toBe(menu.menu);
      }
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

// ---- Opening from the trigger with the keyboard ----

const triggerKeys: Story = {
  render: FileMenu,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });

    await step('ArrowDown opens the menu and focuses the first item', async () => {
      await menu.focusTrigger();
      await expect(menu.isTriggerFocused).toBe(true);
      await menu.press('{ArrowDown}');
      await menu.waitForOpen();
      await expect(menu.triggerExpanded).toBe('true');
      await expect(menu.focusedItem).toBe('New');
      await expect(menu.isItemFocusVisible).toBe(true);
    });
    await step('Escape closes it and returns focus to the trigger', async () => {
      await menu.press('{Escape}');
      await menu.waitForClosed();
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.isTriggerFocused).toBe(true);
    });
    await step('Enter opens it on the first item', async () => {
      await menu.press('{Enter}');
      await menu.waitForOpen();
      await expect(menu.focusedItem).toBe('New');
      await menu.press('{Escape}');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
    });
    await step('Space opens it on the first item', async () => {
      await menu.press(' ');
      await menu.waitForOpen();
      await expect(menu.focusedItem).toBe('New');
      await menu.press('{Escape}');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
    });
    await step('ArrowUp opens it on the last item', async () => {
      await menu.press('{ArrowUp}');
      await menu.waitForOpen();
      await expect(menu.focusedItem).toBe('Print');
      await expect(menu.isItemFocusVisible).toBe(true);
    });
  },
};

export const TriggerKeysLight = inTheme('light', triggerKeys);
export const TriggerKeysDark = inTheme('dark', triggerKeys);
export const TriggerKeysRtlLight = inTheme('light', inDirection('rtl', triggerKeys));
export const TriggerKeysRtlDark = inTheme('dark', inDirection('rtl', triggerKeys));

// ---- Moving focus in the menu ----

const arrowKeys: Story = {
  render: FileMenu,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });
    await menu.focusTrigger();
    await menu.press('{ArrowDown}');
    await menu.waitForOpen();
    await expect(menu.focusedItem).toBe('New');

    await step('ArrowDown reaches the disabled item, which stays focusable (#150)', async () => {
      await expect(menu.itemDisabled('Save')).toBe(true);
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('Save');
      await expect(menu.isItemFocusVisible).toBe(true);
    });
    await step('Enter and Space on the disabled item do nothing', async () => {
      await menu.press('{Enter}');
      await expect(menu.isOpen).toBe(true);
      await expect(menu.focusedItem).toBe('Save');
      await menu.press(' ');
      await expect(menu.isOpen).toBe(true);
      await expect(menu.focusedItem).toBe('Save');
    });
    await step('ArrowDown moves on and wraps from the last item to the first', async () => {
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('Save as');
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('Print');
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('New');
    });
    await step(
      'ArrowUp wraps from the first item to the last, and stops on the disabled one',
      async () => {
        await menu.press('{ArrowUp}');
        await expect(menu.focusedItem).toBe('Print');
        await menu.press('{ArrowUp}');
        await expect(menu.focusedItem).toBe('Save as');
        await menu.press('{ArrowUp}');
        await expect(menu.focusedItem).toBe('Save');
        await menu.press('{ArrowUp}');
        await expect(menu.focusedItem).toBe('New');
      },
    );
    await step('End and Home go to the last and first item', async () => {
      await menu.press('{End}');
      await expect(menu.focusedItem).toBe('Print');
      await menu.press('{Home}');
      await expect(menu.focusedItem).toBe('New');
    });
    await step('ArrowLeft and ArrowRight do nothing in a vertical menu', async () => {
      await menu.press('{ArrowRight}');
      await expect(menu.focusedItem).toBe('New');
      await menu.press('{ArrowLeft}');
      await expect(menu.focusedItem).toBe('New');
      await expect(menu.isOpen).toBe(true);
    });
  },
};

export const ArrowKeysLight = inTheme('light', arrowKeys);
export const ArrowKeysDark = inTheme('dark', arrowKeys);
export const ArrowKeysRtlLight = inTheme('light', inDirection('rtl', arrowKeys));
export const ArrowKeysRtlDark = inTheme('dark', inDirection('rtl', arrowKeys));

// ---- Typeahead ----

const typeahead: Story = {
  render: () => (
    <div style={stage}>
      <kpzi-menu>
        <button slot="trigger" className="kpzi-button">
          Edit
        </button>
        <kpzi-menu-item>Copy</kpzi-menu-item>
        <kpzi-menu-item>Cut</kpzi-menu-item>
        <kpzi-menu-item>Paste</kpzi-menu-item>
        <kpzi-menu-item disabled>Paste as plain text</kpzi-menu-item>
        <kpzi-menu-item>Delete</kpzi-menu-item>
        <kpzi-menu-item>Duplicate</kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'Edit', { user: userEvent });
    await menu.focusTrigger();
    await menu.press('{ArrowDown}');
    await menu.waitForOpen();

    // The typeahead search resets 500 ms after the last character: wait that long between
    // searches that must not join.
    const searchResets = () => new Promise((resolve) => setTimeout(resolve, 600));

    await step('A character moves focus to the next item starting with it', async () => {
      await menu.press('p');
      await expect(menu.focusedItem).toBe('Paste');
      await expect(menu.isItemFocusVisible).toBe(true);
    });
    await step('Repeating it cycles through the matches', async () => {
      await searchResets();
      await menu.press('d');
      await expect(menu.focusedItem).toBe('Delete');
      await menu.press('d');
      await expect(menu.focusedItem).toBe('Duplicate');
      await menu.press('d');
      await expect(menu.focusedItem).toBe('Delete');
    });
    await step('Typed quickly, characters build one search; matching ignores case', async () => {
      await menu.press('{Home}');
      await searchResets();
      await menu.press('DU');
      await expect(menu.focusedItem).toBe('Duplicate');
    });
    await step('A character no item starts with leaves focus where it is', async () => {
      await searchResets();
      await menu.press('z');
      await expect(menu.focusedItem).toBe('Duplicate');
      await expect(menu.isOpen).toBe(true);
    });
  },
};

export const TypeaheadLight = inTheme('light', typeahead);
export const TypeaheadDark = inTheme('dark', typeahead);
export const TypeaheadRtlLight = inTheme('light', inDirection('rtl', typeahead));
export const TypeaheadRtlDark = inTheme('dark', inDirection('rtl', typeahead));

// ---- Activating an action ----

const selectAction: Story = {
  render: FileMenu,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });
    const onSelect = fn<(detail: KpziMenuSelectDetail) => void>();
    menu.host.addEventListener('select', (event) =>
      onSelect((event as CustomEvent<KpziMenuSelectDetail>).detail),
    );

    await step('Enter on an action fires select, closes, and returns focus', async () => {
      await menu.focusTrigger();
      await menu.press('{ArrowDown}');
      await menu.waitForOpen();
      await menu.press('{ArrowDown}{ArrowDown}');
      await expect(menu.focusedItem).toBe('Save as');
      await menu.press('{Enter}');
      await expect(onSelect).toHaveBeenCalledTimes(1);
      await expect(onSelect.mock.calls[0][0].value).toBe('Save as');
      await expect(onSelect.mock.calls[0][0].item).toBe(menu.item('Save as'));
      await menu.waitForClosed();
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.isTriggerFocused).toBe(true);
    });
    await step(
      'A pointer click on the trigger opens it; a click on an action selects it',
      async () => {
        await menu.clickTrigger();
        await menu.waitForOpen();
        await expect(menu.focusedItem).toBe('New');
        await menu.clickItem('Print');
        await expect(onSelect).toHaveBeenCalledTimes(2);
        await expect(onSelect.mock.calls[1][0].value).toBe('Print');
        await menu.waitForClosed();
        await expect(menu.isTriggerFocused).toBe(true);
      },
    );
    await step('A disabled item cannot be clicked', async () => {
      await menu.clickTrigger();
      await menu.waitForOpen();
      await menu.clickItem('Save');
      await expect(onSelect).toHaveBeenCalledTimes(2);
      await expect(menu.isOpen).toBe(true);
    });
    await step('Clicking the trigger of an open menu closes it', async () => {
      await menu.clickTrigger();
      await menu.waitForClosed();
      await expect(menu.triggerExpanded).toBe('false');
    });
  },
};

export const SelectActionLight = inTheme('light', selectAction);
export const SelectActionDark = inTheme('dark', selectAction);

const cancelSelect: Story = {
  render: FileMenu,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });
    menu.host.addEventListener('select', (event) => event.preventDefault());
    await step('A cancelled select keeps the menu open and focus on the item', async () => {
      await menu.focusTrigger();
      await menu.press('{Enter}');
      await menu.waitForOpen();
      await menu.press('{Enter}');
      await expect(menu.isOpen).toBe(true);
      await expect(menu.focusedItem).toBe('New');
    });
  },
};

export const CancelSelectLight = inTheme('light', cancelSelect);
export const CancelSelectDark = inTheme('dark', cancelSelect);

// ---- Checkbox and radio items ----

const checkable: Story = {
  render: () => (
    <div style={{ ...stage, minBlockSize: 400 }}>
      <kpzi-menu>
        <button slot="trigger" className="kpzi-button">
          View
        </button>
        <kpzi-menu-item type="checkbox">Show sidebar</kpzi-menu-item>
        <kpzi-menu-item type="radio" group="size" checked>
          Small
        </kpzi-menu-item>
        <kpzi-menu-item type="radio" group="size">
          Large
        </kpzi-menu-item>
        <kpzi-menu-item type="radio" group="order" checked>
          Ascending
        </kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'View', { user: userEvent });
    const onChange = fn<(label: string | undefined) => void>();
    menu.host.addEventListener('change', (event) => {
      onChange((event.target as HTMLElement).textContent?.trim());
    });
    await menu.focusTrigger();
    await menu.press('{ArrowDown}');
    await menu.waitForOpen();

    await step(
      'Space toggles a checkbox item, shows the checkmark and keeps the menu open',
      async () => {
        await expect(menu.itemChecked('Show sidebar')).toBe('false');
        await expect(menu.itemShowsCheck('Show sidebar')).toBe(false);
        await menu.press(' ');
        await expect(menu.itemChecked('Show sidebar')).toBe('true');
        await expect(menu.itemShowsCheck('Show sidebar')).toBe(true);
        await expect(onChange).toHaveBeenLastCalledWith('Show sidebar');
        await expect(menu.isOpen).toBe(true);
        await expect(menu.focusedItem).toBe('Show sidebar');
      },
    );
    await step('Enter toggles it back', async () => {
      await menu.press('{Enter}');
      await expect(menu.itemChecked('Show sidebar')).toBe('false');
      await expect(onChange).toHaveBeenCalledTimes(2);
    });
    await step('A radio item is exclusive in its group, and closes the menu', async () => {
      await menu.press('{ArrowDown}{ArrowDown}');
      await expect(menu.focusedItem).toBe('Large');
      await menu.press('{Enter}');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
      await expect(menu.itemChecked('Large')).toBe('true');
      await expect(menu.itemChecked('Small')).toBe('false');
      await expect(menu.itemShowsCheck('Large')).toBe(true);
      await expect(menu.itemShowsCheck('Small')).toBe(false);
      await expect(onChange).toHaveBeenLastCalledWith('Large');
    });
    await step('Another group keeps its own choice', async () => {
      await expect(menu.itemChecked('Ascending')).toBe('true');
    });
    await step('Choosing the checked radio item again fires no change', async () => {
      await menu.clickTrigger();
      await menu.waitForOpen();
      await menu.clickItem('Large');
      await menu.waitForClosed();
      await expect(onChange).toHaveBeenCalledTimes(3);
    });
  },
};

export const CheckableLight = inTheme('light', checkable);
export const CheckableDark = inTheme('dark', checkable);

// ---- Closing ----

const closing: Story = {
  render: () => (
    <div style={{ ...stage, gap: 'var(--kpzi-space-4)', alignItems: 'flex-start' }}>
      <kpzi-menu>
        <button slot="trigger" className="kpzi-button">
          File
        </button>
        <kpzi-menu-item>New</kpzi-menu-item>
        <kpzi-menu-item>Open</kpzi-menu-item>
      </kpzi-menu>
      <button className="kpzi-button">After</button>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });

    await step('Tab closes the menu and moves focus out of it', async () => {
      await menu.focusTrigger();
      await menu.press('{ArrowDown}');
      await menu.waitForOpen();
      await expect(menu.focusedItem).toBe('New');
      await menu.tab();
      await menu.waitForClosed();
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.containsFocus).toBe(false);
    });
    await step('A click outside closes the menu', async () => {
      await menu.clickTrigger();
      await menu.waitForOpen();
      await menu.clickOutside();
      await menu.waitForClosed();
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.containsFocus).toBe(false);
    });
  },
};

export const ClosingLight = inTheme('light', closing);
export const ClosingDark = inTheme('dark', closing);

// ---- Placement (rendered output) ----

const placement: Story = {
  render: FileMenu,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });
    await menu.clickTrigger();
    await menu.waitForOpen();
    await step('The menu opens below the trigger, aligned to its inline start', async () => {
      const trigger = menu.triggerRect;
      const box = menu.menuRect;
      await expect(box.top).toBeGreaterThanOrEqual(trigger.bottom);
      await expect(box.top - trigger.bottom).toBeLessThanOrEqual(8);
      if (menu.direction === 'rtl') {
        await expect(Math.abs(box.right - trigger.right)).toBeLessThanOrEqual(1);
      } else {
        await expect(Math.abs(box.left - trigger.left)).toBeLessThanOrEqual(1);
      }
    });
  },
};

export const PlacementLight = inTheme('light', placement);
export const PlacementDark = inTheme('dark', placement);
export const PlacementRtlLight = inTheme('light', inDirection('rtl', placement));
export const PlacementRtlDark = inTheme('dark', inDirection('rtl', placement));

const flips: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh' }}>
      <div style={{ position: 'absolute', insetBlockEnd: 8, insetInlineStart: 8 }}>
        <kpzi-menu label="Near the bottom">
          <button slot="trigger" className="kpzi-button">
            Bottom
          </button>
          <kpzi-menu-item>First action</kpzi-menu-item>
          <kpzi-menu-item>Second action</kpzi-menu-item>
          <kpzi-menu-item>Third action</kpzi-menu-item>
        </kpzi-menu>
      </div>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'Near the bottom', { user: userEvent });
    await menu.clickTrigger();
    await menu.waitForOpen();
    await step('Near the bottom edge the menu flips above the trigger', async () => {
      await expect(menu.menuRect.bottom).toBeLessThanOrEqual(menu.triggerRect.top);
      await expect(menu.menuRect.top).toBeGreaterThanOrEqual(0);
    });
  },
};

export const FlipsLight = inTheme('light', flips);
export const FlipsDark = inTheme('dark', flips);

// ---- Trigger named with for ----

const forTrigger: Story = {
  render: () => (
    <div style={{ ...stage, gap: 'var(--kpzi-space-2)', alignItems: 'flex-start' }}>
      <button id="menu-test-for" className="kpzi-button">
        Export
      </button>
      <kpzi-menu for="menu-test-for" id="menu-test-export">
        <kpzi-menu-item>PDF</kpzi-menu-item>
        <kpzi-menu-item>Plain text</kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'Export', { user: userEvent });
    await step('The host is the popover; the trigger points at it', async () => {
      await expect(menu.triggerMode).toBe('for');
      await expect(menu.triggerHasPopup).toBe('menu');
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.triggerControls).toBe('menu-test-export');
    });
    await step('ArrowDown opens it on the first item, below the trigger', async () => {
      await menu.focusTrigger();
      await menu.press('{ArrowDown}');
      await menu.waitForOpen();
      await expect(menu.triggerExpanded).toBe('true');
      await expect(menu.focusedItem).toBe('PDF');
      await expect(menu.isItemFocusVisible).toBe(true);
      await expect(menu.menuRect.top).toBeGreaterThanOrEqual(menu.triggerRect.bottom);
      const aligned =
        menu.direction === 'rtl'
          ? Math.abs(menu.menuRect.right - menu.triggerRect.right)
          : Math.abs(menu.menuRect.left - menu.triggerRect.left);
      await expect(aligned).toBeLessThanOrEqual(1);
    });
    await step('ArrowDown moves focus; Escape closes and returns focus', async () => {
      await menu.press('{ArrowDown}');
      await expect(menu.focusedItem).toBe('Plain text');
      await menu.press('{Escape}');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
      await expect(menu.triggerExpanded).toBe('false');
    });
    await step('A click on an item selects it and closes the menu', async () => {
      await menu.clickTrigger();
      await menu.waitForOpen();
      await menu.clickItem('PDF');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
    });
  },
};

export const ForTriggerLight = inTheme('light', forTrigger);
export const ForTriggerDark = inTheme('dark', forTrigger);
export const ForTriggerRtlLight = inTheme('light', inDirection('rtl', forTrigger));
export const ForTriggerRtlDark = inTheme('dark', inDirection('rtl', forTrigger));

/** Switching from `for` to wrapping moves the popover from the host to the inner menu. */
const modeChange: Story = {
  render: () => (
    <div style={{ ...stage, gap: 'var(--kpzi-space-2)', alignItems: 'flex-start' }}>
      <button id="menu-test-mode" className="kpzi-button">
        Share
      </button>
      <kpzi-menu for="menu-test-mode" id="menu-test-share">
        <kpzi-menu-item>Copy link</kpzi-menu-item>
        <kpzi-menu-item>Email</kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'Share', { user: userEvent });
    await step('Starts in for mode', async () => {
      await expect(menu.triggerMode).toBe('for');
      await expect(menu.triggerControls).toBe('menu-test-share');
    });
    await step('Wrapping the trigger switches to wrap mode', async () => {
      await menu.wrapTrigger();
      await expect(menu.triggerMode).toBe('wrap');
      await expect(menu.triggerHasPopup).toBe('menu');
      await expect(menu.triggerControls).toBe(null);
    });
    await step('The wrapped menu opens below the trigger and closes back to it', async () => {
      await menu.focusTrigger();
      await menu.press('{ArrowDown}');
      await menu.waitForOpen();
      await expect(menu.triggerExpanded).toBe('true');
      await expect(menu.focusedItem).toBe('Copy link');
      await expect(menu.menuRect.top).toBeGreaterThanOrEqual(menu.triggerRect.bottom);
      await menu.press('{Escape}');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
      await expect(menu.triggerExpanded).toBe('false');
    });
  },
};

export const ModeChangeLight = inTheme('light', modeChange);
export const ModeChangeDark = inTheme('dark', modeChange);

// ---- KPZI button triggers ----

const kpziTriggers: Story = {
  render: () => (
    <div style={{ ...stage, gap: 'var(--kpzi-space-4)', alignItems: 'flex-start' }}>
      <kpzi-menu>
        <kpzi-button slot="trigger">Sort</kpzi-button>
        <kpzi-menu-item>Newest first</kpzi-menu-item>
        <kpzi-menu-item>Oldest first</kpzi-menu-item>
      </kpzi-menu>
      <kpzi-menu>
        <kpzi-icon-button slot="trigger" label="More actions">
          <kpzi-icon name="more-vert"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-menu-item>Rename</kpzi-menu-item>
        <kpzi-menu-item>Delete</kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const sort = await KpziMenuObject.find(canvasElement, 'Sort', { user: userEvent });
    const more = await KpziMenuObject.find(canvasElement, 'More actions', { user: userEvent });

    await step('Both inner controls expose their popup and collapsed state', async () => {
      await expect(sort.triggerHasPopup).toBe('menu');
      await expect(sort.triggerExpanded).toBe('false');
      await expect(more.triggerHasPopup).toBe('menu');
      await expect(more.triggerExpanded).toBe('false');
    });
    await step('A <kpzi-button> trigger opens the menu with ArrowDown', async () => {
      await sort.focusTrigger();
      await expect(sort.isTriggerFocused).toBe(true);
      await sort.press('{ArrowDown}');
      await sort.waitForOpen();
      await expect(sort.triggerExpanded).toBe('true');
      await expect(sort.focusedItem).toBe('Newest first');
    });
    await step('Escape returns focus to the button inside <kpzi-button>', async () => {
      await sort.press('{Escape}');
      await sort.waitForClosed();
      await expect(sort.triggerExpanded).toBe('false');
      await expect(sort.isTriggerFocused).toBe(true);
    });
    await step('A <kpzi-icon-button> trigger names the menu and opens it on click', async () => {
      await expect(more.accessibleName).toBe('More actions');
      await more.clickTrigger();
      await more.waitForOpen();
      await expect(more.triggerExpanded).toBe('true');
      await expect(more.focusedItem).toBe('Rename');
      await more.press('{End}');
      await expect(more.focusedItem).toBe('Delete');
      await more.press('{Enter}');
      await more.waitForClosed();
      await expect(more.triggerExpanded).toBe('false');
      await expect(more.isTriggerFocused).toBe(true);
    });
  },
};

export const KpziTriggersLight = inTheme('light', kpziTriggers);
export const KpziTriggersDark = inTheme('dark', kpziTriggers);

const fabTrigger: Story = {
  render: () => (
    <div style={stage}>
      <kpzi-fab id="fab-trigger-first" label="Actions" icon="more-vert"></kpzi-fab>
      <kpzi-fab id="fab-trigger-second" label="Other actions" icon="more-vert"></kpzi-fab>
      <kpzi-menu for="fab-trigger-first" id="fab-trigger-menu" label="Actions">
        <kpzi-menu-item>Rename</kpzi-menu-item>
      </kpzi-menu>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'Actions', { user: userEvent });
    await step(
      'The FAB exposes a collapsed menu without an invalid cross-shadow idref',
      async () => {
        await expect(menu.triggerExpanded).toBe('false');
        await expect(menu.triggerHasPopup).toBe('menu');
        await expect(menu.triggerControls).toBeNull();
      },
    );
    await step('The FAB opens and closes the menu', async () => {
      await menu.clickTrigger();
      await menu.waitForOpen();
      await expect(menu.triggerExpanded).toBe('true');
      await menu.press('{Escape}');
      await menu.waitForClosed();
      await expect(menu.isTriggerFocused).toBe(true);
      await expect(menu.triggerExpanded).toBe('false');
    });
    await step('Changing the trigger cleans up the old FAB', async () => {
      menu.useTrigger('fab-trigger-second');
      await expect(menu.triggerStateOf('fab-trigger-first')).toEqual([null, null]);
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.triggerHasPopup).toBe('menu');
    });
    await step('Reconnecting restores the active trigger state', async () => {
      await expect(menu.disconnectAndReconnect()).toEqual([null, null]);
      await expect(menu.triggerExpanded).toBe('false');
      await expect(menu.triggerHasPopup).toBe('menu');
    });
  },
};

export const FabTriggerLight = inTheme('light', fabTrigger);
export const FabTriggerDark = inTheme('dark', fabTrigger);

// ---- Open from code ----

const openProperty: Story = {
  render: FileMenu,
  play: async ({ canvasElement, userEvent, step }) => {
    const menu = await KpziMenuObject.find(canvasElement, 'File', { user: userEvent });
    const onToggle = fn<(state: string) => void>();
    menu.host.addEventListener('toggle', (event) => {
      onToggle(event.newState);
    });
    await step('Setting open shows the menu and fires toggle', async () => {
      menu.host.open = true;
      await expect(menu.triggerExpanded).toBe('true');
      await menu.waitForOpen();
      await expect(menu.triggerExpanded).toBe('true');
      await waitFor(() => expect(onToggle).toHaveBeenLastCalledWith('open'));
    });
    await step('Choosing an item closes it and clears open', async () => {
      await menu.clickItem('New');
      await menu.waitForClosed();
      await expect(menu.host.open).toBe(false);
      await expect(menu.host.hasAttribute('open')).toBe(false);
      await waitFor(() => expect(onToggle).toHaveBeenLastCalledWith('closed'));
    });
  },
};

export const OpenPropertyLight = inTheme('light', openProperty);
export const OpenPropertyDark = inTheme('dark', openProperty);
