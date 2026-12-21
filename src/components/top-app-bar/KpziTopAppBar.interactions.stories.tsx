import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziTopAppBarObject } from './kpzi-top-app-bar.object';

/**
 * Interaction tests for `<kpzi-top-app-bar>`. Each behaviour is exported once per theme (`inTheme`), and
 * the layout behaviours also right-to-left (`inDirection`). All interaction goes through
 * `KpziTopAppBarObject`. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Top app bar/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

/** Plain light-DOM buttons, so user-event's Tab order and the rendered boxes are the real ones. */
const IconButton = ({ slot, label }: { slot?: string; label: string }) => (
  <button
    type="button"
    slot={slot}
    aria-label={label}
    style={{ inlineSize: 48, blockSize: 48, flex: 'none' }}
  >
    {label.slice(0, 1)}
  </button>
);

const Actions = ({ count }: { count: number }) => (
  <>
    {['Search', 'Share', 'More options'].slice(0, count).map((label) => (
      <IconButton key={label} slot="actions" label={label} />
    ))}
  </>
);

const overlaps = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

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
    await expect(component.backgroundColor).toBe(
      tokenColor(component.host, '--kpzi-color-surface-raised'),
    );
    await expect(component.boxShadow).not.toBe('none');
  },
};

export const StatesLight = inTheme('light', states);
export const StatesDark = inTheme('dark', states);

const mediumLargeStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--kpzi-space-4)', inlineSize: 520 }}>
      <kpzi-top-app-bar variant="medium">
        Medium title
        <IconButton slot="actions" label="Medium action" />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large">
        Large title with two lines of content
        <IconButton slot="actions" label="Large action" />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large" collapsed scrolled>
        Collapsed large title
      </kpzi-top-app-bar>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const medium = KpziTopAppBarObject.get(canvasElement, 'Medium title', { user: userEvent });
    const large = KpziTopAppBarObject.get(canvasElement, 'Large title with two lines of content', {
      user: userEvent,
    });
    await step('Expanded variants use their specified heights', async () => {
      await expect(medium.height).toBe(112);
      await expect(large.height).toBe(152);
      await expect(medium.collapsed).toBe(false);
      await expect(large.collapsed).toBe(false);
    });
    await step('Collapsed large variant returns to the 64px bar row', async () => {
      const collapsed = KpziTopAppBarObject.get(canvasElement, 'Collapsed large title', {
        user: userEvent,
      });
      await expect(collapsed.collapsed).toBe(true);
      await expect(collapsed.height).toBe(64);
      await expect(collapsed.scrolled).toBe(true);
      await expect(collapsed.backgroundColor).toBe(
        tokenColor(collapsed.host, '--kpzi-color-surface-raised'),
      );
    });
    await step('Collapsed remains app-settable without a scroll target', async () => {
      large.host.collapsed = true;
      await expect(large.collapsed).toBe(true);
      await expect(large.inner.classList.contains('kpzi-top-app-bar--collapsed')).toBe(true);
      large.host.collapsed = false;
      await expect(large.collapsed).toBe(false);
    });
    await step('Expanded actions stay at the inline end', async () => {
      const mediumAction = medium.actionRects.at(-1);
      const largeAction = large.actionRects.at(-1);
      if (!mediumAction || !largeAction)
        throw new Error('Expected actions on medium and large bars.');
      const mediumBox = medium.inner.getBoundingClientRect();
      const largeBox = large.inner.getBoundingClientRect();
      const direction = getComputedStyle(medium.inner).direction;
      if (direction === 'rtl') {
        await expect(mediumAction.right).toBeLessThanOrEqual(mediumBox.right);
        await expect(mediumAction.left).toBeGreaterThanOrEqual(mediumBox.left);
        await expect(largeAction.right).toBeLessThanOrEqual(largeBox.right);
        await expect(largeAction.left).toBeGreaterThanOrEqual(largeBox.left);
        await expect(Math.abs(mediumAction.left - mediumBox.left)).toBeLessThanOrEqual(16);
        await expect(Math.abs(largeAction.left - largeBox.left)).toBeLessThanOrEqual(16);
      } else {
        await expect(Math.abs(mediumBox.right - mediumAction.right)).toBeLessThanOrEqual(16);
        await expect(Math.abs(largeBox.right - largeAction.right)).toBeLessThanOrEqual(16);
      }
    });
  },
};

