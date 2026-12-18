import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziButtonObject } from './kpzi-button.object';

/**
 * Interaction tests for `<kpzi-button>`. Each behaviour is exported once per theme (`inTheme`), so
 * light and dark are both exercised. All interaction goes through `KpziButtonObject`.
 * Run them with `npm run test-storybook`, or from the Storybook sidebar ("Run component tests").
 */

interface InteractionArgs {
  onClick: (event: unknown) => void;
  onSubmit: (data: Record<string, string>, submitter: string) => void;
  onReset: () => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Button/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onClick: fn(),
    onSubmit: fn(),
    onReset: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

// ---- Click ----

const click: Story = {
  render: ({ onClick }) => (
    <kpzi-button variant="primary" onClick={onClick}>
      Save changes
    </kpzi-button>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save changes', { user: userEvent });
    await expect(save.isDisabled).toBe(false);
    await expect(save.isLoading).toBe(false);
    await save.click();
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const ClickLight = inTheme('light', click);
export const ClickDark = inTheme('dark', click);

// ---- Loading blocks activation ----

function LoadingDemo({ onClick }: Pick<InteractionArgs, 'onClick'>) {
  const [saving, setSaving] = useState(false);
  return (
    <div className="sb-row">
      <kpzi-button
        variant="primary"
        loading={saving || undefined}
        loading-label="Saving invoice"
        onClick={(event) => {
          onClick(event);
          setSaving(true);
        }}
      >
        Save invoice
      </kpzi-button>
      <kpzi-button variant="secondary" onClick={() => setSaving(false)}>
        Finish saving
      </kpzi-button>
    </div>
  );
}

const loadingBlocksActivation: Story = {
  render: ({ onClick }) => <LoadingDemo onClick={onClick} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save invoice', { user: userEvent });
    const finish = KpziButtonObject.get(canvasElement, 'Finish saving', { user: userEvent });

    await step('First click starts loading and announces it', async () => {
      await save.click();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
      await save.waitForLoading(true);
      await expect(save.announcement).toBe('Saving invoice');
    });

    await step('While loading, pointer and keyboard activation are suppressed', async () => {
      await save.click();
      await save.pressEnter();
      await save.pressSpace();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });

    await step('While loading, the button keeps focus', async () => {
      await expect(save.isFocusable).toBe(true);
      await expect(save.isFocused).toBe(true);
    });

    await step(
      'When loading ends, the announcement clears and the button works again',
      async () => {
        await finish.click();
        await save.waitForLoading(false);
        await expect(save.announcement).toBe('');
        await save.click();
        await expect(args.onClick).toHaveBeenCalledTimes(2);
      },
    );
  },
};

export const LoadingBlocksActivationLight = inTheme('light', loadingBlocksActivation);
export const LoadingBlocksActivationDark = inTheme('dark', loadingBlocksActivation);

// ---- Disabled ----

const disabled: Story = {
  render: ({ onClick }) => (
    <kpzi-button variant="primary" disabled onClick={onClick}>
      Save changes
    </kpzi-button>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save changes', { user: userEvent });
    await expect(save.isDisabled).toBe(true);
    await expect(save.isFocusable).toBe(false);

    await save.click();
    await expect(args.onClick).not.toHaveBeenCalled();

    await save.focus();
    await expect(save.isFocused).toBe(false);
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

// ---- Form submit and reset ----

function FormDemo({ onSubmit, onReset }: Pick<InteractionArgs, 'onSubmit' | 'onReset'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter?.textContent?.trim() ?? '';
    const data = Object.fromEntries(
      [...new FormData(event.currentTarget).entries()].map(([key, value]) => [
        key,
        typeof value === 'string' ? value : value.name,
      ]),
    );
    onSubmit(data, submitter);
  };
  return (
    <form
      className="sb-column"
      style={{ width: 'min(100%, 320px)' }}
      onSubmit={handleSubmit}
      onReset={() => onReset()}
    >
      <label className="sb-column" style={{ gap: 'var(--kpzi-space-1)' }}>
        Display name
        <input name="displayName" defaultValue="Maria" />
      </label>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit" name="intent" value="save">
          Save profile
        </kpzi-button>
        <kpzi-button variant="secondary" type="reset">
          Reset
        </kpzi-button>
        <kpzi-button variant="tertiary">Preview</kpzi-button>
      </div>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-button variant="secondary" type="submit">
          Cannot submit
        </kpzi-button>
      </fieldset>
    </form>
  );
}

const formSubmitAndReset: Story = {
  render: ({ onSubmit, onReset }) => <FormDemo onSubmit={onSubmit} onReset={onReset} />,
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const save = KpziButtonObject.get(canvasElement, 'Save profile', options);
    const reset = KpziButtonObject.get(canvasElement, 'Reset', options);
    const preview = KpziButtonObject.get(canvasElement, 'Preview', options);
    const blocked = KpziButtonObject.get(canvasElement, 'Cannot submit', options);
    const input = canvas.getByLabelText('Display name');

    await step('Buttons are associated with their form', async () => {
      const form = canvasElement.querySelector('form');
      await expect(save.form).toBe(form);
      await expect(blocked.form).toBe(form);
    });

    await step(
      'Clicking a submit button submits its name and value, with the host as submitter',
      async () => {
        await save.click();
        await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
        await expect(args.onSubmit).toHaveBeenLastCalledWith(
          { displayName: 'Maria', intent: 'save' },
          'Save profile',
        );
      },
    );

    await step('Enter on a submit button submits too', async () => {
      await save.pressEnter();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(2));
    });

    await step('A type="button" button does not submit', async () => {
      await preview.click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });

    await step('A reset button restores the form', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, 'Alex');
      await expect(input).toHaveValue('Alex');
      await reset.click();
      await waitFor(() => expect(input).toHaveValue('Maria'));
      await expect(args.onReset).toHaveBeenCalledTimes(1);
    });

    await step(
      'A submit button in a disabled fieldset is disabled and does not submit',
      async () => {
        await expect(blocked.isDisabled).toBe(true);
        await blocked.click();
        await new Promise((resolve) => setTimeout(resolve, 50));
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
      },
    );
  },
};

export const FormSubmitAndResetLight = inTheme('light', formSubmitAndReset);
export const FormSubmitAndResetDark = inTheme('dark', formSubmitAndReset);

// ---- Keyboard ----

const keyboard: Story = {
  render: ({ onClick }) => (
    <kpzi-button variant="secondary" onClick={onClick}>
      Save draft
    </kpzi-button>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save draft', { user: userEvent });

    await step('Focus lands on the inner button and shows the focus ring', async () => {
      await save.focus();
      await expect(save.isFocused).toBe(true);
      await expect(save.isFocusVisible).toBe(true);
    });

    await step('Enter activates', async () => {
      await save.pressEnter();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });

    await step('Space activates', async () => {
      await save.pressSpace();
      await expect(args.onClick).toHaveBeenCalledTimes(2);
    });
  },
};

export const KeyboardLight = inTheme('light', keyboard);
export const KeyboardDark = inTheme('dark', keyboard);
