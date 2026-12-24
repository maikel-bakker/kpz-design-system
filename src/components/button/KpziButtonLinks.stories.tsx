import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import '../../icons/arrow-forward';
import '../../icons/home';
import '../../icons/add';
import { inDirection, inTheme } from '../../testing';
import '../icon/index';
import '../icon-button/index';
import type {} from '../icon/jsx';
import type {} from '../icon-button/jsx';
import { KpziIconButtonObject } from '../icon-button/kpzi-icon-button.object';
import './index';
import type {} from './jsx';
import { KpziButtonObject } from './kpzi-button.object';

const meta: Meta<{ onNavigate: () => void }> = {
  title: 'Components/Button/Navigation',
  args: { onNavigate: fn() },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Navigation: Story = {
  render: () => (
    <div className="sb-column">
      <div className="sb-row">
        <kpzi-button variant="primary" href="#orders">
          <kpzi-icon slot="leading" name="add" />
          Orders
          <kpzi-icon slot="trailing" name="arrow-forward" />
        </kpzi-button>
        <kpzi-icon-button href="#home" label="Home">
          <kpzi-icon name="home" />
        </kpzi-icon-button>
      </div>
      <div className="sb-row">
        <kpzi-button href="#drafts" disabled>
          Drafts
        </kpzi-button>
        <a className="kpzi-button" href="#tracking">
          Tracking
        </a>
        <a className="kpzi-link" href="#history">
          Order history
        </a>
      </div>
    </div>
  ),
};

const navigation: Story = {
  render: (args, context) => (
    <div
      onClick={(event) => {
        event.preventDefault();
        args.onNavigate();
      }}
    >
      {Navigation.render?.(args, context)}
    </div>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const opts = { user: userEvent };
    const orders = KpziButtonObject.get(canvasElement, 'Orders', opts);
    const home = KpziIconButtonObject.get(canvasElement, 'Home', opts);
    const drafts = KpziButtonObject.get(canvasElement, 'Drafts', opts);

    await step('Exposes the destinations on native anchors', async () => {
      await expect(orders.button.localName).toBe('a');
      await expect(orders.href).toBe('#orders');
      await expect(home.button.localName).toBe('a');
      await expect(home.href).toBe('#home');
      await expect(drafts.href).toBeNull();
      await expect(drafts.isDisabled).toBe(true);
    });
    await step('Enter activates a link and Space keeps focus without activating', async () => {
      await orders.pressEnter();
      await expect(orders.isFocused).toBe(true);
      await expect(args.onNavigate).toHaveBeenCalledOnce();
      await orders.pressSpace();
      await expect(orders.isFocused).toBe(true);
      await expect(args.onNavigate).toHaveBeenCalledOnce();
      await home.pressEnter();
      await expect(home.isFocused).toBe(true);
      await expect(args.onNavigate).toHaveBeenCalledTimes(2);
    });
  },
};

export const NavigationLight = inTheme('light', navigation);
export const NavigationDark = inTheme('dark', navigation);
export const NavigationRtlLight = inTheme('light', inDirection('rtl', navigation));
export const NavigationRtlDark = inTheme('dark', inDirection('rtl', navigation));
