import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor, type KpziDirection } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import './index';
import type {} from './jsx';
import { KpziTabsObject } from './kpzi-tabs.object';

const meta: Meta<{ onChange: (value: string) => void }> = {
  title: 'Components/Tabs/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onChange: fn() },
};
export default meta;
type Story = StoryObj<{ onChange: (value: string) => void }>;

const renderTabs = (props: Record<string, unknown> = {}) => (
  <kpzi-tabs label="Project sections" {...props}>
    <kpzi-tab value="overview">Overview</kpzi-tab>
    <kpzi-tab value="activity">Activity</kpzi-tab>
    <kpzi-tab value="files" disabled>
      Files
    </kpzi-tab>
    <kpzi-tab-panel value="overview">Overview panel</kpzi-tab-panel>
    <kpzi-tab-panel value="activity">Activity panel</kpzi-tab-panel>
    <kpzi-tab-panel value="files">Files panel</kpzi-tab-panel>
  </kpzi-tabs>
);

const selection: Story = {
  render: ({ onChange }) =>
    renderTabs({
      onChange: (event: Event) => onChange((event.currentTarget as HTMLInputElement).value),
    }),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const tabs = await KpziTabsObject.find(canvasElement, 'Project sections', { user: userEvent });
    await step('The first enabled tab is selected and the only tab stop', async () => {
      await expect(tabs.value).toBe('overview');
      await expect(tabs.selectedTab?.accessibleName).toBe('Overview');
      await expect(tabs.tabStops.map((tab) => tab.accessibleName)).toEqual(['Overview']);
    });
    await step('Clicking a tab selects it and shows its panel', async () => {
      await tabs.tab('Activity').click();
      await expect(tabs.value).toBe('activity');
      await expect(tabs.selectedTab?.accessibleName).toBe('Activity');
      await expect(tabs.panels.find((panel) => !panel.hidden)?.textContent).toContain(
        'Activity panel',
      );
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('The selected tab shows the indicator in its token colour', async () => {
      // Rendered output: the indicator is drawn, in the theme's colour.
      const indicator = tokenColor(tabs.host, '--kpzi-tabs-indicator');
      await waitFor(() => expect(tabs.tab('Activity').indicatorColor).toBe(indicator));
    });
    await step('Disabled tabs are not selectable', async () => {
      await expect(tabs.tab('Files').isDisabled).toBe(true);
      await tabs.tab('Files').click();
      await expect(tabs.value).toBe('activity');
    });
    await step('Disabling the selected tab selects the next enabled tab', async () => {
      tabs.tab('Activity').setDisabled(true);
      await waitFor(async () => {
        await expect(tabs.value).toBe('overview');
        await expect(tabs.selectedTab?.accessibleName).toBe('Overview');
        await expect(tabs.tabStops.map((tab) => tab.accessibleName)).toEqual(['Overview']);
      });
    });
  },
};
export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

function arrowKeys(direction: KpziDirection): Story {
  const forward = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  return {
    render: () => (
      <>
        <kpzi-button>Before tabs</kpzi-button>
        {renderTabs()}
      </>
    ),
    play: async ({ canvasElement, userEvent, step }) => {
      const tabs = await KpziTabsObject.find(canvasElement, 'Project sections', {
        user: userEvent,
      });
      await tabs.tab('Overview').click();
      await step('Tab reaches the selected tab from the preceding control', async () => {
        await userEvent.click(canvasElement.querySelector('kpzi-button')!);
        await userEvent.tab();
        await expect(tabs.tab('Overview').isFocused).toBe(true);
      });
      await step('Arrow keys move focus, skip disabled tabs and select automatically', async () => {
        await tabs.tab('Overview').press(forward);
        await expect(tabs.tab('Activity').isFocused).toBe(true);
        await expect(tabs.tab('Activity').isFocusVisible).toBe(true);
        await expect(tabs.selectedTab?.accessibleName).toBe('Activity');
        await tabs.tab('Activity').press(forward);
        await expect(tabs.tab('Overview').isFocused).toBe(true);
        await expect(tabs.selectedTab?.accessibleName).toBe('Overview');
      });
      await step('Home and End remain available', async () => {
        await tabs.tab('Overview').press('End');
        await expect(tabs.tab('Activity').isFocused).toBe(true);
        await expect(tabs.selectedTab?.accessibleName).toBe('Activity');
        await tabs.tab('Activity').press('Home');
        await expect(tabs.tab('Overview').isFocused).toBe(true);
        await expect(tabs.selectedTab?.accessibleName).toBe('Overview');
      });
    },
  };
}
export const ArrowKeysLight = inTheme('light', inDirection('ltr', arrowKeys('ltr')));
export const ArrowKeysDark = inTheme('dark', inDirection('ltr', arrowKeys('ltr')));
export const ArrowKeysRtlLight = inTheme('light', inDirection('rtl', arrowKeys('rtl')));
export const ArrowKeysRtlDark = inTheme('dark', inDirection('rtl', arrowKeys('rtl')));

const manual: Story = {
  render: () => renderTabs({ activation: 'manual' }),
  play: async ({ canvasElement, userEvent, step }) => {
    const tabs = await KpziTabsObject.find(canvasElement, 'Project sections', { user: userEvent });
    await tabs.tab('Overview').click();
    await tabs.tab('Overview').press('ArrowRight');
    await step('Manual activation moves focus without changing the panel', async () => {
      await expect(tabs.value).toBe('overview');
      await expect(tabs.tab('Activity').isFocused).toBe(true);
      await expect(tabs.tab('Activity').isFocusVisible).toBe(true);
      await expect(tabs.tabStops.map((tab) => tab.accessibleName)).toEqual(['Overview']);
    });
    await tabs.tab('Activity').press('Enter');
    await expect(tabs.value).toBe('activity');
  },
};
export const ManualActivationLight = inTheme('light', manual);
export const ManualActivationDark = inTheme('dark', manual);
