import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziListItemObject } from './kpzi-list-item.object';

const meta: Meta = {
  title: 'Components/List item/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

const actions: Story = {
  render: () => (
    <ul className="kpzi-list">
      <kpzi-list-item headline="Open file" type="link" href="/file" />
      <kpzi-list-item headline="Save file" type="button" />
      <kpzi-list-item headline="Read only" disabled type="button" />
    </ul>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const link = await KpziListItemObject.find(canvasElement, 'Open file', { user: userEvent });
    const button = KpziListItemObject.get(canvasElement, 'Save file', { user: userEvent });
    const disabled = KpziListItemObject.get(canvasElement, 'Read only', { user: userEvent });
    await step('Rows use native primary targets without nesting', async () => {
      await expect(link.actionTag).toBe('a');
      await expect(button.actionTag).toBe('button');
      await expect(disabled.isDisabled).toBe(true);
    });
    await step('The row visual uses the text token in the current theme', async () => {
      await expect(link.textColor).toBe(tokenColor(link.host, '--kpzi-color-text'));
    });
    await step('Button rows receive focus through their native action', async () => {
      await button.focus();
      await expect(button.isFocused).toBe(true);
    });
  },
};

export const ActionsLight = inTheme('light', actions);
export const ActionsDark = inTheme('dark', actions);
