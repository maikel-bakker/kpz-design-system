import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import '../list/index';
import type {} from '../list/jsx';
import { KpziListItemObject } from './kpzi-list-item.object';

const meta: Meta = {
  title: 'Components/List item/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

// ---- Kinds ----

const onSave = fn();
const onMore = fn();

const kinds: Story = {
  render: () => (
    <kpzi-list label="Files">
      <kpzi-list-item
        type="link"
        href="#file"
        headline="Open file"
        supporting-text="Report.pdf"
        onClick={(event) => event.preventDefault()}
      >
        <span slot="leading">●</span>
        <button slot="trailing" type="button" aria-label="More for Open file" onClick={onMore}>
          ⋮
        </button>
      </kpzi-list-item>
      <kpzi-list-item type="button" headline="Save file" onClick={onSave} />
      <kpzi-list-item headline="Read only" supporting-text="No action" />
      <kpzi-list-item supporting-text="Headline in the slot">Slotted</kpzi-list-item>
    </kpzi-list>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    onSave.mockClear();
    onMore.mockClear();
    const link = await KpziListItemObject.find(canvasElement, 'Open file', { user: userEvent });
    const button = KpziListItemObject.get(canvasElement, 'Save file', { user: userEvent });
    const plain = KpziListItemObject.get(canvasElement, 'Read only', { user: userEvent });
    await step('Each kind renders its native headline target', async () => {
      await expect(link.actionTag).toBe('a');
      await expect(link.hasHref).toBe(true);
      await expect(button.actionTag).toBe('button');
      await expect(plain.actionTag).toBe('span');
    });
    await step('Each kind draws its headline, from the property or the slot', async () => {
      const slotted = KpziListItemObject.get(canvasElement, 'Slotted', { user: userEvent });
      for (const row of [link, button, plain, slotted]) {
        await expect(row.renderedHeadline).toBe(row.accessibleName);
        await expect(row.isHeadlineVisible).toBe(true);
      }
    });
    await step('The trailing action is not inside the primary target', async () => {
      await expect(link.isInsideAction(link.trailing!)).toBe(false);
    });
    await step('The stretched target covers the leading part and supporting text', async () => {
      await expect(link.targetAt('leading')).toBe('action');
      await expect(link.targetAt('supporting')).toBe('action');
      await expect(link.targetAt('trailing')).toBe('own');
    });
    await step('The trailing action works on its own; the button row fires click', async () => {
      await userEvent.click(link.trailing!);
      await expect(onMore).toHaveBeenCalledTimes(1);
      await button.click();
      await expect(onSave).toHaveBeenCalledTimes(1);
    });
    await step('The row text uses the headline token in the current theme', async () => {
      await expect(link.textColor).toBe(tokenColor(link.host, '--kpzi-list-item-headline-text'));
    });
  },
};
export const KindsLight = inTheme('light', kinds);
export const KindsDark = inTheme('dark', kinds);

// ---- Control rows ----

const controlRow: Story = {
  render: () => (
    <kpzi-list label="Connections">
      <kpzi-list-item headline="Wi-Fi" supporting-text="Home network">
        <input slot="trailing" type="checkbox" role="switch" aria-label="Wi-Fi" />
      </kpzi-list-item>
    </kpzi-list>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const row = await KpziListItemObject.find(canvasElement, 'Wi-Fi', { user: userEvent });
    const control = row.trailing as HTMLInputElement;
    await step('The headline becomes the row-wide target', async () => {
      await expect(row.actionTag).toBe('label');
    });
    await step('Clicking the supporting text toggles the control', async () => {
      await row.clickSupportingText();
      await expect(control.checked).toBe(true);
    });
    await step('Clicking the control itself toggles it once', async () => {
      await userEvent.click(control);
      await expect(control.checked).toBe(false);
    });
  },
};
export const ControlRowLight = inTheme('light', controlRow);
export const ControlRowDark = inTheme('dark', controlRow);

// ---- Disabled ----

const disabled: Story = {
  render: () => (
    <kpzi-list label="Disabled">
      <kpzi-list-item type="link" href="#billing" headline="Billing" disabled />
      <kpzi-list-item type="button" headline="Sync now" disabled />
      <kpzi-list-item headline="Location" supporting-text="Managed" disabled>
        <input slot="trailing" type="checkbox" role="switch" aria-label="Location" disabled />
      </kpzi-list-item>
    </kpzi-list>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const link = await KpziListItemObject.find(canvasElement, 'Billing', { user: userEvent });
    const button = KpziListItemObject.get(canvasElement, 'Sync now', { user: userEvent });
    const control = KpziListItemObject.get(canvasElement, 'Location', { user: userEvent });
    await step(
      'A disabled link row has no destination; a disabled button row is disabled',
      async () => {
        await expect(link.hasHref).toBe(false);
        await expect((button.action as HTMLButtonElement).disabled).toBe(true);
      },
    );
    await step('Disabled rows use the disabled text colour', async () => {
      const disabledText = tokenColor(link.host, '--kpzi-list-item-disabled-text');
      await expect(link.textColor).toBe(disabledText);
      await expect(button.textColor).toBe(disabledText);
      await expect(control.textColor).toBe(disabledText);
    });
    await step('Disabled rows have no stretched target', async () => {
      await expect(control.targetAt('supporting')).toBe('own');
    });
  },
};
export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);
