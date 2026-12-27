import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import type { KpziButtonVariant } from './kpzi-button';
import { KpziButtonObject } from './kpzi-button.object';
import { KpziButton as KpziButtonReact } from './react';

/**
 * Interaction tests for `<kpzi-button>`. Each behaviour is exported once per theme (`inTheme`), so
 * light and dark are both exercised. All interaction goes through `KpziButtonObject`.
 * Run them with `npm run test-storybook`, or from the Storybook sidebar ("Run component tests").
 *
 * Click, loading, disabled and form submit render the button under test with the `variant` arg
 * (default `primary`) and are exported again with `variant: 'danger'`, so the danger variant keeps
 * every behaviour.
 */

interface InteractionArgs {
  variant: KpziButtonVariant;
  onClick: (event: unknown) => void;
  onSubmit: (data: Record<string, string>, submitter: string) => void;
  onReset: () => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Button/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    variant: 'primary',
    onClick: fn(),
    onSubmit: fn(),
    onReset: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

// ---- Click ----

const click: Story = {
  render: ({ variant, onClick }) => (
    <kpzi-button variant={variant} onClick={onClick}>
      Save changes
    </kpzi-button>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save changes', { user: userEvent });
    await expect(save.variant).toBe(args.variant);
    await expect(save.renderedVariant).toBe(args.variant);
    await expect(save.isDisabled).toBe(false);
    await expect(save.isLoading).toBe(false);
    // Rendered output: the variant's fill reaches the screen, not just its class.
    await expect(save.containerColor).toBe(
      tokenColor(save.host, `--kpzi-button-${args.variant}-background`),
    );
    await save.click();
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const ClickLight = inTheme('light', click);
export const ClickDark = inTheme('dark', click);
export const ClickDangerLight = inTheme('light', { ...click, args: { variant: 'danger' } });
export const ClickDangerDark = inTheme('dark', { ...click, args: { variant: 'danger' } });

// ---- Loading blocks activation ----

function LoadingDemo({ variant, onClick }: Pick<InteractionArgs, 'variant' | 'onClick'>) {
  const [saving, setSaving] = useState(false);
  return (
    <div className="sb-row">
      <kpzi-button
        variant={variant}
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
  render: ({ variant, onClick }) => <LoadingDemo variant={variant} onClick={onClick} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save invoice', { user: userEvent });
    const finish = KpziButtonObject.get(canvasElement, 'Finish saving', { user: userEvent });
    await expect(save.renderedVariant).toBe(args.variant);

    await step('First click starts loading and announces it', async () => {
      await save.click();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
      await save.waitForLoading(true);
      await expect(save.announcement).toBe('Saving invoice');
      await expect(save.isSpinnerShown).toBe(true);
      await expect(save.accessibleName).toBe('Save invoice');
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
        await expect(save.isSpinnerShown).toBe(false);
        await save.click();
        await expect(args.onClick).toHaveBeenCalledTimes(2);
      },
    );
  },
};

export const LoadingBlocksActivationLight = inTheme('light', loadingBlocksActivation);
export const LoadingBlocksActivationDark = inTheme('dark', loadingBlocksActivation);
export const LoadingBlocksActivationDangerLight = inTheme('light', {
  ...loadingBlocksActivation,
  args: { variant: 'danger' },
});
export const LoadingBlocksActivationDangerDark = inTheme('dark', {
  ...loadingBlocksActivation,
  args: { variant: 'danger' },
});

// ---- Loading spinner ----

/** One realistic action per variant, so the spinner is checked on every fill. */
const SPINNER_ACTIONS: readonly { variant: KpziButtonVariant; name: string }[] = [
  { variant: 'primary', name: 'Publish post' },
  { variant: 'secondary', name: 'Save draft' },
  { variant: 'tertiary', name: 'Preview' },
  { variant: 'danger', name: 'Delete post' },
];

function SpinnerDemo() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="sb-column">
      <div className="sb-row">
        {SPINNER_ACTIONS.map(({ variant, name }) => (
          <kpzi-button
            key={variant}
            variant={variant}
            loading={busy || undefined}
            loading-label={`${name}: working`}
          >
            {name}
          </kpzi-button>
        ))}
      </div>
      <kpzi-button variant="secondary" onClick={() => setBusy((value) => !value)}>
        {busy ? 'Stop loading' : 'Start loading'}
      </kpzi-button>
    </div>
  );
}

/** The pixel size `width: var(<token>)` computes to next to `host`. */
function tokenLength(host: Element, token: string): number {
  const probe = document.createElement('span');
  probe.style.display = 'block';
  probe.style.width = `var(${token})`;
  host.after(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

const loadingSpinner: Story = {
  render: () => <SpinnerDemo />,
  play: async ({ canvasElement, userEvent, step }) => {
    const buttons = SPINNER_ACTIONS.map(({ variant, name }) => ({
      variant,
      name,
      button: KpziButtonObject.get(canvasElement, name, { user: userEvent }),
    }));
    const start = KpziButtonObject.get(canvasElement, 'Start loading', { user: userEvent });

    await step(
      'At rest, no spinner is drawn and it is hidden from assistive technology',
      async () => {
        for (const { variant, button } of buttons) {
          await expect(button.renderedVariant).toBe(variant);
          await expect(button.isSpinnerShown).toBe(false);
          await expect(button.isSpinnerHidden).toBe(true);
        }
      },
    );

    await step(
      "Loading shows the spinner; the name and busy announcement are the button's",
      async () => {
        await start.click();
        for (const { name, button } of buttons) {
          await button.waitForLoading(true);
          await expect(button.isSpinnerShown).toBe(true);
          await expect(button.isSpinnerHidden).toBe(true);
          await expect(button.accessibleName).toBe(name);
          await expect(button.announcement).toBe(`${name}: working`);
        }
      },
    );

    await step("The spinner is drawn in the variant's text colour on every variant", async () => {
      for (const { variant, button } of buttons) {
        const text = tokenColor(button.host, `--kpzi-button-${variant}-text`);
        await expect(button.textColor).toBe(text);
        await expect(button.spinnerColor).toBe(text);
        await expect(button.spinnerDrawing).toMatch(/^conic-gradient\(/);
        await expect(['currentcolor', text]).toContain(button.spinnerArcColor);
      }
    });

    await step('The spinner is the compact circular progress size', async () => {
      const [{ button }] = buttons;
      const size = tokenLength(button.host, '--kpzi-progress-circular-size-sm');
      for (const { button: each } of buttons) {
        await expect(each.renderedSpinnerSize).toEqual({ width: size, height: size });
      }
    });

    await step(
      'Reduced motion stops the arc at a static quarter turn, as progress does',
      async () => {
        const [{ button }] = buttons;
        const reduced = button.reducedMotionSpinnerStyle;
        await expect(reduced?.animationName).toBe('none');
        await expect(reduced?.background).toContain('0.25turn');
      },
    );

    await step('When loading ends, the spinner goes and the announcement clears', async () => {
      const stop = KpziButtonObject.get(canvasElement, 'Stop loading', { user: userEvent });
      await stop.click();
      for (const { name, button } of buttons) {
        await button.waitForLoading(false);
        await expect(button.isSpinnerShown).toBe(false);
        await expect(button.accessibleName).toBe(name);
        await expect(button.announcement).toBe('');
      }
    });
  },
};

export const LoadingSpinnerLight = inTheme('light', loadingSpinner);
export const LoadingSpinnerDark = inTheme('dark', loadingSpinner);

// ---- Disabled ----

const disabled: Story = {
  render: ({ variant, onClick }) => (
    <kpzi-button variant={variant} disabled onClick={onClick}>
      Save changes
    </kpzi-button>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const save = KpziButtonObject.get(canvasElement, 'Save changes', { user: userEvent });
    await expect(save.renderedVariant).toBe(args.variant);
    await expect(save.isDisabled).toBe(true);
    await expect(save.isFocusable).toBe(false);
    await waitFor(() =>
      expect(save.containerColor).toBe(
        tokenColor(save.host, `--kpzi-button-${args.variant}-background-disabled`),
      ),
    );

    await save.click();
    await expect(args.onClick).not.toHaveBeenCalled();

    await save.focus();
    await expect(save.isFocused).toBe(false);
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);
export const DisabledDangerLight = inTheme('light', { ...disabled, args: { variant: 'danger' } });
export const DisabledDangerDark = inTheme('dark', { ...disabled, args: { variant: 'danger' } });

// ---- Form submit and reset ----

function FormDemo({
  variant,
  onSubmit,
  onReset,
}: Pick<InteractionArgs, 'variant' | 'onSubmit' | 'onReset'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const data = Object.fromEntries(
      [...new FormData(event.currentTarget).entries()].map(([key, value]) => [
        key,
        typeof value === 'string' ? value : value.name,
      ]),
    );
    onSubmit(data, submitter?.value ?? '');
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
        <kpzi-button variant={variant} type="submit" name="intent" value="save">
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
  render: ({ variant, onSubmit, onReset }) => (
    <FormDemo variant={variant} onSubmit={onSubmit} onReset={onReset} />
  ),
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const save = KpziButtonObject.get(canvasElement, 'Save profile', options);
    const reset = KpziButtonObject.get(canvasElement, 'Reset', options);
    const preview = KpziButtonObject.get(canvasElement, 'Preview', options);
    const blocked = KpziButtonObject.get(canvasElement, 'Cannot submit', options);
    const input = canvas.getByLabelText('Display name');

    await step('Buttons are associated with their form', async () => {
      await expect(save.renderedVariant).toBe(args.variant);
      const form = canvasElement.querySelector('form');
      await expect(save.form).toBe(form);
      await expect(blocked.form).toBe(form);
    });

    await step(
      'Clicking a submit button submits its name and value, also on the submitter',
      async () => {
        await save.click();
        await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
        await expect(args.onSubmit).toHaveBeenLastCalledWith(
          { displayName: 'Maria', intent: 'save' },
          'save',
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
export const FormSubmitAndResetDangerLight = inTheme('light', {
  ...formSubmitAndReset,
  args: { variant: 'danger' },
});
export const FormSubmitAndResetDangerDark = inTheme('dark', {
  ...formSubmitAndReset,
  args: { variant: 'danger' },
});

// ---- React form action ----

const formAction: Story = {
  render: ({ onSubmit }) => (
    <form
      action={(data) =>
        onSubmit(
          Object.fromEntries(
            [...data].map(([key, value]) => [key, typeof value === 'string' ? value : value.name]),
          ),
          '',
        )
      }
    >
      <input type="hidden" name="displayName" value="Maria" />
      <kpzi-button type="submit" name="intent" value="save">
        Save profile
      </kpzi-button>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const button = KpziButtonObject.get(canvasElement, 'Save profile', { user: userEvent });
    await button.click();
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
    await expect(args.onSubmit).toHaveBeenLastCalledWith(
      { displayName: 'Maria', intent: 'save' },
      '',
    );
  },
};

export const FormActionLight = inTheme('light', formAction);
export const FormActionDark = inTheme('dark', formAction);

// ---- The form attribute: joining a form from outside it ----

function FormAttributeDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const [joined, setJoined] = useState(true);
  return (
    <div className="sb-column" style={{ width: 'min(100%, 320px)' }}>
      <form
        id="delete-files"
        onSubmit={(event) => {
          event.preventDefault();
          const submitter = event.nativeEvent.submitter as HTMLButtonElement | null;
          const data = Object.fromEntries(
            [...new FormData(event.currentTarget).entries()].map(([key, value]) => [
              key,
              typeof value === 'string' ? value : value.name,
            ]),
          );
          onSubmit(data, submitter?.value ?? '');
        }}
      >
        <input type="hidden" name="files" value="3" />
      </form>
      <div className="sb-row">
        {/* The React adapter passes `form` as a property; the element's setter writes the attribute. */}
        <KpziButtonReact
          variant="danger"
          type="submit"
          name="intent"
          value="delete"
          form={joined ? 'delete-files' : undefined}
        >
          Delete 3 files
        </KpziButtonReact>
        {/* And the attribute directly in TSX, which React 19 also sets as a property. */}
        <kpzi-button type="submit" form="delete-files" name="intent" value="keep">
          Keep files
        </kpzi-button>
        <kpzi-button variant="tertiary" onClick={() => setJoined(false)}>
          Leave form
        </kpzi-button>
      </div>
    </div>
  );
}

const formAttribute: Story = {
  render: ({ onSubmit }) => <FormAttributeDemo onSubmit={onSubmit} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const remove = KpziButtonObject.get(canvasElement, 'Delete 3 files', options);
    const keep = KpziButtonObject.get(canvasElement, 'Keep files', options);
    const leave = KpziButtonObject.get(canvasElement, 'Leave form', options);
    const form = canvasElement.querySelector('form');

    await step('`form` from React renders without throwing and joins the form', async () => {
      await expect(remove.renderedVariant).toBe('danger');
      await expect(remove.form).toBe(form);
      await expect(keep.form).toBe(form);
    });

    await step('A submit button outside the form submits it, with its name and value', async () => {
      await remove.click();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
      await expect(args.onSubmit).toHaveBeenLastCalledWith(
        { files: '3', intent: 'delete' },
        'delete',
      );
      await keep.click();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(2));
      await expect(args.onSubmit).toHaveBeenLastCalledWith({ files: '3', intent: 'keep' }, 'keep');
    });

    await step('Removing the `form` prop leaves the form', async () => {
      await leave.click();
      await waitFor(() => expect(remove.form).toBeNull());
      await remove.click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });
  },
};

export const FormAttributeLight = inTheme('light', formAttribute);
export const FormAttributeDark = inTheme('dark', formAttribute);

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
