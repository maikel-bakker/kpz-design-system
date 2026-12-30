import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import '../../icons/search';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziChipObject } from './kpzi-chip.object';
import { KpziChipSetObject } from './kpzi-chip-set.object';

interface InteractionArgs {
  onChange: () => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Chip/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj<InteractionArgs>;

const assistClick: Story = {
  render: () => <kpzi-chip type="assist" label="Directions" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const chip = KpziChipObject.get(canvasElement, 'Directions', { user: userEvent });
    await step('Assist chip exposes its label and is activatable', async () => {
      await expect(chip.accessibleName).toBe('Directions');
      await chip.click();
      await expect(chip.isDisabled).toBe(false);
    });
  },
};
export const AssistClickLight = inTheme('light', assistClick);
export const AssistClickDark = inTheme('dark', assistClick);

const filterToggle: Story = {
  render: ({ onChange }) => <kpzi-chip type="filter" label="Open now" onChange={onChange} />,
  args: { onChange: fn() },
  play: async ({ args, canvasElement, userEvent, step }) => {
    const chip = KpziChipObject.get(canvasElement, 'Open now', { user: userEvent });
    await step('Clicking a filter toggles selection and fires change once', async () => {
      await expect(chip.isSelected).toBe(false);
      await chip.click();
      await expect(chip.isSelected).toBe(true);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('The selected filter is filled with the selected colour', async () => {
      // Rendered output; waitFor rides out the fill's colour transition.
      const selected = tokenColor(chip.host, '--kpzi-chip-selected');
      await waitFor(() => expect(chip.containerColor).toBe(selected));
    });
    await step('Space toggles the filter back off', async () => {
      await chip.press(' ');
      await expect(chip.isFocused).toBe(true);
      await expect(chip.isSelected).toBe(false);
    });
  },
};
export const FilterToggleLight = inTheme('light', filterToggle);
export const FilterToggleDark = inTheme('dark', filterToggle);

const onlyItsOwnParts: Story = {
  render: () => (
    <kpzi-chip-set label="Filters">
      <kpzi-chip type="filter" label="Open now" />
      <kpzi-chip type="assist" label="Directions" />
      <kpzi-chip type="assist" label="Search">
        <kpzi-icon slot="icon" name="search" size="sm" />
      </kpzi-chip>
      <kpzi-chip type="input" label="ana@example.com" />
    </kpzi-chip-set>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const get = (name: string) => KpziChipObject.get(canvasElement, name, { user: userEvent });
    await step('Only an input chip shows a remove button', async () => {
      await expect(get('Open now').hasRemoveButton).toBe(false);
      await expect(get('Directions').hasRemoveButton).toBe(false);
      await expect(get('ana@example.com').hasRemoveButton).toBe(true);
    });
    await step('The remove button is centred on its chip', async () => {
      await expect(get('ana@example.com').removeButtonOffset).toBeLessThan(1);
    });
    await step('A chip keeps no room for an icon it does not have', async () => {
      await expect(get('Open now').leadingSpace).toBe(0);
      await expect(get('Directions').leadingSpace).toBe(0);
      await waitFor(() => expect(get('Search').leadingSpace).toBeGreaterThan(0));
    });
    await step('A selected filter makes room for its check mark', async () => {
      await get('Open now').click();
      await expect(get('Open now').leadingSpace).toBeGreaterThan(0);
    });
    await step('The state layer covers the chip', async () => {
      await expect(get('Open now').stateLayerTransform).toBe('none');
    });
  },
};
export const OnlyItsOwnPartsLight = inTheme('light', onlyItsOwnParts);
export const OnlyItsOwnPartsDark = inTheme('dark', onlyItsOwnParts);
export const OnlyItsOwnPartsRtl = inTheme('light', inDirection('rtl', onlyItsOwnParts));

const inputRemoval: Story = {
  render: () => (
    <div>
      <kpzi-chip type="input" label="ana@example.com" />
      <kpzi-chip type="input" label="bob@example.com" />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const chip = KpziChipObject.get(canvasElement, 'ana@example.com', { user: userEvent });
    const next = KpziChipObject.get(canvasElement, 'bob@example.com', { user: userEvent });
    await step('The remove button has a complete accessible name', async () => {
      await expect(chip.removeLabel).toBe('Remove ana@example.com');
    });
    await chip.clickRemove();
    await expect(canvasElement.querySelectorAll('kpzi-chip')).toHaveLength(1);
    await expect(next.isFocused).toBe(true);
  },
};
export const InputRemovalLight = inTheme('light', inputRemoval);
export const InputRemovalDark = inTheme('dark', inputRemoval);

function singleArrowKeys(direction: 'ltr' | 'rtl'): Story {
  const nextKey = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  return {
    render: ({ onChange }) => (
      <kpzi-chip-set label="Sort" selection="single" onChange={onChange}>
        <kpzi-chip type="filter" label="Relevance" value="relevance" selected />
        <kpzi-chip type="filter" label="Distance" value="distance" />
        <kpzi-chip type="filter" label="Rating" value="rating" />
      </kpzi-chip-set>
    ),
    args: { onChange: fn() },
    play: async ({ args, canvasElement, userEvent, step }) => {
      const set = KpziChipSetObject.get(canvasElement, 'Sort', { user: userEvent });
      const first = set.chips[0];
      await first.focus();
      await expect(set.tabStops.map((chip) => chip.accessibleName)).toEqual(['Relevance']);
      await first.press(nextKey);
      await step(`${nextKey} moves selection to the next chip`, async () => {
        await expect(set.selectedValues).toEqual(['distance']);
        await expect(set.tabStops.map((chip) => chip.accessibleName)).toEqual(['Distance']);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(set.chips[1].isFocused).toBe(true);
      });
    },
  };
}
export const SingleArrowKeysLight = inTheme('light', inDirection('ltr', singleArrowKeys('ltr')));
export const SingleArrowKeysDark = inTheme('dark', inDirection('ltr', singleArrowKeys('ltr')));
export const SingleArrowKeysRtlLight = inTheme('light', inDirection('rtl', singleArrowKeys('rtl')));
export const SingleArrowKeysRtlDark = inTheme('dark', inDirection('rtl', singleArrowKeys('rtl')));
