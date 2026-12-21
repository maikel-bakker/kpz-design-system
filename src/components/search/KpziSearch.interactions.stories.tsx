import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import type { KpziUser } from '../../testing';
import './index';
import { KpziSearchObject } from './kpzi-search.object';

const meta: Meta = {
  title: 'Components/Search/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

const renderSearch = () => (
  <kpzi-search label="Search components" placeholder="Search components" />
);
const setup = (canvasElement: HTMLElement, userEvent: KpziUser) => {
  const search = KpziSearchObject.get(canvasElement, 'Search components', { user: userEvent });
  search.host.suggestions = [
    { value: 'button', label: 'Button' },
    { value: 'text-field', label: 'Text field' },
    { value: 'tooltip', label: 'Tooltip' },
  ];
  return search;
};

const typing: Story = {
  render: renderSearch,
  play: async ({ canvasElement, userEvent }) => {
    const search = setup(canvasElement, userEvent);
    await search.type('bu');
    await expect(search.value).toBe('bu');
    await expect(search.isExpanded).toBe(true);
    await expect(search.suggestionCount).toBe(3);
    await expect(getComputedStyle(search.host.input).color).toBe(
      tokenColor(search.host, '--kpzi-search-text'),
    );
  },
};
export const TypingLight = inTheme('light', typing);
export const TypingDark = inTheme('dark', typing);

const keyboard: Story = {
  render: renderSearch,
  play: async ({ canvasElement, userEvent }) => {
    const search = setup(canvasElement, userEvent);
    await search.focus();
    await search.press('{ArrowDown}');
    await expect(search.isExpanded).toBe(true);
    await search.press('{ArrowDown}');
    await expect(search.activeDescendant).not.toBe('');
    await expect(search.isFocused).toBe(true);
    await search.press('{Escape}');
    await expect(search.isExpanded).toBe(false);
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

const choose: Story = {
  render: renderSearch,
  play: async ({ canvasElement, userEvent }) => {
    const search = setup(canvasElement, userEvent);
    await search.focus();
    await search.press('{ArrowDown}');
    await search.choose(0);
    await expect(search.value).toBe('button');
    await expect(search.isExpanded).toBe(false);
  },
};
export const ChooseLight = inTheme('light', choose);
export const ChooseDark = inTheme('dark', choose);

const clear: Story = {
  render: () => <kpzi-search label="Search components" value="button" />,
  play: async ({ canvasElement, userEvent }) => {
    const search = KpziSearchObject.get(canvasElement, 'Search components', { user: userEvent });
    await search.clickClear();
    await expect(search.value).toBe('');
    await expect(search.isFocused).toBe(true);
  },
};
export const ClearLight = inTheme('light', clear);
export const ClearDark = inTheme('dark', clear);

const rtl: Story = {
  render: renderSearch,
  play: async ({ canvasElement, userEvent }) => {
    const search = setup(canvasElement, userEvent);
    await search.focus();
    await search.press('{ArrowDown}');
    await expect(search.isExpanded).toBe(true);
  },
};
export const RtlLight = inTheme('light', inDirection('rtl', rtl));
export const RtlDark = inTheme('dark', inDirection('rtl', rtl));
