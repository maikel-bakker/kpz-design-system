import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import '../list-item/index';
import type {} from './jsx';
import { KpziListObject } from './kpzi-list.object';

const meta: Meta = {
  title: 'Components/List/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

const renders: Story = {
  render: () => (
    <kpzi-list label="Settings">
      <kpzi-list-item
        headline="Account"
        supporting-text="Name and email"
        type="link"
        href="/account"
      />
      <kpzi-list-item headline="Privacy" type="button" />
    </kpzi-list>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const list = await KpziListObject.find(canvasElement, 'Settings', { user: userEvent });
    await step('The list exposes native list semantics and its item count', async () => {
      await expect(list.role).toBe('list');
      await expect(list.itemCount).toBe(2);
    });
    await step('The HTML/CSS layer applies its text token', async () => {
      await expect(list.textColor).toBe(tokenColor(list.host, '--kpzi-color-text'));
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);
