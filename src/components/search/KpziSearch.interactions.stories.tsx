import type { Meta, StoryObj } from '@storybook/react-vite';
import { page } from 'vitest/browser';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type { KpziSearch } from './kpzi-search';
import type {} from './jsx';
import { KpziSearchObject } from './kpzi-search.object';

interface Args {
  onSearch: (query: string) => void;
  onChange: (value: string) => void;
  onInput: (value: string) => void;
  onToggle: () => void;
}

const meta: Meta<Args> = {
  title: 'Components/Search/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onSearch: fn(), onChange: fn(), onInput: fn(), onToggle: fn() },
};
export default meta;
type Story = StoryObj<Args>;

const RESULTS = [
  { value: 'button', label: 'Button' },
  { value: 'badge', label: 'Badge', disabled: true },
  { value: 'bottom-sheet', label: 'Bottom sheet' },
];

/** Listens with addEventListener: `search` and the `change` detail aren't React synthetic events. */
const render: Story['render'] = ({ onSearch, onChange, onInput, onToggle }) => (
  <div style={{ inlineSize: '360px', minBlockSize: '260px' }}>
    <kpzi-search
      label="Search components"
      placeholder="Button, card…"
      ref={(host: KpziSearch | null) => {
        if (!host) return;
        const search = (event: Event) =>
          onSearch((event as CustomEvent<{ query: string }>).detail.query);
        const change = (event: Event) =>
          onChange((event as CustomEvent<{ value: string }>).detail.value);
        const input = () => onInput(host.value);
        const toggle = () => onToggle();
        host.addEventListener('search', search);
        host.addEventListener('change', change);
        host.addEventListener('input', input);
        host.addEventListener('toggle', toggle);
        return () => {
          host.removeEventListener('search', search);
          host.removeEventListener('change', change);
          host.removeEventListener('input', input);
          host.removeEventListener('toggle', toggle);
        };
      }}
    />
  </div>
);

const asyncResults: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await step('Typing fires input; nothing opens before results arrive', async () => {
      await search.type('b');
      await expect(args.onInput).toHaveBeenLastCalledWith('b');
      await expect(search.isExpanded).toBe(false);
    });
    await step('Results that arrive later open the list', async () => {
      search.supply(RESULTS);
      await expect(search.isExpanded).toBe(true);
      await expect(search.suggestionCount).toBe(3);
      await expect(search.disabledLabels).toEqual(['Badge']);
    });
    await step('The settled count is announced once, in one polite live region', async () => {
      await expect(search.liveRegionCount).toBe(1);
      await search.settle();
      await expect(search.announcement).toBe('3 suggestions');
    });
    await step('An empty result closes the list and says so', async () => {
      await search.type('zz');
      search.supply([]);
      await expect(search.isExpanded).toBe(false);
      await search.settle();
      await expect(search.announcement).toBe('No suggestions');
    });
    await step('The bar uses the search text token', async () => {
      await expect(search.renderedBarColor).toBe(tokenColor(search.host, '--kpzi-search-text'));
    });
  },
};
export const AsyncResultsLight = inTheme('light', asyncResults);
export const AsyncResultsDark = inTheme('dark', asyncResults);

const keyboard: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await search.type('b');
    search.supply(RESULTS);
    await step('Arrows move the active option, skipping disabled ones; focus stays', async () => {
      await search.press('{ArrowDown}');
      await expect(search.activeLabel).toBe('Button');
      await search.press('{ArrowDown}');
      await expect(search.activeLabel).toBe('Bottom sheet');
      await expect(search.activeIsHighlighted).toBe(true);
      await expect(search.isFocused).toBe(true);
    });
    await step('Moving through options never changes the typed text', async () => {
      await expect(search.value).toBe('b');
    });
    await step('Enter commits the active option, once', async () => {
      await search.press('{Enter}');
      await expect(search.value).toBe('bottom-sheet');
      await expect(search.isExpanded).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenLastCalledWith('bottom-sheet');
      await expect(args.onSearch).not.toHaveBeenCalled();
    });
    await step('Enter with no active option submits the query', async () => {
      await search.press('{Enter}');
      await expect(args.onSearch).toHaveBeenLastCalledWith('bottom-sheet');
    });
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

