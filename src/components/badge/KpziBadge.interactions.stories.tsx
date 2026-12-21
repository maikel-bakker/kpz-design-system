import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziBadgeObject } from './kpzi-badge.object';

/**
 * Interaction tests for `<kpzi-badge>`. Each behaviour is exported once per theme (`inTheme`). All
 * interaction goes through `KpziBadgeObject`. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Badge/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

// ---- Renders ----

const renders: Story = {
  render: () => <kpzi-badge value={3} />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziBadgeObject.find(canvasElement, '3', {
      user: userEvent,
    });
    await step('Renders the HTML/CSS layer class with the count variant', async () => {
      await expect(component.inner.classList.contains('kpzi-badge')).toBe(true);
      await expect(component.variant).toBe('count');
    });
    await step('The HTML/CSS layer applies: the text colour comes from its token', async () => {
      await expect(component.textColor).toBe(tokenColor(component.host, '--kpzi-badge-text'));
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const dotAndMax: Story = {
  render: () => (
    <>
      <kpzi-badge />
      <kpzi-badge value={1000} max={999} />
    </>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const badges = KpziBadgeObject.all(canvasElement, { user: userEvent });
    await expect(badges[0].isDecorative).toBe(true);
    await expect(badges[0].displayText).toBe('');
    await expect(badges[1].displayText).toBe('999+');
  },
};
export const DotAndMaxLight = inTheme('light', dotAndMax);
export const DotAndMaxDark = inTheme('dark', dotAndMax);

const labelled: Story = {
  render: () => <kpzi-badge value={3} label="3 new notifications" />,
  play: async ({ canvasElement, userEvent }) => {
    const badge = KpziBadgeObject.get(canvasElement, '3', { user: userEvent });
    await expect(badge.isDecorative).toBe(false);
    await expect(badge.accessibleName).toBe('3 new notifications');
  },
};
export const LabelledLight = inTheme('light', labelled);
export const LabelledDark = inTheme('dark', labelled);
