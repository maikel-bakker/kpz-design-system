import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import '../button';
import '../icon-button';
import '../icon';
import '../../icons/favorite';
import './index';
import type {} from '../button/jsx';
import type {} from '../icon-button/jsx';
import type {} from '../icon/jsx';
import type {} from './jsx';
import { KpziButtonGroupObject } from './kpzi-button-group.object';

const meta: Meta<{ onBack: () => void; onPlay: () => void; onNext: () => void }> = {
  title: 'Components/Button group/Interaction tests',
  tags: ['!autodocs'],
  args: { onBack: fn(), onPlay: fn(), onNext: fn() },
};
export default meta;
type Story = StoryObj<typeof meta>;

const actions: Story = {
  render: ({ onBack, onPlay, onNext }) => (
    <kpzi-button-group label="Media">
      <kpzi-button onClick={onBack}>Back</kpzi-button>
      <kpzi-button onClick={onPlay}>Play</kpzi-button>
      <kpzi-button onClick={onNext}>Next</kpzi-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent, args }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Media', { user: userEvent });
    await expect(group.accessibleName).toBe('Media');
    await expect(group.gap).toBe('4px');
    for (const [name, onClick] of [
      ['Back', args.onBack],
      ['Play', args.onPlay],
      ['Next', args.onNext],
    ] as const) {
      const button = group.button(name);
      await button.click();
      await expect(button.isFocused).toBe(true);
      await expect(onClick).toHaveBeenCalledTimes(1);
      await button.pressEnter();
      await expect(button.isFocused).toBe(true);
      await expect(onClick).toHaveBeenCalledTimes(2);
      await button.pressSpace();
      await expect(button.isFocused).toBe(true);
      await expect(onClick).toHaveBeenCalledTimes(3);
    }
  },
};

const toggle: Story = {
  render: () => (
    <kpzi-button-group label="Quick actions">
      <kpzi-icon-button label="Favourite" toggle variant="tonal">
        <kpzi-icon name="favorite" />
      </kpzi-icon-button>
      <kpzi-button>Share</kpzi-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Quick actions', { user: userEvent });
    const favourite = group.iconButton('Favourite');
    await expect(favourite.isPressed).toBe(false);
    await favourite.click();
    await expect(favourite.isFocused).toBe(true);
    await expect(favourite.isPressed).toBe(true);
  },
};

const connected: Story = {
  render: () => (
    <kpzi-button-group label="Media" connected>
      <kpzi-button>Back</kpzi-button>
      <kpzi-button>Play</kpzi-button>
      <kpzi-button>Next</kpzi-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Media', { user: userEvent });
    const inner = group.direction === 'rtl' ? 'borderTopLeftRadius' : 'borderTopRightRadius';
    const outer = group.direction === 'rtl' ? 'borderTopRightRadius' : 'borderTopLeftRadius';
    await expect(group.gap).toBe('0px');
    await expect(group.corner('Back', inner)).toBe('0px');
    await expect(group.corner('Back', outer)).not.toBe('0px');
  },
};

const connectedIcons: Story = {
  render: () => (
    <kpzi-button-group label="Quick actions" connected>
      <kpzi-icon-button label="Favourite" variant="tonal" toggle>
        <kpzi-icon name="favorite" />
      </kpzi-icon-button>
      <kpzi-icon-button label="Again" variant="tonal" toggle>
        <kpzi-icon name="favorite" />
      </kpzi-icon-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Quick actions', { user: userEvent });
    const inner = group.direction === 'rtl' ? 'borderTopLeftRadius' : 'borderTopRightRadius';
    const outer = group.direction === 'rtl' ? 'borderTopRightRadius' : 'borderTopLeftRadius';
    await expect(group.iconCorner('Favourite', inner)).toBe('0px');
    await expect(group.iconCorner('Favourite', outer)).not.toBe('0px');
  },
};

const disabled: Story = {
  render: ({ onPlay }) => (
    <kpzi-button-group label="Media">
      <kpzi-button>Back</kpzi-button>
      <kpzi-button disabled onClick={onPlay}>
        Play
      </kpzi-button>
      <kpzi-button>Next</kpzi-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent, args }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Media', { user: userEvent });
    const play = group.button('Play');
    await expect(play.isDisabled).toBe(true);
    await play.click();
    await expect(play.isFocused).toBe(false);
    await expect(args.onPlay).not.toHaveBeenCalled();
  },
};

const intrinsicLabels: Story = {
  render: () => (
    <div>
      <kpzi-button-group label="Default media">
        <kpzi-button>Back</kpzi-button>
        <kpzi-button>Play</kpzi-button>
        <kpzi-button>Next</kpzi-button>
      </kpzi-button-group>
      <kpzi-button-group label="Small media">
        <kpzi-button size="sm">Back</kpzi-button>
        <kpzi-button size="sm">Play</kpzi-button>
        <kpzi-button size="sm">Next</kpzi-button>
      </kpzi-button-group>
      <div className="kpzi-button-group" role="group" aria-label="Native media">
        <button type="button" className="kpzi-button">
          Back
        </button>
        <button type="button" className="kpzi-button">
          Play
        </button>
        <button type="button" className="kpzi-button">
          Next
        </button>
      </div>
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    await document.fonts.ready;
    for (const [label, height] of [
      ['Default media', 44],
      ['Small media', 32],
    ] as const) {
      const group = KpziButtonGroupObject.get(canvasElement, label, { user: userEvent });
      const before = ['Back', 'Play', 'Next'].map((name) => group.width(name));
      for (const name of ['Back', 'Play', 'Next']) {
        await expect(group.button(name).button.getBoundingClientRect().height).toBe(height);
      }
      await group.button('Play').focus();
      await group.holdKey('Space');
      await waitFor(async () => {
        await expect(group.width('Play')).toBeGreaterThan(before[1] + 1);
        await expect(group.width('Back')).toBeLessThan(before[0] - 0.5);
        await expect(group.width('Next')).toBeLessThan(before[2] - 0.5);
      });
      for (const name of ['Back', 'Play', 'Next']) {
        await expect(group.button(name).button.getBoundingClientRect().height).toBe(height);
      }
      await group.releaseKey('Space');
    }
    for (const button of canvasElement.querySelectorAll<HTMLButtonElement>(
      '[aria-label="Native media"] > button',
    )) {
      await expect(button.getBoundingClientRect().height).toBe(44);
    }
  },
};

