import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import '../../icons/add';
import '../../icons/edit';
import './index';
import type {} from './jsx';
import { KpziFabObject } from './kpzi-fab.object';

const meta: Meta = {
  title: 'Components/Fab/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj<{ onClick: (event: unknown) => void }>;

const renders: Story = {
  render: () => <kpzi-fab label="Compose" icon="edit" extended />,
  play: async ({ canvasElement, userEvent, step, globals }) => {
    const fab = await KpziFabObject.find(canvasElement, 'Compose', { user: userEvent });
    await step('Resolves the pinned theme', async () => {
      await expect(fab.theme).toBe(globals.kpziTheme);
    });
    await step('Has a 56px default target and token colour', async () => {
      await expect(fab.renderedSize.height).toBe(56);
      await expect(fab.backgroundColor).toBe(tokenColor(fab.host, '--kpzi-fab-subtle-background'));
    });
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const activation: Story = {
  args: { onClick: fn() },
  render: ({ onClick }) => <kpzi-fab label="Add item" icon="add" onClick={onClick} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const fab = KpziFabObject.get(canvasElement, 'Add item', { user: userEvent });
    await step('Pointer activation fires once', async () => {
      await fab.click();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });
    await step('Keyboard focus and activation use the real button', async () => {
      await fab.focus();
      await expect(fab.isFocused).toBe(true);
      await expect(fab.isFocusVisible).toBe(true);
      await fab.pressEnter();
      await expect(fab.isFocused).toBe(true);
      await expect(args.onClick).toHaveBeenCalledTimes(2);
      await fab.pressSpace();
      await expect(fab.isFocused).toBe(true);
      await expect(args.onClick).toHaveBeenCalledTimes(3);
    });
  },
};
export const ActivationLight = inTheme('light', activation);
export const ActivationDark = inTheme('dark', activation);
export const ActivationRtlLight = inTheme('light', inDirection('rtl', activation));
export const ActivationRtlDark = inTheme('dark', inDirection('rtl', activation));

const extended: Story = {
  render: () => <kpzi-fab label="Compose" icon="edit" extended />,
  play: async ({ canvasElement, userEvent }) => {
    const fab = KpziFabObject.get(canvasElement, 'Compose', { user: userEvent });
    await expect(fab.isExtended).toBe(true);
    await expect(fab.accessibleName).toBe('Compose');
    fab.host.extended = false;
    await expect(fab.accessibleName).toBe('Compose');
    await expect(fab.isExtended).toBe(false);
  },
};
export const ExtendedLight = inTheme('light', extended);
export const ExtendedDark = inTheme('dark', extended);

const disabled: Story = {
  args: { onClick: fn() },
  render: ({ onClick }) => <kpzi-fab label="Delete" icon="add" disabled onClick={onClick} />,
  play: async ({ args, canvasElement, userEvent }) => {
    const fab = KpziFabObject.get(canvasElement, 'Delete', { user: userEvent });
    await expect(fab.isDisabled).toBe(true);
    await fab.focus();
    await expect(fab.isFocused).toBe(false);
    await fab.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);