export const MediumLargeStatesLight = inTheme('light', mediumLargeStates);
export const MediumLargeStatesDark = inTheme('dark', mediumLargeStates);
export const MediumLargeStatesRtlLight = inTheme('light', inDirection('rtl', mediumLargeStates));
export const MediumLargeStatesRtlDark = inTheme('dark', inDirection('rtl', mediumLargeStates));

// ---- Scrolling the scroll target ----

const observesScroll: Story = {
  render: () => (
    <div style={{ display: 'grid', blockSize: 320, gridTemplateRows: 'auto 1fr' }}>
      <kpzi-top-app-bar scroll-target="tab-scroll-content">Messages</kpzi-top-app-bar>
      <div id="tab-scroll-content" tabIndex={0} aria-label="Messages" style={{ overflow: 'auto' }}>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} style={{ margin: 0, padding: 'var(--kpzi-space-3) var(--kpzi-space-4)' }}>
            Message {i + 1}
          </p>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = KpziTopAppBarObject.get(canvasElement, 'Messages', { user: userEvent });
    await step('Flat at the top', async () => {
      await expect(component.scrolled).toBe(false);
      await expect(component.boxShadow).toBe('none');
    });
    await step('Scrolling the content raises the bar', async () => {
      await component.scrollContentTo(200);
      // IntersectionObserver reports on the next rendering update; Firefox can take longer than
      // waitFor's 1 s default when several test pages render at once.
      await waitFor(() => expect(component.scrolled).toBe(true), { timeout: 5000 });
      await expect(component.inner.classList.contains('kpzi-top-app-bar--scrolled')).toBe(true);
      // The fill and shadow transition with the motion tokens; wait for them to settle. Read the
      // token outside waitFor: tokenColor inserts a probe element, which would re-trigger waitFor's
      // DOM observer forever.
      const raised = tokenColor(component.host, '--kpzi-color-surface-raised');
      await waitFor(() => expect(component.backgroundColor).toBe(raised));
      await expect(component.boxShadow).not.toBe('none');
    });
    await step('Scrolling back to the top flattens it again', async () => {
      await component.scrollContentTo(0);
      await waitFor(() => expect(component.scrolled).toBe(false), { timeout: 5000 });
      await waitFor(() => expect(component.boxShadow).toBe('none'));
    });
  },
};

export const ObservesScrollLight = inTheme('light', observesScroll);
export const ObservesScrollDark = inTheme('dark', observesScroll);

