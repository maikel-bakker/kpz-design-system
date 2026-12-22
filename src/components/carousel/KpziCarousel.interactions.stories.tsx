import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziCarouselObject } from './kpzi-carousel.object';

const meta: Meta = {
  title: 'Components/Carousel/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

const titles = ['Coastal trail', 'Mountain lake', 'Old town', 'Desert garden', 'Winter forest'];

const waitForScrollToSettle = (list: HTMLElement) =>
  new Promise<void>((resolve) => {
    let timeout = window.setTimeout(check, 200);
    const isAnimating = () =>
      list
        .querySelector('slot')
        ?.assignedElements()
        .some((item) =>
          item.getAnimations().some((animation) => animation.playState === 'running'),
        ) ?? false;

    function finish() {
      list.removeEventListener('scroll', reset);
      resolve();
    }

    function reset() {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(check, 200);
    }

    function check() {
      if (isAnimating()) {
        timeout = window.setTimeout(check, 50);
        return;
      }
      timeout = window.setTimeout(confirm, 200);
    }

    function confirm() {
      if (isAnimating()) {
        check();
        return;
      }
      finish();
    }

    list.addEventListener('scroll', reset);
  });

const renderCarousel = () => (
  <div style={{ inlineSize: '20rem', maxInlineSize: '100%' }}>
    <kpzi-carousel label="Featured places" previous-label="Previous place" next-label="Next place">
      {titles.map((title, index) => (
        <li key={title} className="kpzi-carousel__item">
          <a href={`#place-${index + 1}`}>{title}</a>
        </li>
      ))}
    </kpzi-carousel>
  </div>
);

const renders: Story = {
  render: renderCarousel,
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Featured places', {
      user: userEvent,
    });
    await step('Exposes a named region around a native list', async () => {
      await expect(carousel.host.getAttribute('role')).toBe('region');
      await expect(carousel.accessibleName).toBe('Featured places');
      await expect(carousel.list.localName).toBe('ul');
      await expect(carousel.items.map((item) => item.localName)).toEqual([
        'li',
        'li',
        'li',
        'li',
        'li',
      ]);
    });
    await step(
      'Names the native previous and next buttons and disables the first edge',
      async () => {
        await expect(carousel.previousLabel).toBe('Previous place');
        await expect(carousel.nextLabel).toBe('Next place');
        await expect(carousel.isPreviousDisabled).toBe(true);
        await expect(carousel.isNextDisabled).toBe(false);
      },
    );
    await step('Renders the shared HTML/CSS layer and token-coloured controls', async () => {
      await expect(carousel.inner.classList.contains('kpzi-carousel')).toBe(true);
      await expect(carousel.variant).toBe('multi-browse');
      await expect(carousel.controlColor).toBe(
        tokenColor(carousel.host, '--kpzi-carousel-control-icon'),
      );
      await expect(getComputedStyle(carousel.list).scrollSnapType).toContain('x');
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const controls: Story = {
  render: renderCarousel,
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Featured places', {
      user: userEvent,
    });
    await waitFor(() => expect(carousel.activeItemIndex).toBe(0));
    await step(
      'Next moves one item in logical order and previous returns to the start',
      async () => {
        await carousel.clickNext();
        await waitFor(() => expect(carousel.activeItemIndex).toBe(1), { timeout: 3000 });
        await expect(carousel.focusedElement).toBe(carousel.nextButton);
        await carousel.clickPrevious();
        await waitFor(() => expect(carousel.activeItemIndex).toBe(0));
        await waitFor(() => expect(carousel.isPreviousDisabled).toBe(true));
      },
    );
    await step('Both controls disable at their respective ends', async () => {
      let attempts = 0;
      while (!carousel.isNextDisabled && attempts < carousel.items.length) {
        const previousIndex = carousel.activeItemIndex;
        await carousel.clickNext();
        await waitFor(() =>
          expect(carousel.isNextDisabled || carousel.activeItemIndex > previousIndex).toBe(true),
        );
        attempts += 1;
      }
      await expect(carousel.isNextDisabled).toBe(true);
      await expect(carousel.isPreviousDisabled).toBe(false);
      await waitForScrollToSettle(carousel.list);
      const endIndex = carousel.activeItemIndex;
      await carousel.clickPrevious();
      await waitFor(() => expect(carousel.activeItemIndex).toBe(endIndex - 1));
    });
  },
};

export const ControlsLight = inTheme('light', controls);
export const ControlsDark = inTheme('dark', controls);
export const ControlsRtlLight = inTheme('light', inDirection('rtl', controls));
export const ControlsRtlDark = inTheme('dark', inDirection('rtl', controls));

