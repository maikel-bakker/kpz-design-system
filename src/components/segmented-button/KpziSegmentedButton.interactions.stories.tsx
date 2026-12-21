import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import '../../icons/home';
import './index';
import type {} from './jsx';
import type { KpziSegmentedButton } from './kpzi-segmented-button';
import { KpziSegmentedButtonObject } from './kpzi-segmented-button.object';

interface Args {
  onInput: () => void;
  onChange: () => void;
}

const meta: Meta<Args> = {
  title: 'Components/Segmented button/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onInput: fn(), onChange: fn() },
};
export default meta;
type Story = StoryObj<Args>;

/** Listens on the host with addEventListener, so each event is counted exactly once. */
const listen =
  ({ onInput, onChange }: Args) =>
  (host: KpziSegmentedButton | null) => {
    if (!host) return;
    host.addEventListener('input', onInput);
    host.addEventListener('change', onChange);
    return () => {
      host.removeEventListener('input', onInput);
      host.removeEventListener('change', onChange);
    };
  };

const renderSingle: Story['render'] = (args) => (
  <form>
    <kpzi-segmented-button ref={listen(args)} label="View" name="view">
      <kpzi-segment value="day" icon="home">
        Day
      </kpzi-segment>
      <kpzi-segment value="week" selected>
        Week
      </kpzi-segment>
      <kpzi-segment value="month" disabled>
        Month
      </kpzi-segment>
      <kpzi-segment value="year">Year</kpzi-segment>
    </kpzi-segmented-button>
  </form>
);

const semantics: Story = {
  render: renderSingle,
  play: async ({ canvasElement, userEvent, step }) => {
    const view = await KpziSegmentedButtonObject.find(canvasElement, 'View', { user: userEvent });
    await step('A radiogroup named by its legend, with no aria-label of its own', async () => {
      await expect(view.role).toBe('radiogroup');
      await expect(view.hasAriaLabel).toBe(false);
      await expect(view.legendVisible).toBe(true);
    });
    await step('Native radios with their position, and no ARIA state on the rows', async () => {
      await expect(view.segments.map((s) => [s.name, s.role, s.position, s.size])).toEqual([
        ['Day', 'radio', 1, 4],
        ['Week', 'radio', 2, 4],
        ['Month', 'radio', 3, 4],
        ['Year', 'radio', 4, 4],
      ]);
      await expect(view.segments.flatMap((s) => s.rowAriaAttributes)).toEqual([]);
    });
    await step('The selected segment shows the check icon in place of its icon', async () => {
      await expect(view.checkedNames).toEqual(['Week']);
      await expect(view.segment('Week').checkShown).toBe(true);
      await expect(view.segment('Day').checkShown).toBe(false);
      await expect(view.segment('Day').iconShown).toBe(true);
    });
    await step('One Tab stop: the selected segment', async () => {
      await expect(view.segments.filter((s) => s.tabbable).map((s) => s.name)).toEqual(['Week']);
    });
  },
};
export const SemanticsLight = inTheme('light', semantics);
export const SemanticsDark = inTheme('dark', semantics);