const escape: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await search.type('bu');
    search.supply(RESULTS);
    await search.press('{ArrowDown}');
    await step('Escape closes without committing', async () => {
      await search.press('{Escape}');
      await expect(search.isExpanded).toBe(false);
      await expect(search.value).toBe('bu');
      await expect(args.onChange).not.toHaveBeenCalled();
    });
    await step('Escape on the closed list clears the query', async () => {
      await search.press('{Escape}');
      await expect(search.value).toBe('');
      await expect(args.onInput).toHaveBeenLastCalledWith('');
    });
    await step('Tab closes without committing', async () => {
      await search.type('b');
      search.supply(RESULTS);
      await search.press('{ArrowDown}');
      await search.press('{Tab}');
      await expect(search.isExpanded).toBe(false);
      await expect(args.onChange).not.toHaveBeenCalled();
    });
  },
};
export const EscapeLight = inTheme('light', escape);
export const EscapeDark = inTheme('dark', escape);

const click: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await search.type('b');
    search.supply(RESULTS);
    await step('Clicking a suggestion chooses it; focus stays in the input', async () => {
      await search.choose(0);
      await expect(search.value).toBe('button');
      await expect(search.isExpanded).toBe(false);
      await expect(search.isFocused).toBe(true);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('The clear button empties the query and keeps focus', async () => {
      await search.clickClear();
      await expect(search.value).toBe('');
      await expect(search.isFocused).toBe(true);
    });
  },
};
export const ClickLight = inTheme('light', click);
export const ClickDark = inTheme('dark', click);

const form: Story = {
  render: () => (
    <form>
      <kpzi-search label="Search components" name="q" value="card" />
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await search.type('s');
    await expect(search.value).toBe('cards');
    await step('Reset restores the initial query', async () => {
      search.resetForm();
      await expect(search.value).toBe('card');
    });
  },
};
export const FormLight = inTheme('light', form);
export const FormDark = inTheme('dark', form);

