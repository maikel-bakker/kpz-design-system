import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import '../navigation';
import '../../icons/home';
import '../../icons/home-filled';
import '../../icons/person';
import '../../icons/person-filled';
import '../../icons/settings';
import '../../icons/settings-filled';
import './index';
import type {} from './jsx';
import type { KpziNavigationDrawer } from './kpzi-navigation-drawer';
import { KpziNavigationDrawerObject } from './kpzi-navigation-drawer.object';

const meta: Meta = {
  title: 'Components/Navigation drawer/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

/** A drawer with three destinations and a section; it shows the last `change` it saw. */
const Drawer = ({ label = 'Mail', rtl = false }: { label?: string; rtl?: boolean }) => {
  const ref = useRef<KpziNavigationDrawer>(null);
  const [changes, setChanges] = useState<string[]>([]);
  useEffect(() => {
    const drawer = ref.current;
    if (!drawer) return;
    const onChange = (event: Event) =>
      setChanges((list) => [...list, (event as CustomEvent<{ value: string }>).detail.value]);
    drawer.addEventListener('change', onChange);
    return () => drawer.removeEventListener('change', onChange);
  }, []);
  return (
    <div dir={rtl ? 'rtl' : undefined} style={{ display: 'flex', blockSize: '420px' }}>
      <kpzi-navigation-drawer ref={ref} label={label} value="inbox">
        <h2 slot="heading">{label}</h2>
        <kpzi-navigation-item drawer value="inbox" href="#inbox" label="Inbox" icon="home" />
        <kpzi-navigation-item
          drawer
          value="people"
          href="#people"
          label="People"
          icon="person"
          badge="3"
          badge-label="3 new"
        />
        <hr />
        <h3>Account</h3>
        <kpzi-navigation-item
          drawer
          value="settings"
          href="#settings"
          label="Settings"
          icon="settings"
        />
      </kpzi-navigation-drawer>
      <output data-testid="changes">{changes.join(',')}</output>
    </div>
  );
};

const changes = (canvas: HTMLElement) =>
  canvas.querySelector('[data-testid="changes"]')?.textContent ?? '';

const renders: Story = {
  render: () => <Drawer />,
  play: async ({ canvasElement, userEvent, step }) => {
    const drawer = await KpziNavigationDrawerObject.find(canvasElement, 'Mail', {
      user: userEvent,
    });
    await step('Is a visible, named navigation landmark by default', async () => {
      await expect(drawer.accessibleName).toBe('Mail');
      await expect(drawer.mode).toBe('standard');
      await expect(drawer.element).toBe('nav');
      await expect(drawer.navigationLandmark).toBe('Mail');
      await expect(drawer.isVisible).toBe(true);
    });
    await step('Slots a real heading at the top', async () => {
      await expect(drawer.headingLevel).toBe(2);
    });
    await step('Uses the drawer background and divider tokens', async () => {
      await expect(drawer.backgroundColor).toBe(drawer.expectedBackgroundColor);
      const expected = drawer.expectedDividerColor;
      await expect(drawer.dividerColor).toBe(expected);
    });
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const current: Story = {
  render: () => <Drawer />,
  play: async ({ canvasElement, userEvent, step }) => {
    const drawer = await KpziNavigationDrawerObject.find(canvasElement, 'Mail', {
      user: userEvent,
    });
    await step('Marks the destination matching `value` as the current page', async () => {
      await waitFor(() => expect(drawer.currentLabels).toEqual(['Inbox']));
      await expect(drawer.iconOf('Inbox')).toBe('home-filled');
      await expect(drawer.iconOf('People')).toBe('person');
    });
    await step('A click moves the current page and fires change once', async () => {
      await drawer.click('Settings');
      await waitFor(() => expect(drawer.currentLabels).toEqual(['Settings']));
      await expect(drawer.value).toBe('settings');
      await expect(changes(canvasElement)).toBe('settings');
    });
    await step('Clicking the current destination fires nothing', async () => {
      await drawer.click('Settings');
      await expect(changes(canvasElement)).toBe('settings');
    });
    await step('A modified click opens elsewhere and leaves the current page', async () => {
      await drawer.click('People', { modifier: 'Shift' });
      await expect(drawer.currentLabels).toEqual(['Settings']);
      await expect(changes(canvasElement)).toBe('settings');
    });
  },
};
export const CurrentDestinationLight = inTheme('light', current);
export const CurrentDestinationDark = inTheme('dark', current);

const keyboard: Story = {
  render: () => <Drawer />,
  play: async ({ canvasElement, userEvent, step }) => {
    const drawer = await KpziNavigationDrawerObject.find(canvasElement, 'Mail', {
      user: userEvent,
    });
    await step('Each destination is a focusable link', async () => {
      for (const label of ['Inbox', 'People', 'Settings']) {
        await drawer.focus(label);
        await expect(drawer.isLinkFocused(label)).toBe(true);
      }
    });
    await step('Enter on a destination makes it the current page', async () => {
      await drawer.focus('People');
      await drawer.pressEnter();
      await waitFor(() => expect(drawer.currentLabels).toEqual(['People']));
      await expect(changes(canvasElement)).toBe('people');
    });
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

const placement = (expectedRtl: boolean): Story => ({
  render: () => <Drawer label={expectedRtl ? 'البريد' : 'Mail'} rtl={expectedRtl} />,
  play: async ({ canvasElement, userEvent }) => {
    const drawer = await KpziNavigationDrawerObject.find(
      canvasElement,
      expectedRtl ? 'البريد' : 'Mail',
      { user: userEvent },
    );
    const root = canvasElement.getBoundingClientRect();
    const bounds = drawer.bounds;
    // The drawer sits at the inline start: the left edge, or the right edge right-to-left.
    if (expectedRtl) await expect(Math.abs(bounds.right - root.right)).toBeLessThan(1);
    else await expect(Math.abs(bounds.left - root.left)).toBeLessThan(1);
    await expect(drawer.destinationsInlineStartOffset).toBeGreaterThan(0);
  },
});
export const PlacementLight = inTheme('light', placement(false));
export const PlacementDark = inTheme('dark', placement(false));
export const PlacementRtlLight = inTheme('light', inDirection('rtl', placement(true)));
export const PlacementRtlDark = inTheme('dark', inDirection('rtl', placement(true)));

const ModalDrawer = () => {
  const ref = useRef<KpziNavigationDrawer>(null);
  const [toggles, setToggles] = useState<string[]>([]);
  useEffect(() => {
    const drawer = ref.current;
    if (!drawer) return;
    const onToggle = () => setToggles((list) => [...list, drawer.open ? 'open' : 'closed']);
    drawer.addEventListener('toggle', onToggle);
    return () => drawer.removeEventListener('toggle', onToggle);
  }, []);
  return (
    <div style={{ minBlockSize: 440, padding: 'var(--kpzi-space-6)' }}>
      <button type="button" className="kpzi-button" onClick={() => ref.current?.show()}>
        Open menu
      </button>
      <kpzi-navigation-drawer ref={ref} mode="modal" label="Main navigation" value="inbox">
        <h2 slot="heading">Workspace</h2>
        <kpzi-navigation-item drawer value="inbox" href="#inbox" label="Inbox" icon="home" />
        <kpzi-navigation-item
          drawer
          value="settings"
          href="#settings"
          label="Settings"
          icon="settings"
        />
      </kpzi-navigation-drawer>
      <output data-testid="toggles">{toggles.join(',')}</output>
    </div>
  );
};

const toggles = (canvas: HTMLElement) =>
  canvas.querySelector('[data-testid="toggles"]')?.textContent ?? '';

/**
 * For waits on a transition or a ResizeObserver, which need rendered frames: WebKit can take longer
 * than waitFor's 1 s default when several test pages render at once.
 */
const RENDERED = { timeout: 5000 };

const modal: Story = {
  render: () => <ModalDrawer />,
  play: async ({ canvasElement, userEvent, step }) => {
    const drawer = KpziNavigationDrawerObject.get(canvasElement, 'Main navigation', {
      user: userEvent,
    });
    const opener = canvasElement.querySelector<HTMLButtonElement>('button')!;
    const rtl = getComputedStyle(canvasElement).direction === 'rtl';
    await step('Starts closed, taking no space', async () => {
      await expect(drawer.isVisible).toBe(false);
    });
    await step('Opens from the menu trigger, with focus on the first destination', async () => {
      await userEvent.click(opener);
      await waitFor(() => expect(drawer.isOpen).toBe(true));
      await expect(drawer.isModal).toBe(true);
      await expect(drawer.element).toBe('dialog');
      await expect(drawer.focusedElement?.textContent).toBe('Inbox');
    });
    await step('Keeps the destinations in a named navigation landmark', async () => {
      await expect(drawer.accessibleName).toBe('Main navigation');
      await expect(drawer.navigationLandmark).toBe('Main navigation');
    });
    await step('Slides in to the inline-start edge', async () => {
      const width = document.documentElement.clientWidth;
      await waitFor(
        () =>
          rtl
            ? expect(Math.round(drawer.bounds.right)).toBe(width)
            : expect(Math.round(drawer.bounds.left)).toBe(0),
        RENDERED,
      );
    });
    await step('Escape closes and returns focus to the menu trigger', async () => {
      await drawer.pressEscape();
      await waitFor(() => expect(drawer.isOpen).toBe(false));
      await expect(drawer.focusedElement).toBe(opener);
      await expect(toggles(canvasElement)).toBe('open,closed');
    });
  },
};
export const ModalLight = inTheme('light', modal);
export const ModalDark = inTheme('dark', modal);
export const ModalRtlLight = inTheme('light', inDirection('rtl', modal));
export const ModalRtlDark = inTheme('dark', inDirection('rtl', modal));

const destinationCloses: Story = {
  render: () => <ModalDrawer />,
  play: async ({ canvasElement, userEvent }) => {
    const drawer = KpziNavigationDrawerObject.get(canvasElement, 'Main navigation', {
      user: userEvent,
    });
    await userEvent.click(canvasElement.querySelector('button')!);
    await drawer.click('Settings');
    await waitFor(() => expect(drawer.isOpen).toBe(false));
    await expect(drawer.value).toBe('settings');
  },
};
export const DestinationClosesLight = inTheme('light', destinationCloses);
export const DestinationClosesDark = inTheme('dark', destinationCloses);

const auto: Story = {
  render: () => (
    <div style={{ display: 'flex', inlineSize: 520, blockSize: 440 }}>
      <kpzi-navigation-drawer mode="auto" label="Responsive navigation" value="inbox">
        <h2 slot="heading">Workspace</h2>
        <kpzi-navigation-item drawer value="inbox" href="#inbox" label="Inbox" icon="home" />
      </kpzi-navigation-drawer>
      <main>Page content</main>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const drawer = KpziNavigationDrawerObject.get(canvasElement, 'Responsive navigation', {
      user: userEvent,
    });
    const layout = canvasElement.firstElementChild as HTMLElement;
    await step('Below 600px the drawer is modal and closed', async () => {
      await waitFor(() => expect(drawer.element).toBe('dialog'), RENDERED);
      await expect(drawer.isVisible).toBe(false);
    });
    await step('At 600px and wider it is a standard drawer beside the content', async () => {
      layout.style.inlineSize = '720px';
      await waitFor(() => expect(drawer.element).toBe('nav'), RENDERED);
      await expect(drawer.isModal).toBe(false);
      await expect(drawer.isVisible).toBe(true);
      await expect(drawer.navigationLandmark).toBe('Responsive navigation');
    });
    await step('Narrowing again makes it modal and closed, never open over the page', async () => {
      layout.style.inlineSize = '520px';
      await waitFor(() => expect(drawer.element).toBe('dialog'), RENDERED);
      await expect(drawer.isOpen).toBe(false);
      await expect(drawer.isVisible).toBe(false);
    });
  },
};
export const AutoModeLight = inTheme('light', auto);
export const AutoModeDark = inTheme('dark', auto);