const keyboardControls: Story = {
  render: renderCarousel,
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Featured places', {
      user: userEvent,
    });
    await step('Enter and Space activate the focused native next button', async () => {
      await carousel.clickNext();
      await expect(carousel.focusedElement).toBe(carousel.nextButton);
      await waitFor(() => expect(carousel.activeItemIndex).toBe(1));
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(carousel.activeItemIndex).toBe(2));
      await expect(carousel.focusedElement).toBe(carousel.nextButton);
      await userEvent.keyboard(' ');
      await waitFor(() => expect(carousel.activeItemIndex).toBe(3));
      await expect(carousel.focusedElement).toBe(carousel.nextButton);
      await expect(carousel.nextButton.matches(':focus-visible')).toBe(true);
    });
  },
};

export const KeyboardControlsLight = inTheme('light', keyboardControls);
export const KeyboardControlsDark = inTheme('dark', keyboardControls);

const keyboardScroll: Story = {
  render: renderCarousel,
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Featured places', {
      user: userEvent,
    });
    await step('The native list can be focused and scrolled with the arrow keys', async () => {
      await carousel.clickList();
      await expect(carousel.focusedElement).toBe(carousel.list);
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(carousel.activeItemIndex).toBeGreaterThan(0));
      await expect(carousel.focusedElement).toBe(carousel.list);
    });
  },
};

export const KeyboardScrollLight = inTheme('light', keyboardScroll);
export const KeyboardScrollDark = inTheme('dark', keyboardScroll);

const focusScroll: Story = {
  render: () => (
    <>
      <button type="button" className="kpzi-button kpzi-button--secondary">
        Before carousel
      </button>
      {renderCarousel()}
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Featured places', {
      user: userEvent,
    });
    const before = canvasElement.querySelector('button')!;
    await userEvent.click(before);
    await expect(carousel.focusedElement).toBe(before);
    await step('Tab moves focus to the first slotted link', async () => {
      await carousel.tab();
      await expect(carousel.focusedElement).toBe(carousel.link(0));
      await expect(carousel.link(0).matches(':focus-visible')).toBe(true);
    });
    await step('Tabbing to an off-screen item scrolls that link into view', async () => {
      for (let index = 1; index < carousel.items.length; index += 1) {
        await carousel.tab();
        await expect(carousel.focusedElement).toBe(carousel.link(index));
      }
      const viewport = carousel.list.getBoundingClientRect();
      const focused = carousel.link(carousel.items.length - 1).getBoundingClientRect();
      await expect(focused.left >= viewport.left && focused.right <= viewport.right).toBe(true);
    });
  },
};

export const FocusScrollLight = inTheme('light', focusScroll);
export const FocusScrollDark = inTheme('dark', focusScroll);

const uncontained: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem', maxInlineSize: '100%' }}>
      <kpzi-carousel label="Uncontained places" variant="uncontained">
        {titles.slice(0, 3).map((title) => (
          <li key={title} className="kpzi-carousel__item">
            {title}
          </li>
        ))}
      </kpzi-carousel>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Uncontained places', {
      user: userEvent,
    });
    await step('Uncontained items share the same width and remain scrollable', async () => {
      await expect(carousel.variant).toBe('uncontained');
      const widths = carousel.items.map((item) => item.getBoundingClientRect().width);
      await expect(widths[0]).toBe(widths[1]);
      await expect(carousel.isNextDisabled).toBe(false);
    });
  },
};

export const UncontainedLight = inTheme('light', uncontained);
export const UncontainedDark = inTheme('dark', uncontained);

const reducedMotion: Story = {
  render: renderCarousel,
  play: async ({ canvasElement, userEvent, step }) => {
    const carousel = await KpziCarouselObject.find(canvasElement, 'Featured places', {
      user: userEvent,
    });
    await step(
      'Uses a motion-token transition that resolves to zero under reduced motion',
      async () => {
        const sheet = carousel.host.shadowRoot?.adoptedStyleSheets ?? [];
        const rules = sheet.flatMap((stylesheet) => [...stylesheet.cssRules]);
        const media = rules.find(
          (rule): rule is CSSMediaRule =>
            rule instanceof CSSMediaRule &&
            rule.conditionText.includes('prefers-reduced-motion: reduce'),
        );
        await expect(media?.cssText).toContain('scroll-behavior: auto');
        await expect(getComputedStyle(carousel.list).scrollBehavior).toBe('smooth');
      },
    );
  },
};

export const ReducedMotionLight = inTheme('light', reducedMotion);
export const ReducedMotionDark = inTheme('dark', reducedMotion);
