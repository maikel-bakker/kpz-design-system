import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import '../../icons/home';
import '../../icons/home-filled';
import '../../icons/person';
import '../../icons/person-filled';
import '../../icons/settings';
import '../../icons/settings-filled';
import { KpziNavigationObject } from './kpzi-navigation.object';

const meta: Meta = {
  title: 'Components/Navigation/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

const onChange = fn();

const Destinations = () => (
  <>
    <kpzi-navigation-item value="home" href="#home" label="Home" icon="home" />
    <kpzi-navigation-item
      value="people"
      href="#people"
      label="People"
      icon="person"
      badge="3"
      badge-label="3 new"
    />
    <kpzi-navigation-item
      value="settings"
      href="#settings"
      label="Settings"
      icon="settings"
      badge="dot"
      badge-label="update available"
    />
  </>
);

// ---- Current page ----

const current: Story = {
  render: () => (
    <div style={{ inlineSize: '400px' }}>
      <kpzi-navigation
        label="Main"
        layout="bar"
        value="home"
        onClick={(event) => event.preventDefault()}
        onChange={onChange}
      >
        <Destinations />
      </kpzi-navigation>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    onChange.mockClear();
    const nav = await KpziNavigationObject.find(canvasElement, 'Main', { user: userEvent });
    await step(
      'Only the destination named by value is the current page, with the filled icon',
      async () => {
        await expect(nav.currentLabels).toEqual(['Home']);
        await expect(nav.iconOf('Home')).toBe('home-filled');
        await expect(nav.iconOf('People')).toBe('person');
      },
    );
    await step('Clicking a destination moves the current page and fires change', async () => {
      await nav.click('People');
      await expect(nav.currentLabels).toEqual(['People']);
      await expect(nav.iconOf('People')).toBe('person-filled');
      await expect(onChange).toHaveBeenCalledTimes(1);
    });
    await step('Clicking the current destination fires no change', async () => {
      await nav.click('People');
      await expect(onChange).toHaveBeenCalledTimes(1);
    });
    await step('Labels use the navigation text tokens', async () => {
      await expect(nav.textColor).toBe(tokenColor(nav.host, '--kpzi-color-text'));
    });
  },
};
export const CurrentPageLight = inTheme('light', current);
export const CurrentPageDark = inTheme('dark', current);

const noCurrent: Story = {
  render: () => (
    <div style={{ inlineSize: '400px' }}>
      <kpzi-navigation label="Main" layout="bar">
        <Destinations />
      </kpzi-navigation>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const nav = await KpziNavigationObject.find(canvasElement, 'Main', { user: userEvent });
    await step('Without value, no destination claims to be the current page', async () => {
      await expect(nav.currentLabels).toEqual([]);
      await expect(nav.host.value).toBe('');
    });
  },
};
export const NoCurrentPageLight = inTheme('light', noCurrent);
export const NoCurrentPageDark = inTheme('dark', noCurrent);

// ---- Badges ----

const badges: Story = {
  render: current.render,
  play: async ({ canvasElement, userEvent, step }) => {
    const nav = await KpziNavigationObject.find(canvasElement, 'Main', { user: userEvent });
    await step('Badges render as the Badge component: a count and a dot', async () => {
      await expect(nav.badgeOf('People')).toBe('count');
      await expect(nav.badgeOf('Settings')).toBe('dot');
      await expect(nav.badgeOf('Home')).toBeNull();
    });
    await step("Each badge's meaning is part of the destination's name", async () => {
      await expect(nav.nameOf('People')).toBe('People, 3 new');
      await expect(nav.nameOf('Settings')).toBe('Settings, update available');
      await expect(nav.nameOf('Home')).toBe('Home');
    });
  },
};
export const BadgesLight = inTheme('light', badges);
export const BadgesDark = inTheme('dark', badges);

// ---- Keyboard ----

const keyboard: Story = {
  render: current.render,
  play: async ({ canvasElement, userEvent, step }) => {
    const nav = await KpziNavigationObject.find(canvasElement, 'Main', { user: userEvent });
    await step('Enter on a focused destination follows it', async () => {
      await nav.focus('Settings');
      await expect(nav.isLinkFocused('Settings')).toBe(true);
      await nav.press('{Enter}');
      await expect(nav.currentLabels).toEqual(['Settings']);
    });
    await step('Arrow keys do not move focus: it is navigation, not a tablist', async () => {
      await nav.press('{ArrowLeft}');
      await expect(nav.isLinkFocused('Settings')).toBe(true);
    });
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

// ---- Layout ----

const auto: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '16px' }}>
      <div style={{ inlineSize: '400px' }}>
        <kpzi-navigation label="Compact" layout="auto" value="home">
          <Destinations />
        </kpzi-navigation>
      </div>
      <div style={{ inlineSize: '700px', blockSize: '320px' }}>
        <kpzi-navigation label="Medium" layout="auto" value="home" style={{ blockSize: '100%' }}>
          <Destinations />
        </kpzi-navigation>
      </div>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const compact = await KpziNavigationObject.find(canvasElement, 'Compact', { user: userEvent });
    const medium = KpziNavigationObject.get(canvasElement, 'Medium', { user: userEvent });
    await step('Below 600px of inline size it is a bar; from 600px a rail', async () => {
      await expect(compact.renderedLayout).toBe('bar');
      await expect(medium.renderedLayout).toBe('rail');
    });
  },
};
export const AutoLayoutLight = inTheme('light', auto);
export const AutoLayoutDark = inTheme('dark', auto);

const rail: Story = {
  render: () => (
    <div style={{ inlineSize: '700px', blockSize: '320px' }}>
      <kpzi-navigation label="Main" layout="rail" value="home" style={{ blockSize: '100%' }}>
        <Destinations />
      </kpzi-navigation>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const nav = await KpziNavigationObject.find(canvasElement, 'Main', { user: userEvent });
    await step('The rail sits at the inline-start edge', async () => {
      await expect(nav.renderedLayout).toBe('rail');
      await expect(nav.destinationsInlineStartOffset).toBeLessThan(16);
    });
  },
};
export const RailLight = inTheme('light', rail);
export const RailDark = inTheme('dark', rail);
export const RailRtlLight = inTheme('light', inDirection('rtl', rail));
export const RailRtlDark = inTheme('dark', inDirection('rtl', rail));