const keyboardPress: Story = {
  render: ({ onPlay }) => (
    <kpzi-button-group label="Media">
      <kpzi-button>Back</kpzi-button>
      <kpzi-button onClick={onPlay}>Play</kpzi-button>
      <kpzi-button>Next</kpzi-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent, args }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Media', { user: userEvent });
    const play = group.button('Play');
    await play.focus();
    await expect(play.isFocused).toBe(true);
    for (const [index, key] of (['Space', 'Enter'] as const).entries()) {
      const before = ['Back', 'Play', 'Next'].map((name) => group.width(name));
      await group.holdKey(key);
      await expect(play.isFocused).toBe(true);
      await waitFor(async () => {
        await expect(group.width('Play')).toBeGreaterThan(before[1] + 1);
        await expect(group.width('Back')).toBeLessThan(before[0] - 0.5);
        await expect(group.width('Next')).toBeLessThan(before[2] - 0.5);
      });
      await group.releaseKey(key);
      await expect(play.isFocused).toBe(true);
      await waitFor(async () => {
        await expect(group.width('Play')).toBeCloseTo(before[1], 0);
      });
      await expect(args.onPlay).toHaveBeenCalledTimes(index + 1);
    }

    await group.holdKey('Space');
    await expect(play.isFocused).toBe(true);
    await waitFor(async () => await expect(group.flexGrow('Play')).toBeGreaterThan(1.1));
    const next = group.button('Next');
    await next.focus();
    await expect(next.isFocused).toBe(true);
    await waitFor(async () => await expect(group.flexGrow('Play')).toBeCloseTo(1));
    await group.releaseKey('Space');
    await expect(next.isFocused).toBe(true);
  },
};

const loadingDoesNotAnimate: Story = {
  render: ({ onPlay }) => (
    <kpzi-button-group label="Media">
      <kpzi-button>Back</kpzi-button>
      <kpzi-button loading onClick={onPlay}>
        Play
      </kpzi-button>
      <kpzi-button>Next</kpzi-button>
    </kpzi-button-group>
  ),
  play: async ({ canvasElement, userEvent, args }) => {
    const group = KpziButtonGroupObject.get(canvasElement, 'Media', { user: userEvent });
    const play = group.button('Play');
    await play.focus();
    await expect(play.isFocused).toBe(true);
    for (const key of ['Space', 'Enter'] as const) {
      await group.holdKey(key);
      await expect(play.isFocused).toBe(true);
      await expect(group.flexGrow('Play')).toBe(1);
      await group.releaseKey(key);
      await expect(play.isFocused).toBe(true);
      await expect(args.onPlay).not.toHaveBeenCalled();
    }
  },
};
export const ActionsLight = inTheme('light', actions);
export const ActionsDark = inTheme('dark', actions);
export const ToggleLight = inTheme('light', toggle);
export const ToggleDark = inTheme('dark', toggle);
export const ConnectedLight = inTheme('light', connected);
export const ConnectedDark = inTheme('dark', connected);
export const ConnectedRtlLight = inTheme('light', inDirection('rtl', connected));
export const ConnectedRtlDark = inTheme('dark', inDirection('rtl', connected));
export const ConnectedIconsLight = inTheme('light', connectedIcons);
export const ConnectedIconsDark = inTheme('dark', connectedIcons);
export const ConnectedIconsRtlLight = inTheme('light', inDirection('rtl', connectedIcons));
export const ConnectedIconsRtlDark = inTheme('dark', inDirection('rtl', connectedIcons));
export const DisabledLight = inTheme('light', disabled);
export const IntrinsicLabelsLight = inTheme('light', intrinsicLabels);
export const IntrinsicLabelsDark = inTheme('dark', intrinsicLabels);
export const IntrinsicLabelsRtlLight = inTheme('light', inDirection('rtl', intrinsicLabels));
export const IntrinsicLabelsRtlDark = inTheme('dark', inDirection('rtl', intrinsicLabels));
export const DisabledDark = inTheme('dark', disabled);
export const KeyboardPressLight = inTheme('light', keyboardPress);
export const KeyboardPressDark = inTheme('dark', keyboardPress);
export const KeyboardPressRtlLight = inTheme('light', inDirection('rtl', keyboardPress));
export const KeyboardPressRtlDark = inTheme('dark', inDirection('rtl', keyboardPress));
export const LoadingNoAnimationLight = inTheme('light', loadingDoesNotAnimate);
export const LoadingNoAnimationDark = inTheme('dark', loadingDoesNotAnimate);
