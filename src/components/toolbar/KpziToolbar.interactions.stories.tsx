import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import './index';
import type {} from './jsx';
import { KpziToolbarObject } from './kpzi-toolbar.object';

interface ToolbarInteractionArgs {
  onDisabledAction: (event: unknown) => void;
}

const meta: Meta<ToolbarInteractionArgs> = {
  title: 'Components/Toolbar/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onDisabledAction: fn() },
};

export default meta;
type Story = StoryObj<ToolbarInteractionArgs>;

const renderToolbar: Story = {
  render: () => (
    <kpzi-toolbar label="Text formatting">
      <button className="kpzi-button kpzi-button--tertiary" type="button" aria-pressed="false">
        Bold
      </button>
      <button className="kpzi-button kpzi-button--tertiary" type="button" aria-pressed="true">
        Italic
      </button>
      <button className="kpzi-button kpzi-button--tertiary" type="button" aria-pressed="false">
        Underline
      </button>
    </kpzi-toolbar>
  ),
  play: async ({ canvasElement, globals, userEvent, step }) => {
    const toolbar = await KpziToolbarObject.find(canvasElement, 'Text formatting', {
      user: userEvent,
    });
    await step('The toolbar has its accessible role, name and current theme', async () => {
      await expect(toolbar.inner.getAttribute('role')).toBe('toolbar');
      await expect(toolbar.accessibleName).toBe('Text formatting');
      await expect(toolbar.theme).toBe(globals.kpziTheme);
      await expect(toolbar.ariaOrientation).toBeNull();
    });
    await step('The toolbar surface comes from its component token', async () => {
      await expect(toolbar.backgroundColor).toBe(
        tokenColor(toolbar.host, '--kpzi-toolbar-background'),
      );
    });
    await step('Toggle children retain their pressed states', async () => {
      await expect(toolbar.control('Bold').getAttribute('aria-pressed')).toBe('false');
      await expect(toolbar.control('Italic').getAttribute('aria-pressed')).toBe('true');
    });
  },
};

export const RendersLight = inTheme('light', renderToolbar);
export const RendersDark = inTheme('dark', renderToolbar);

const navigation: Story = {
  render: () => (
    <div>
      <button className="kpzi-button" type="button" data-before>
        Before
      </button>
      <kpzi-toolbar label="Text formatting">
        <button className="kpzi-button" type="button">
          Bold
        </button>
        <div role="group" aria-label="Text style">
          <button className="kpzi-button" type="button">
            Italic
          </button>
          <button className="kpzi-button" type="button">
            Underline
          </button>
        </div>
      </kpzi-toolbar>
      <button className="kpzi-button" type="button" data-after>
        After
      </button>
    </div>
  ),
  play: async ({ canvasElement, globals, userEvent, step }) => {
    const toolbar = await KpziToolbarObject.find(canvasElement, 'Text formatting', {
      user: userEvent,
    });
    const before = canvasElement.querySelector<HTMLButtonElement>('[data-before]');
    const after = canvasElement.querySelector<HTMLButtonElement>('[data-after]');
    if (!before || !after) throw new Error('Expected buttons before and after the toolbar.');

    await step('The toolbar exposes one tab stop across plain and grouped buttons', async () => {
      await expect(toolbar.theme).toBe(globals.kpziTheme);
      await expect(toolbar.controls.map((control) => control.textContent?.trim())).toEqual([
        'Bold',
        'Italic',
        'Underline',
      ]);
      await expect(toolbar.tabStopControls).toHaveLength(1);
      await expect(toolbar.tabStopControls[0]).toBe(toolbar.control('Bold'));
      await userEvent.click(before);
      await toolbar.tab();
      await expect(toolbar.focusedControl).toBe(toolbar.control('Bold'));
      await expect(toolbar.isFocused).toBe(true);
      await expect(toolbar.isFocusVisible).toBe(true);
    });
    await step('Arrows wrap in order, and Home and End reach the edges', async () => {
      await toolbar.pressFocused('{ArrowRight}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Italic'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{ArrowRight}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Underline'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{ArrowRight}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Bold'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{End}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Underline'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{Home}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Bold'));
      await expect(toolbar.isFocused).toBe(true);
    });
    await step('Tab exits and Shift+Tab returns to the last focused control', async () => {
      await toolbar.pressFocused('{ArrowRight}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Italic'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.tab();
      await expect(toolbar.focusedElement).toBe(after);
      await toolbar.tab(true);
      await expect(toolbar.focusedControl).toBe(toolbar.control('Italic'));
      await expect(toolbar.isFocused).toBe(true);
    });
  },
};

export const NavigationLight = inTheme('light', navigation);
export const NavigationDark = inTheme('dark', navigation);

const verticalNavigation: Story = {
  render: () => (
    <kpzi-toolbar label="Map actions" variant="floating" orientation="vertical">
      <button className="kpzi-button" type="button">
        Zoom in
      </button>
      <button className="kpzi-button" type="button">
        Zoom out
      </button>
      <button className="kpzi-button" type="button">
        Recenter
      </button>
    </kpzi-toolbar>
  ),
  play: async ({ canvasElement, globals, userEvent, step }) => {
    const toolbar = await KpziToolbarObject.find(canvasElement, 'Map actions', {
      user: userEvent,
    });
    await step('Vertical floating orientation is exposed to assistive technology', async () => {
      await expect(toolbar.theme).toBe(globals.kpziTheme);
      await expect(toolbar.ariaOrientation).toBe('vertical');
      await toolbar.focusControl('Zoom in');
      await expect(toolbar.isFocused).toBe(true);
    });
    await step('Up and Down move through controls and wrap', async () => {
      await toolbar.pressFocused('{ArrowDown}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Zoom out'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{ArrowUp}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Zoom in'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{ArrowUp}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Recenter'));
      await expect(toolbar.isFocused).toBe(true);
    });
  },
};