const rtl: Story = {
  render,
  play: async ({ canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await search.type('b');
    search.supply(RESULTS);
    await step('The suggestions line up with the bar, at its full width', async () => {
      await expect(search.isExpanded).toBe(true);
      await expect(Math.abs(search.listboxInlineStartOffset)).toBeLessThanOrEqual(1);
      await expect(Math.abs(search.listboxWidthDifference)).toBeLessThanOrEqual(1);
    });
  },
};
export const RtlLight = inTheme('light', inDirection('rtl', rtl));
export const RtlDark = inTheme('dark', inDirection('rtl', rtl));

const fullScreen: Story = {
  render: ({ onSearch, onChange, onInput, onToggle }) => (
    <div style={{ minBlockSize: '240px' }}>
      <kpzi-search
        label="Search components"
        placeholder="Button, card…"
        view="full-screen"
        ref={(host: KpziSearch | null) => {
          if (!host) return;
          const search = (event: Event) =>
            onSearch((event as CustomEvent<{ query: string }>).detail.query);
          const change = (event: Event) =>
            onChange((event as CustomEvent<{ value: string }>).detail.value);
          const input = () => onInput(host.value);
          const toggle = () => onToggle();
          host.addEventListener('search', search);
          host.addEventListener('change', change);
          host.addEventListener('input', input);
          host.addEventListener('toggle', toggle);
          return () => {
            host.removeEventListener('search', search);
            host.removeEventListener('change', change);
            host.removeEventListener('input', input);
            host.removeEventListener('toggle', toggle);
          };
        }}
      >
        <div slot="results" style={{ padding: '16px' }}>
          App-owned results
        </div>
      </kpzi-search>
      <main data-testid="behind-search">Page content</main>
    </div>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await step(
      'Activating the bar opens the modal view and moves focus into its input',
      async () => {
        await search.click();
        await expect(search.isViewOpen).toBe(true);
        await expect(search.isFocused).toBe(true);
        await expect(args.onToggle).toHaveBeenCalledTimes(1);
        await expect(search.viewBounds.width).toBeGreaterThan(0);
        await expect(search.viewBounds.height).toBeGreaterThan(0);
      },
    );
    await step('Escape closes the list, then clears the query, then closes the view', async () => {
      await search.type('b');
      search.supply(RESULTS);
      await expect(search.isExpanded).toBe(true);
      await search.press('{Escape}');
      await expect(search.isExpanded).toBe(false);
      await expect(search.value).toBe('b');
      await expect(search.isViewOpen).toBe(true);
      await search.press('{Escape}');
      await expect(search.value).toBe('');
      await expect(search.isViewOpen).toBe(true);
      await search.press('{Escape}');
      await expect(search.isViewOpen).toBe(false);
      await expect(search.isFocused).toBe(true);
    });
    await step('Choosing a suggestion closes the view and returns focus to the bar', async () => {
      await search.click();
      await search.type('b');
      search.supply(RESULTS);
      await search.choose(0);
      await expect(search.value).toBe('button');
      await expect(search.isViewOpen).toBe(false);
      await expect(search.isFocused).toBe(true);
    });
    await step('Back closes the view and emits toggle', async () => {
      await search.clickClear();
      await search.click();
      await search.clickBack();
      await expect(search.isViewOpen).toBe(false);
      await expect(search.isFocused).toBe(true);
      await expect(args.onToggle).toHaveBeenCalled();
    });
  },
};
export const FullScreenLight = inTheme('light', fullScreen);
export const FullScreenDark = inTheme('dark', fullScreen);

const autoCompact: Story = {
  render: ({ onToggle }) => (
    <div style={{ minBlockSize: '240px' }}>
      <kpzi-search
        label="Search components"
        view="auto"
        ref={(host: KpziSearch | null) => {
          if (!host) return;
          const toggle = () => onToggle();
          host.addEventListener('toggle', toggle);
          return () => host.removeEventListener('toggle', toggle);
        }}
      />
    </div>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const search = await KpziSearchObject.find(canvasElement, 'Search components', {
      user: userEvent,
    });
    await page.viewport(720, 844);
    const resolveAutoView = (): void => {
      // Re-evaluate the media query after a viewport change before exercising the breakpoint.
      search.host.view = 'docked';
      search.host.view = 'auto';
    };
    resolveAutoView();
    await step('Wide windows stay docked and do not emit full-screen toggle', async () => {
      await search.click();
      await expect(search.isViewOpen).toBe(false);
      await expect(args.onToggle).not.toHaveBeenCalled();
    });
    await page.viewport(390, 844);
    await step('Compact windows open the full-screen view', async () => {
      await waitFor(() => expect(window.matchMedia('(width < 600px)').matches).toBe(true));
      resolveAutoView();
      await search.click();
      await expect(search.isViewOpen).toBe(true);
      await expect(args.onToggle).toHaveBeenCalledTimes(1);
    });
    await step('Crossing back to wide closes an open full-screen view cleanly', async () => {
      await page.viewport(720, 844);
      await waitFor(() => expect(window.matchMedia('(width < 600px)').matches).toBe(false));
      resolveAutoView();
      await waitFor(() => expect(search.isViewOpen).toBe(false));
      await expect(search.isFocused).toBe(true);
      await expect(args.onToggle).toHaveBeenCalledTimes(1);
    });
    await page.viewport(1280, 720);
    if (window.matchMedia('(width < 600px)').matches) {
      await expect(search.isViewOpen).toBe(true);
    } else {
      await expect(search.isViewOpen).toBe(false);
    }
  },
};
export const AutoCompactLight = inTheme('light', autoCompact);
export const AutoCompactDark = inTheme('dark', autoCompact);
