import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import '../list-item/index';
import type {} from '../list-item/jsx';
import { KpziListItemObject } from '../list-item/kpzi-list-item.object';
import { KpziListObject } from './kpzi-list.object';

const meta: Meta = {
  title: 'Components/List/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

// ---- Structure ----

const structure: Story = {
  render: () => (
    <kpzi-list subheader="Settings" variant="divided" lines="2">
      <kpzi-list-item type="link" href="#account" headline="Account" />
      <kpzi-list-item type="link" href="#privacy" headline="Privacy" />
      <kpzi-list-item type="button" headline="Sign out" />
    </kpzi-list>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const list = await KpziListObject.find(canvasElement, 'Settings', { user: userEvent });
    await step('The subheader is visible and names the list', async () => {
      await expect(list.subheader).toBe('Settings');
      await expect(list.accessibleName).toBe('Settings');
      await expect(list.itemCount).toBe(3);
    });
    await step('Divided lists draw a divider between rows, not above the first', async () => {
      await expect(list.dividerAbove(0)).toBe('none');
      await expect(list.dividerAbove(1)).toBe('solid');
      await expect(list.dividerAbove(2)).toBe('solid');
    });
    await step('lines="2" gives every row at least the two-line height', async () => {
      await expect(list.rowHeight(0)).toBeGreaterThanOrEqual(72);
    });
    await step('The list text uses the text token in the current theme', async () => {
      await expect(list.textColor).toBe(tokenColor(list.host, '--kpzi-color-text'));
    });
  },
};
export const StructureLight = inTheme('light', structure);
export const StructureDark = inTheme('dark', structure);

// ---- Keyboard ----

const keyboard: Story = {
  render: () => (
    <>
      <kpzi-list label="Files">
        <kpzi-list-item type="link" href="#report" headline="Report">
          <button slot="trailing" type="button" aria-label="More for Report">
            ⋮
          </button>
        </kpzi-list-item>
        <kpzi-list-item type="button" headline="Upload" />
      </kpzi-list>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const [report, upload] = KpziListItemObject.all(canvasElement, { user: userEvent });
    // Testing Library's tab() only walks the light DOM, so it can't step into the rows' shadow
    // roots. The real Tab order (before → Report → More for Report → Upload) is checked in a
    // browser; see the testing record in Accessibility.mdx.
    await step('The row target and the secondary action are separate focus stops', async () => {
      await report.focus();
      await expect(report.isFocused).toBe(true);
      report.trailing!.focus();
      await expect(document.activeElement).toBe(report.trailing);
      await upload.focus();
      await expect(upload.isFocused).toBe(true);
    });
    await step('Arrow keys do nothing: a list is not a composite widget', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(upload.isFocused).toBe(true);
    });
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

// ---- Right-to-left ----

const rtl: Story = {
  render: () => (
    <div dir="rtl">
      <kpzi-list label="الإعدادات">
        <kpzi-list-item type="link" href="#account" headline="الحساب" supporting-text="الاسم">
          <span slot="leading">●</span>
          <button slot="trailing" type="button" aria-label="المزيد">
            ⋮
          </button>
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const [row] = KpziListItemObject.all(canvasElement, { user: userEvent });
    await step('Leading content is on the right and trailing on the left', async () => {
      const leading = row.host.querySelector('[slot="leading"]')!.getBoundingClientRect();
      const trailing = row.trailing!.getBoundingClientRect();
      await expect(leading.left).toBeGreaterThan(trailing.right);
    });
    await step(
      'The stretched target still covers the row, and the trailing action stays separate',
      async () => {
        await expect(row.targetAt('supporting')).toBe('action');
        await expect(row.targetAt('trailing')).toBe('own');
      },
    );
  },
};
export const RtlLight = inTheme('light', inDirection('rtl', rtl));
export const RtlDark = inTheme('dark', inDirection('rtl', rtl));