export const VerticalLight = inTheme('light', verticalNavigation);
export const VerticalDark = inTheme('dark', verticalNavigation);

const rtlNavigation: Story = {
  ...navigation,
  play: async ({ canvasElement, globals, userEvent, step }) => {
    const toolbar = await KpziToolbarObject.find(canvasElement, 'Text formatting', {
      user: userEvent,
    });
    await step('The canvas and toolbar are right-to-left', async () => {
      await expect(toolbar.theme).toBe(globals.kpziTheme);
      await expect(toolbar.direction).toBe('rtl');
      await toolbar.focusControl('Bold');
      await expect(toolbar.isFocused).toBe(true);
    });
    await step('Left advances and Right moves backwards in right-to-left', async () => {
      await toolbar.pressFocused('{ArrowLeft}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Italic'));
      await expect(toolbar.isFocused).toBe(true);
      await toolbar.pressFocused('{ArrowRight}');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Bold'));
      await expect(toolbar.isFocused).toBe(true);
    });
  },
};

export const RtlNavigationLight = inTheme('light', inDirection('rtl', rtlNavigation));
export const RtlNavigationDark = inTheme('dark', inDirection('rtl', rtlNavigation));

const disabledControls: Story = {
  render: ({ onDisabledAction }) => (
    <kpzi-toolbar label="Document actions">
      <button className="kpzi-button" type="button" onClick={onDisabledAction}>
        Save
      </button>
      <button className="kpzi-button" type="button" disabled onClick={onDisabledAction}>
        Publish
      </button>
      <kpzi-button disabled onClick={onDisabledAction}>
        Delete
      </kpzi-button>
      <kpzi-button loading loading-label="Saving" onClick={onDisabledAction}>
        Saving
      </kpzi-button>
      <button className="kpzi-button" type="button" onClick={onDisabledAction}>
        Close
      </button>
    </kpzi-toolbar>
  ),
  play: async ({ args, canvasElement, globals, userEvent, step }) => {
    const toolbar = await KpziToolbarObject.find(canvasElement, 'Document actions', {
      user: userEvent,
    });
    await step('Actual native and KPZI disabled buttons are disabled controls', async () => {
      await expect(toolbar.theme).toBe(globals.kpziTheme);
      await expect(toolbar.isDisabled('Publish')).toBe(true);
      await expect(toolbar.isDisabled('Delete')).toBe(true);
      await expect(toolbar.isAriaDisabled('Saving')).toBe(true);
      await toolbar.focusControl('Save');
      await expect(toolbar.focusedControl).toBe(toolbar.control('Save'));
      await expect(toolbar.isFocused).toBe(true);
    });
    await step(
      'Native disabled controls are skipped; a focusable aria-disabled control remains in order',
      async () => {
        await toolbar.pressFocused('{ArrowRight}');
        await expect(toolbar.focusedControl).toBe(toolbar.control('Saving'));
        await expect(toolbar.isFocused).toBe(true);
        await toolbar.pressFocused('{ArrowRight}');
        await expect(toolbar.focusedControl).toBe(toolbar.control('Close'));
        await expect(toolbar.isFocused).toBe(true);
        await toolbar.focusControl('Publish');
        await expect(toolbar.focusedControl).not.toBe(toolbar.control('Publish'));
        await expect(toolbar.isFocused).toBe(true);
        await toolbar.focusControl('Delete');
        await expect(toolbar.focusedControl).not.toBe(toolbar.control('Delete'));
        await expect(toolbar.isFocused).toBe(true);
      },
    );
    await step('Disabled controls are not activated by pointer input', async () => {
      await toolbar.clickControl('Publish');
      await toolbar.clickControl('Delete');
      await toolbar.clickControl('Saving');
      await expect(args.onDisabledAction).not.toHaveBeenCalled();
    });
  },
};

export const DisabledLight = inTheme('light', disabledControls);
export const DisabledDark = inTheme('dark', disabledControls);

const editableChild: Story = {
  render: () => (
    <kpzi-toolbar label="Text editing">
      <button className="kpzi-button" type="button">
        Bold
      </button>
      <input aria-label="Find text" defaultValue="KPZI" />
      <button className="kpzi-button" type="button">
        Italic
      </button>
    </kpzi-toolbar>
  ),
  play: async ({ canvasElement, globals, userEvent, step }) => {
    const toolbar = await KpziToolbarObject.find(canvasElement, 'Text editing', {
      user: userEvent,
    });
    const input = toolbar.input;
    if (!input) throw new Error('Expected the editable input inside the toolbar.');
    await step('Editable children are not toolbar roving items', async () => {
      await expect(toolbar.theme).toBe(globals.kpziTheme);
      await expect(toolbar.controls).toHaveLength(2);
      await toolbar.focusInput();
      await expect(toolbar.focusedElement).toBe(input);
      await expect(toolbar.containsFocus).toBe(true);
    });
    await step('The text field keeps its caret arrow keys', async () => {
      await toolbar.pressFocused('{End}');
      await expect(toolbar.focusedElement).toBe(input);
      await expect(input.selectionStart).toBe(4);
      await toolbar.pressFocused('{ArrowLeft}');
      await expect(toolbar.focusedElement).toBe(input);
      await expect(input.selectionStart).toBe(3);
    });
  },
};

export const EditableChildLight = inTheme('light', editableChild);
export const EditableChildDark = inTheme('dark', editableChild);
