import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import '../navigation';
import '../../icons/home';
import '../../icons/home-filled';
import '../../icons/person';
import '../../icons/person-filled';
import './index';
import type {} from './jsx';
import { KpziNavigationDrawerObject } from './kpzi-navigation-drawer.object';

const meta: Meta = {
  title: 'Components/Navigation drawer/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

const destinations = (
  <>
    <kpzi-navigation-item drawer value="home" href="#home" label="Home" icon="home" />
    <kpzi-navigation-item
      drawer
      value="people"
      href="#people"
      label="People"
      icon="person"
      badge="3"
      badge-label="3 new"
    />
  </>
);

const renders: Story = {
  render: () => (
    <div style={{ blockSize: '360px' }}>
      <kpzi-navigation-drawer label="Mail" mode="standard">
        <span slot="heading">Mail</span>
        {destinations}
      </kpzi-navigation-drawer>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziNavigationDrawerObject.find(canvasElement, 'Mail', {
      user: userEvent,
    });
    await step('Exposes the navigation landmark name', async () => {
      await expect(component.accessibleName).toBe('Mail');
    });
    await step('Uses the drawer background token', async () => {
      await expect(component.backgroundColor).toBe(component.expectedBackgroundColor);
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const rtl: Story = {
  render: () => (
    <div dir="rtl" style={{ blockSize: '360px' }}>
      <kpzi-navigation-drawer label="البريد" mode="standard">
        <span slot="heading">البريد</span>
        <kpzi-navigation-item drawer value="home" href="#home" label="الرئيسية" icon="home" />
      </kpzi-navigation-drawer>
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziNavigationDrawerObject.find(canvasElement, 'البريد', {
      user: userEvent,
    });
    await expect(component.inner.getBoundingClientRect().width).toBeGreaterThan(0);
  },
};

export const RtlLight = inTheme('light', inDirection('rtl', rtl));
export const RtlDark = inTheme('dark', inDirection('rtl', rtl));
