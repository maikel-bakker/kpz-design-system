import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import '../../components/button';
import './index';
import type {} from './jsx';
import { KpziCardObject } from './kpzi-card.object';

interface InteractionArgs {
  onClick: () => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Card/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj<InteractionArgs>;

const renderCard = (
  args: { variant?: 'outlined' | 'elevated' | 'filled'; href?: string; disabled?: boolean } = {},
) => (
  <kpzi-card
    variant={args.variant ?? 'outlined'}
    href={args.href ?? ''}
    disabled={args.disabled ?? false}
  >
    <span slot="headline">Weekly report</span>
    <span slot="subhead">Updated today</span>
    <span>Revenue is up.</span>
    <span slot="actions">
      <kpzi-button variant="secondary">Share</kpzi-button>
    </span>
  </kpzi-card>
);

const renders: Story = {
  render: () => renderCard(),
  play: async ({ canvasElement, userEvent, step }) => {
    const card = KpziCardObject.get(canvasElement, 'Weekly report', { user: userEvent });
    await step('The default card uses the outlined variant', async () => {
      await expect(card.variant).toBe('outlined');
      await expect(card.inner.classList.contains('kpzi-card')).toBe(true);
      await expect(card.textColor).toBe(tokenColor(card.host, '--kpzi-card-text'));
    });
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const interactive: Story = {
  render: (args) => (
    <kpzi-card
      variant="outlined"
      href="#report"
      onClick={(event) => {
        event.preventDefault();
        args.onClick();
      }}
    >
      <span slot="headline">Weekly report</span>
      <span slot="subhead">Updated today</span>
      <span>Revenue is up.</span>
    </kpzi-card>
  ),
  args: { onClick: fn() },
  play: async ({ args, canvasElement, userEvent, step }) => {
    const card = KpziCardObject.get(canvasElement, 'Weekly report', { user: userEvent });
    await step('The headline is the short accessible primary link name', async () => {
      await expect(card.accessibleName).toBe('Weekly report');
      await expect(card.hasHref).toBe(true);
    });
    await step('Keyboard focus shows a ring around the whole card', async () => {
      await card.focusLink();
      await expect(card.containsFocus).toBe(true);
      await expect(card.focusRing).toBe('solid');
    });
    await step('The stretched link covers the subhead and body, without JavaScript', async () => {
      await expect(card.targetAt('subhead')).toBe('link');
      await expect(card.targetAt('body')).toBe('link');
    });
    await step('Clicking the card surface activates the primary link', async () => {
      await card.click();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });
  },
};
export const InteractiveLight = inTheme('light', interactive);
export const InteractiveDark = inTheme('dark', interactive);

const secondaryAction: Story = {
  render: () => renderCard({ href: '#report' }),
  play: async ({ canvasElement, userEvent, step }) => {
    const card = KpziCardObject.get(canvasElement, 'Weekly report', { user: userEvent });
    await step('Secondary actions remain separate targets above the stretched link', async () => {
      await expect(card.targetAt('actions')).toBe('region');
      await expect(card.targetAt('body')).toBe('link');
    });
  },
};
export const SecondaryActionLight = inTheme('light', secondaryAction);
export const SecondaryActionDark = inTheme('dark', secondaryAction);

const elevated: Story = {
  render: () => renderCard({ variant: 'elevated' }),
  play: async ({ canvasElement, userEvent }) => {
    const card = KpziCardObject.get(canvasElement, 'Weekly report', { user: userEvent });
    await waitFor(() => expect(card.elevation).not.toBe('none'));
  },
};
export const ElevatedLight = inTheme('light', elevated);
export const ElevatedDark = inTheme('dark', elevated);

const disabled: Story = {
  render: () => renderCard({ href: '#report', disabled: true }),
  play: async ({ canvasElement, userEvent, step }) => {
    const card = KpziCardObject.get(canvasElement, 'Weekly report', { user: userEvent });
    await step('The link has no href, so it is not a link and not a target', async () => {
      await expect(card.isDisabled).toBe(true);
      await expect(card.hasHref).toBe(false);
    });
    await step(
      'Without an href the link does not cover the card, so its text stays selectable',
      async () => {
        await expect(card.targetAt('body')).toBe('region');
      },
    );
  },
};
export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

const rtl: Story = {
  ...interactive,
  render: (args) => (
    <div dir="rtl">
      <kpzi-card
        variant="outlined"
        href="#report"
        onClick={(event) => {
          event.preventDefault();
          args.onClick();
        }}
      >
        <span slot="headline">Weekly report</span>
        <span slot="subhead">Updated today</span>
        <span>Revenue is up.</span>
      </kpzi-card>
    </div>
  ),
};
export const InteractiveRtlLight = inTheme('light', inDirection('rtl', rtl));
export const InteractiveRtlDark = inTheme('dark', inDirection('rtl', rtl));
