import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziNavigationObject } from './kpzi-navigation.object';

const meta: Meta = {
  title: 'Components/Navigation/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

const fixture = () => (
  <kpzi-navigation
    label="Main navigation"
    layout="auto"
    value="home"
    onClick={(event) => event.preventDefault()}
  >
    <kpzi-navigation-item
      value="home"
      href="#home"
      label="Home"
      icon="home"
      icon-active="home-filled"
    />
    <kpzi-navigation-item
      value="people"
      href="#people"
      label="People"
      icon="person"
      icon-active="person-filled"
      badge="3"
      badge-label="3 new"
    />
    <kpzi-navigation-item
      value="settings"
      href="#settings"
      label="Settings"
      icon="settings"
      icon-active="settings-filled"
    />
  </kpzi-navigation>
);

const renders: Story = {
  render: fixture,
  play: async ({ canvasElement, userEvent }) => {
    const navigation = await KpziNavigationObject.find(canvasElement, 'Home People Settings', {
      user: userEvent,
    });
    await expect(navigation.layout).toBe('auto');
    await expect(navigation.activeItem?.label).toBe('Home');
    await expect(navigation.textColor).toBe(tokenColor(navigation.host, '--kpzi-color-text'));
    await expect(
      navigation.activeItem?.shadowRoot?.querySelector('[aria-current="page"]'),
    ).toBeTruthy();
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const selection: Story = {
  render: fixture,
  play: async ({ canvasElement, userEvent, step }) => {
    const navigation = await KpziNavigationObject.find(canvasElement, 'Home People Settings', {
      user: userEvent,
    });
    await step('Clicking a destination updates the page-current state', async () => {
      await navigation.click('People');
      await expect(navigation.activeItem?.label).toBe('People');
      await expect(
        navigation.activeItem?.shadowRoot?.querySelector('a')?.getAttribute('aria-current'),
      ).toBe('page');
    });
    await step('The badge contributes to the accessible name', async () => {
      await expect(navigation.activeItem?.shadowRoot?.querySelector('a')?.textContent).toContain(
        'People',
      );
      await expect(
        navigation.activeItem?.shadowRoot?.querySelector('.kpzi-navigation__badge-label')
          ?.textContent,
      ).toBe('3 new');
    });
  },
};
export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

const keyboard: Story = {
  render: fixture,
  play: async ({ canvasElement, userEvent }) => {
    const navigation = await KpziNavigationObject.find(canvasElement, 'Home People Settings', {
      user: userEvent,
    });
    navigation.focusItem('People');
    await expect(navigation.activeItem?.label).toBe('Home');
    await expect(navigation.items[1].shadowRoot?.activeElement).toBe(
      navigation.items[1].shadowRoot?.querySelector('a'),
    );
    await userEvent.keyboard('{Enter}');
    await expect(navigation.activeItem?.label).toBe('People');
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);
export const KeyboardRtlLight = inTheme('light', inDirection('rtl', keyboard));
export const KeyboardRtlDark = inTheme('dark', inDirection('rtl', keyboard));