const observesCollapse: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: 'var(--kpzi-space-4)',
        inlineSize: 760,
      }}
    >
      {(['medium', 'large'] as const).map((variant) => {
        const id = `collapse-scroll-${variant}`;
        return (
          <section
            key={variant}
            style={{ display: 'grid', blockSize: 320, gridTemplateRows: 'auto minmax(0, 1fr)' }}
          >
            <kpzi-top-app-bar variant={variant} scroll-target={id}>
              {variant === 'medium' ? 'Medium scroll' : 'Large scroll'}
            </kpzi-top-app-bar>
            <div
              id={id}
              tabIndex={0}
              aria-label={`${variant} content`}
              style={{ overflow: 'auto' }}
            >
              {Array.from({ length: 30 }, (_, i) => (
                <p key={i} style={{ margin: 0, padding: 'var(--kpzi-space-3)' }}>
                  {variant} content {i + 1}
                </p>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const medium = KpziTopAppBarObject.get(canvasElement, 'Medium scroll', { user: userEvent });
    const large = KpziTopAppBarObject.get(canvasElement, 'Large scroll', { user: userEvent });

    await step('Bars start expanded', async () => {
      await expect(medium.collapsed).toBe(false);
      await expect(large.collapsed).toBe(false);
      await expect(medium.height).toBe(112);
      await expect(large.height).toBe(152);
    });
    await step('Medium collapses after its expanded title row scrolls away', async () => {
      await medium.scrollContentTo(60);
      await waitFor(() => expect(medium.collapsed).toBe(true), { timeout: 5000 });
      await expect(medium.height).toBe(64);
      await expect(large.collapsed).toBe(false);
    });
    await step('Large keeps its expanded row until its taller title row scrolls away', async () => {
      await large.scrollContentTo(60);
      await waitFor(() => expect(large.scrolled).toBe(true), { timeout: 5000 });
      await expect(large.collapsed).toBe(false);
      await large.scrollContentTo(100);
      await waitFor(() => expect(large.collapsed).toBe(true), { timeout: 5000 });
      await expect(large.height).toBe(64);
    });
    await step('Returning to the top restores the expanded medium bar', async () => {
      await medium.scrollContentTo(0);
      await waitFor(() => expect(medium.collapsed).toBe(false), { timeout: 5000 });
      await expect(medium.height).toBe(112);
    });
  },
};

export const ObservesCollapseLight = inTheme('light', observesCollapse);
export const ObservesCollapseDark = inTheme('dark', observesCollapse);

// ---- Title placement ----

const longTitle = 'Quarterly planning notes for the whole design systems team';

const titlePlacement: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--kpzi-space-4)', inlineSize: 400 }}>
      <kpzi-top-app-bar>
        <IconButton slot="navigation" label="Open navigation" />
        Inbox
        <Actions count={3} />
      </kpzi-top-app-bar>
      {[1, 3].map((count) => (
        <kpzi-top-app-bar key={count} variant="center-aligned">
          <IconButton slot="navigation" label="Back" />
          {`${longTitle} ${count}`}
          <Actions count={count} />
        </kpzi-top-app-bar>
      ))}
      <kpzi-top-app-bar variant="center-aligned">
        <IconButton slot="navigation" label="Back" />
        Notes
        <IconButton slot="actions" label="Search" />
      </kpzi-top-app-bar>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const rtl = getComputedStyle(canvasElement).direction === 'rtl';
    const user = { user: userEvent };
    await step('Small: the title starts right after the navigation control', async () => {
      const bar = KpziTopAppBarObject.get(canvasElement, 'Inbox', user);
      const [nav] = bar.navigationRects;
      const title = bar.titleRect;
      const gap = rtl ? nav.left - title.right : title.left - nav.right;
      await expect(gap).toBeGreaterThanOrEqual(0);
      await expect(gap).toBeLessThanOrEqual(16);
    });
    for (const count of [1, 3]) {
      await step(
        `Centre-aligned, long title, ${count} action(s): truncates, never overlaps`,
        async () => {
          const bar = KpziTopAppBarObject.get(canvasElement, `${longTitle} ${count}`, user);
          await expect(bar.titleTruncated).toBe(true);
          for (const rect of [...bar.navigationRects, ...bar.actionRects]) {
            await expect(overlaps(bar.titleRect, rect)).toBe(false);
          }
        },
      );
    }
    await step('Centre-aligned, short title: centred in the bar', async () => {
      const bar = KpziTopAppBarObject.get(canvasElement, 'Notes', user);
      const title = bar.titleRect;
      const box = bar.inner.getBoundingClientRect();
      const offset = (title.left + title.right) / 2 - (box.left + box.right) / 2;
      await expect(Math.abs(offset)).toBeLessThanOrEqual(1);
    });
  },
};

export const TitlePlacementLight = inTheme('light', titlePlacement);
export const TitlePlacementDark = inTheme('dark', titlePlacement);
export const TitlePlacementRtlLight = inTheme('light', inDirection('rtl', titlePlacement));
export const TitlePlacementRtlDark = inTheme('dark', inDirection('rtl', titlePlacement));

const longMediumLargeTitle =
  'Quarterly financial reporting overview for the northern region and every department across all offices and reporting periods';

const longTitleMediumLarge: Story = {
  render: () => (
    <div style={{ inlineSize: 360 }}>
      <kpzi-top-app-bar variant="medium">
        <IconButton slot="navigation" label="Back" />
        {longMediumLargeTitle}
        <IconButton slot="actions" label="More options" />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large">
        <IconButton slot="navigation" label="Back" />
        {longMediumLargeTitle}
        <IconButton slot="actions" label="More options" />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large" collapsed>
        <IconButton slot="navigation" label="Back" />
        {longMediumLargeTitle}
        <IconButton slot="actions" label="More options" />
      </kpzi-top-app-bar>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const user = { user: userEvent };
    await step('Medium truncates to one line with an ellipsis', async () => {
      const bar = KpziTopAppBarObject.all(canvasElement, user)[0];
      await expect(bar.titleTruncated).toBe(true);
      await expect(getComputedStyle(bar.heading).whiteSpace).toBe('nowrap');
      await expect(bar.titleRect.bottom).toBeLessThanOrEqual(
        bar.inner.getBoundingClientRect().bottom,
      );
    });
    await step('Large expanded title is limited to two lines', async () => {
      const bar = KpziTopAppBarObject.all(canvasElement, user)[1];
      await expect(bar.titleClamped).toBe(true);
      await expect(bar.titleRect.height).toBeLessThanOrEqual(88);
      await expect(getComputedStyle(bar.heading).getPropertyValue('-webkit-line-clamp')).toBe('2');
    });
    await step('Large collapsed title returns to one line with an ellipsis', async () => {
      const bar = KpziTopAppBarObject.all(canvasElement, user)[2];
      await expect(bar.titleTruncated).toBe(true);
      await expect(getComputedStyle(bar.heading).display).toBe('block');
      await expect(getComputedStyle(bar.heading).whiteSpace).toBe('nowrap');
      await expect(bar.titlePaddingBlockEnd).toBe('0px');
      const titleCenter = (bar.titleRect.top + bar.titleRect.bottom) / 2;
      const barCenter =
        (bar.inner.getBoundingClientRect().top + bar.inner.getBoundingClientRect().bottom) / 2;
      await expect(Math.abs(titleCenter - barCenter)).toBeLessThanOrEqual(1);
      await expect(bar.titleRect.bottom).toBeLessThanOrEqual(
        bar.inner.getBoundingClientRect().bottom,
      );
    });
  },
};

export const LongTitleMediumLargeLight = inTheme('light', longTitleMediumLarge);
export const LongTitleMediumLargeDark = inTheme('dark', longTitleMediumLarge);
export const LongTitleMediumLargeRtlLight = inTheme(
  'light',
  inDirection('rtl', longTitleMediumLarge),
);
export const LongTitleMediumLargeRtlDark = inTheme(
  'dark',
  inDirection('rtl', longTitleMediumLarge),
);

// ---- Tab order ----

const tabOrder: Story = {
  render: () => (
    <div>
      <kpzi-top-app-bar>
        <IconButton slot="navigation" label="Open navigation" />
        Drafts
        <Actions count={2} />
      </kpzi-top-app-bar>
      <button type="button" className="kpzi-button">
        First draft
      </button>
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = KpziTopAppBarObject.get(canvasElement, 'Drafts', { user: userEvent });
    const names: (string | null)[] = [];
    for (let i = 0; i < 4; i++) {
      await component.pressTab();
      const focused = component.focusedElement;
      names.push(focused?.getAttribute('aria-label') ?? focused?.textContent ?? null);
    }
    await expect(names).toEqual(['Open navigation', 'Search', 'Share', 'First draft']);
  },
};

export const TabOrderLight = inTheme('light', tabOrder);
export const TabOrderDark = inTheme('dark', tabOrder);
