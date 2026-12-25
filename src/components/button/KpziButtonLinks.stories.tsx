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

const states: Story = {
  render: (args) => (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        args.onNavigate();
      }}
    >
      <kpzi-button href="#report" type="submit" loading>
        Report
      </kpzi-button>
      <kpzi-button>
        Delete <b>3</b> orders
      </kpzi-button>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const opts = { user: userEvent };
    const report = KpziButtonObject.get(canvasElement, 'Report', opts);
    await step('A loading link has no destination and keeps focus', async () => {
      await expect(report.href).toBeNull();
      await expect(report.isFocusable).toBe(true);
      await report.focus();
      await expect(report.isFocused).toBe(true);
    });
    await step('It gets its destination back when loading ends', async () => {
      report.host.loading = false;
      await expect(report.href).toBe('#report');
      await expect(report.isFocused).toBe(true);
    });
    await step('A link never submits the form, whatever its type', async () => {
      report.host.addEventListener('click', (event) => event.preventDefault(), { once: true });
      await report.pressEnter();
      await expect(report.isFocused).toBe(true);
      await expect(args.onNavigate).not.toHaveBeenCalled();
    });
    await step('Mixed content in a label stays one line of text', async () => {
      const label = KpziButtonObject.get(canvasElement, 'Delete 3 orders', opts);
      await expect(label.labelDisplay).not.toContain('flex');
    });
  },
};

export const StatesLight = inTheme('light', states);
export const StatesDark = inTheme('dark', states);
export const NavigationLight = inTheme('light', navigation);
export const NavigationDark = inTheme('dark', navigation);
export const NavigationRtlLight = inTheme('light', inDirection('rtl', navigation));
export const NavigationRtlDark = inTheme('dark', inDirection('rtl', navigation));