const clickSingle: Story = {
  render: renderSingle,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const view = await KpziSegmentedButtonObject.find(canvasElement, 'View', { user: userEvent });
    await step('A click selects, firing input and change exactly once', async () => {
      await view.click('Day');
      await expect(view.value).toBe('day');
      await expect(view.checkedNames).toEqual(['Day']);
      await expect(args.onInput).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(view.segment('Day').iconShown).toBe(false);
    });
    await step('Clicking the selected segment again changes nothing', async () => {
      await view.click('Day');
      await expect(view.value).toBe('day');
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('The form gets one name=value entry, and reset restores it', async () => {
      await expect(view.formEntries()).toEqual([['view', 'day']]);
      view.resetForm();
      await expect(view.value).toBe('week');
      await expect(view.checkedNames).toEqual(['Week']);
    });
  },
};
export const ClickSingleLight = inTheme('light', clickSingle);
export const ClickSingleDark = inTheme('dark', clickSingle);

const keyboard: Story = {
  render: renderSingle,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const view = await KpziSegmentedButtonObject.find(canvasElement, 'View', { user: userEvent });
    await view.focus();
    await expect(view.focusedName).toBe('Week');
    await step('Arrow forward moves and selects, skipping the disabled segment', async () => {
      await view.press('{ArrowRight}');
      await expect(view.focusedName).toBe('Year');
      await expect(view.value).toBe('year');
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
    await step('It wraps around', async () => {
      await view.press('{ArrowDown}');
      await expect(view.focusedName).toBe('Day');
      await expect(view.value).toBe('day');
    });
    await step('Arrow back moves the other way', async () => {
      await view.press('{ArrowLeft}');
      await expect(view.focusedName).toBe('Year');
      await expect(args.onInput).toHaveBeenCalledTimes(3);
      await expect(args.onChange).toHaveBeenCalledTimes(3);
    });
  },
};
export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);

const keyboardRtl: Story = {
  render: renderSingle,
  play: async ({ canvasElement, userEvent, step }) => {
    const view = await KpziSegmentedButtonObject.find(canvasElement, 'View', { user: userEvent });
    await view.focus();
    await step('Right-to-left, ArrowLeft is forward', async () => {
      await view.press('{ArrowLeft}');
      await expect(view.focusedName).toBe('Year');
      await view.press('{ArrowRight}');
      await expect(view.focusedName).toBe('Week');
      await expect(view.value).toBe('week');
    });
  },
};
export const KeyboardRtlLight = inTheme('light', inDirection('rtl', keyboardRtl));
export const KeyboardRtlDark = inTheme('dark', inDirection('rtl', keyboardRtl));

const renderMultiple: Story['render'] = (args) => (
  <form>
    <kpzi-segmented-button ref={listen(args)} label="Filters" name="filter" multiple>
      <kpzi-segment value="open" selected>
        Open
      </kpzi-segment>
      <kpzi-segment value="assigned">Assigned</kpzi-segment>
      <kpzi-segment value="closed">Closed</kpzi-segment>
    </kpzi-segmented-button>
  </form>
);

const multiple: Story = {
  render: renderMultiple,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const filters = await KpziSegmentedButtonObject.find(canvasElement, 'Filters', {
      user: userEvent,
    });
    await step('Checkboxes in a plain group, each a Tab stop, without positions', async () => {
      await expect(filters.role).toBe('group');
      await expect(filters.segments.map((s) => [s.role, s.tabbable, s.position])).toEqual([
        ['checkbox', true, 0],
        ['checkbox', true, 0],
        ['checkbox', true, 0],
      ]);
    });
    await step('Space toggles; each toggle fires change once', async () => {
      await filters.focusSegment('Assigned');
      await expect(filters.focusedName).toBe('Assigned');
      await filters.press(' ');
      await expect(filters.value).toBe('open assigned');
      await filters.click('Open');
      await expect(filters.value).toBe('assigned');
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    });
    await step('The selection can be empty; the form gets one entry per segment', async () => {
      await filters.click('Closed');
      await expect(filters.formEntries()).toEqual([
        ['filter', 'assigned'],
        ['filter', 'closed'],
      ]);
      await filters.click('Assigned');
      await filters.click('Closed');
      await expect(filters.value).toBe('');
      await expect(filters.formEntries()).toEqual([]);
    });
  },
};
export const MultipleLight = inTheme('light', multiple);
export const MultipleDark = inTheme('dark', multiple);

const fromCode: Story = {
  render: renderSingle,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const view = await KpziSegmentedButtonObject.find(canvasElement, 'View', { user: userEvent });
    await step('Setting value selects without firing events', async () => {
      view.setValue('year');
      await expect(view.checkedNames).toEqual(['Year']);
      await expect(view.segments.filter((s) => s.tabbable).map((s) => s.name)).toEqual(['Year']);
      await expect(args.onChange).not.toHaveBeenCalled();
    });
  },
};
export const FromCodeLight = inTheme('light', fromCode);
export const FromCodeDark = inTheme('dark', fromCode);

const required: Story = {
  render: () => (
    <form>
      <kpzi-segmented-button label="Size" name="size" required>
        <kpzi-segment value="s">Small</kpzi-segment>
        <kpzi-segment value="m">Medium</kpzi-segment>
      </kpzi-segmented-button>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const size = await KpziSegmentedButtonObject.find(canvasElement, 'Size', { user: userEvent });
    await step('Required with nothing selected is invalid, until a choice', async () => {
      await expect(size.validity.valueMissing).toBe(true);
      await expect(size.segments.filter((s) => s.tabbable).map((s) => s.name)).toEqual(['Small']);
      await size.click('Medium');
      await expect(size.validity.valid).toBe(true);
    });
  },
};
export const RequiredLight = inTheme('light', required);
export const RequiredDark = inTheme('dark', required);

const disabled: Story = {
  render: (args) => (
    <kpzi-segmented-button ref={listen(args)} label="Disabled view" value="day" disabled>
      <kpzi-segment value="day">Day</kpzi-segment>
      <kpzi-segment value="week">Week</kpzi-segment>
    </kpzi-segmented-button>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const view = await KpziSegmentedButtonObject.find(canvasElement, 'Disabled view', {
      user: userEvent,
    });
    await expect(view.segments.every((s) => s.disabled && !s.tabbable)).toBe(true);
    await expect(view.checkedNames).toEqual(['Day']);
  },
};
export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);
