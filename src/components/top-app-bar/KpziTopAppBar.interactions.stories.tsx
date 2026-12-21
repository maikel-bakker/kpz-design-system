import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziTopAppBarObject } from './kpzi-top-app-bar.object';

/**
 * Interaction tests for `<kpzi-top-app-bar>`. Each behaviour is exported once per theme (`inTheme`). All
 * interaction goes through `KpziTopAppBarObject`. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Top app bar/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

// ---- Renders ----

const renders: Story = {
  render: () => <kpzi-top-app-bar>Inbox</kpzi-top-app-bar>,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTopAppBarObject.find(canvasElement, 'Inbox', {
      user: userEvent,
    });
    await step('Renders the HTML/CSS layer class with the default variant', async () => {
      await expect(component.inner.classList.contains('kpzi-top-app-bar')).toBe(true);
      await expect(component.variant).toBe('small');
    });
    await step('The HTML/CSS layer applies: the text colour comes from its token', async () => {
      await expect(component.textColor).toBe(tokenColor(component.host, '--kpzi-color-text'));
    });
    await step('Uses a real heading and the 64px app-bar geometry', async () => {
      await expect(component.headingLevel).toBe(1);
      await expect(component.height).toBe(64);
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const states: Story = {
  render: () => (
    <kpzi-top-app-bar variant="center-aligned" scrolled heading-level={2}>
      Activity
    </kpzi-top-app-bar>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = KpziTopAppBarObject.get(canvasElement, 'Activity', { user: userEvent });
    await expect(component.variant).toBe('center-aligned');
    await expect(component.scrolled).toBe(true);
    await expect(component.headingLevel).toBe(2);
    await expect(component.inner.classList.contains('kpzi-top-app-bar--scrolled')).toBe(true);
  },
};

export const StatesLight = inTheme('light', states);
export const StatesDark = inTheme('dark', states);

const rtl: Story = {
  render: () => <kpzi-top-app-bar variant="center-aligned">الرسائل</kpzi-top-app-bar>,
  play: async ({ canvasElement, userEvent }) => {
    const component = KpziTopAppBarObject.get(canvasElement, 'الرسائل', { user: userEvent });
    await expect(getComputedStyle(component.inner).direction).toBe('rtl');
  },
};

export const RtlLight = inTheme('light', inDirection('rtl', rtl));
export const RtlDark = inTheme('dark', inDirection('rtl', rtl));
