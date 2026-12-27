import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, spyOn, waitFor } from 'storybook/test';
import '../../icons/delete';
import '../../icons/favorite';
import '../../icons/search';
import '../../icons/send';
import '../../icons/visibility';
import '../../icons/visibility-off';
import '../icon/index';
import type {} from '../icon/jsx';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziIconButtonObject } from './kpzi-icon-button.object';

/**
 * Interaction tests for `<kpzi-icon-button>`. Each behaviour is exported once per theme
 * (`inTheme`). All interaction goes through `KpziIconButtonObject`. Run them with
 * `npm run test-storybook`. No behaviour depends on text direction, so there are no
 * right-to-left runs; mirroring is the icon's job and is covered by the Icon tests.
 */

interface InteractionArgs {
  onClick: (event: unknown) => void;
  onChange: (selected: boolean) => void;
  onSubmit: (data: Record<string, string>, submitter: string) => void;
  onReset: () => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Icon button/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onClick: fn(),
    onChange: fn(),
    onSubmit: fn(),
    onReset: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

const pause = (ms = 50) => new Promise((resolve) => setTimeout(resolve, ms));

// ---- Renders ----

const renders: Story = {
  render: () => (
    <kpzi-icon-button label="Search invoices">
      <kpzi-icon name="search"></kpzi-icon>
    </kpzi-icon-button>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const search = await KpziIconButtonObject.find(canvasElement, 'Search invoices', {
      user: userEvent,
    });
    await step('Renders the HTML/CSS layer class with the default variant', async () => {
      await expect(search.button.classList.contains('kpzi-icon-button')).toBe(true);
      await expect(search.button.classList.contains('kpzi-icon-button--tertiary')).toBe(true);
      await expect(search.variant).toBe('tertiary');
      await expect(search.type).toBe('button');
    });
    await step('Is named by `label` on the inner button, not the host', async () => {
      await expect(search.accessibleName).toBe('Search invoices');
      await expect(search.host.hasAttribute('aria-label')).toBe(false);
    });
    await step('Is a plain action, not a toggle', async () => {
      await expect(search.isToggle).toBe(false);
    });
    await step('Has a 44px target', async () => {
      await expect(search.targetSize).toEqual({ width: 44, height: 44 });
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

// ---- Icon stays visible on its container ----

const VARIANTS = ['primary', 'tonal', 'secondary', 'tertiary'] as const;
const STATES = [
  { name: 'rest', toggle: false, selected: false },
  { name: 'off', toggle: true, selected: false },
  { name: 'on', toggle: true, selected: true },
] as const;

const iconOnContainer: Story = {
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          {STATES.map((state) => (
            <kpzi-icon-button
              key={state.name}
              variant={variant}
              label={`${variant} ${state.name}`}
              toggle={state.toggle || undefined}
              selected={state.selected || undefined}
            >
              {/* A tertiary toggle changes its glyph too: colour alone fails WCAG 1.4.1. */}
              <kpzi-icon
                name={
                  variant === 'tertiary' && state.toggle
                    ? state.selected
                      ? 'visibility-off'
                      : 'visibility'
                    : 'favorite'
                }
              ></kpzi-icon>
            </kpzi-icon-button>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    for (const variant of VARIANTS) {
      await step(`${variant}: the icon never takes its container's colour`, async () => {
        for (const state of STATES) {
          const button = KpziIconButtonObject.get(canvasElement, `${variant} ${state.name}`, {
            user: userEvent,
          });
          await expect(button.iconColor).not.toBe(button.containerColor);
        }
      });
    }
  },
};

export const IconOnContainerLight = inTheme('light', iconOnContainer);
export const IconOnContainerDark = inTheme('dark', iconOnContainer);

// ---- Click and keyboard ----

const clickAndKeyboard: Story = {
  render: ({ onClick }) => (
    <kpzi-icon-button variant="primary" label="Send message" onClick={onClick}>
      <kpzi-icon name="send"></kpzi-icon>
    </kpzi-icon-button>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const send = KpziIconButtonObject.get(canvasElement, 'Send message', { user: userEvent });

    await step('A pointer click fires click', async () => {
      await send.click();
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });

    await step('Focus lands on the inner button and shows the focus ring', async () => {
      await send.focus();
      await expect(send.isFocused).toBe(true);
      await expect(send.isFocusVisible).toBe(true);
    });

    await step('Enter activates', async () => {
      await send.pressEnter();
      await expect(args.onClick).toHaveBeenCalledTimes(2);
    });

    await step('Space activates', async () => {
      await send.pressSpace();
      await expect(args.onClick).toHaveBeenCalledTimes(3);
    });
  },
};

export const ClickAndKeyboardLight = inTheme('light', clickAndKeyboard);
export const ClickAndKeyboardDark = inTheme('dark', clickAndKeyboard);

// ---- Toggle ----

const toggle: Story = {
  render: ({ onChange }) => (
    <kpzi-icon-button
      variant="tonal"
      label="Favourite"
      toggle
      onChange={(event) => onChange(event.currentTarget.selected)}
    >
      <kpzi-icon name="favorite"></kpzi-icon>
    </kpzi-icon-button>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const favourite = KpziIconButtonObject.get(canvasElement, 'Favourite', { user: userEvent });

    await step('Starts unselected, exposed as aria-pressed="false"', async () => {
      await expect(favourite.isToggle).toBe(true);
      await expect(favourite.isPressed).toBe(false);
    });

    await step('A click selects it, reflects `selected` and fires change', async () => {
      await favourite.click();
      await expect(favourite.isPressed).toBe(true);
      await expect(favourite.host.hasAttribute('selected')).toBe(true);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenLastCalledWith(true);
    });

    await step('Enter unselects it, Space selects it again', async () => {
      await favourite.pressEnter();
      await expect(favourite.isPressed).toBe(false);
      await expect(args.onChange).toHaveBeenLastCalledWith(false);
      await favourite.pressSpace();
      await expect(favourite.isPressed).toBe(true);
      await expect(args.onChange).toHaveBeenCalledTimes(3);
    });

    await step('Setting `selected` from code changes the state without firing change', async () => {
      favourite.host.selected = false;
      await expect(favourite.isPressed).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(3);
    });

    await step('The name stays the same in both states', async () => {
      await expect(favourite.accessibleName).toBe('Favourite');
    });
  },
};

export const ToggleLight = inTheme('light', toggle);
export const ToggleDark = inTheme('dark', toggle);

// ---- Disabled ----

const disabled: Story = {
  render: ({ onClick, onChange }) => (
    <div className="sb-row">
      <kpzi-icon-button label="Delete draft" disabled onClick={onClick}>
        <kpzi-icon name="delete"></kpzi-icon>
      </kpzi-icon-button>
      <kpzi-icon-button
        variant="primary"
        label="Favourite"
        toggle
        selected
        disabled
        onClick={onClick}
        onChange={(event) => onChange(event.currentTarget.selected)}
      >
        <kpzi-icon name="favorite"></kpzi-icon>
      </kpzi-icon-button>
    </div>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const remove = KpziIconButtonObject.get(canvasElement, 'Delete draft', options);
    const favourite = KpziIconButtonObject.get(canvasElement, 'Favourite', options);

    await step('Is disabled and not focusable', async () => {
      await expect(remove.isDisabled).toBe(true);
      await expect(remove.isFocusable).toBe(false);
      await remove.focus();
      await expect(remove.isFocused).toBe(false);
    });

    await step('A click fires nothing', async () => {
      await remove.click();
      await favourite.click();
      await expect(args.onClick).not.toHaveBeenCalled();
    });

    await step('A disabled toggle keeps its state', async () => {
      await expect(favourite.isPressed).toBe(true);
      await expect(args.onChange).not.toHaveBeenCalled();
    });
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

// ---- Form submit and reset ----

function FormDemo({ onSubmit, onReset }: Pick<InteractionArgs, 'onSubmit' | 'onReset'>) {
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
        Message
        <input name="message" defaultValue="See you at 10" />
      </label>
      <div className="sb-row">
        <kpzi-icon-button
          variant="primary"
          type="submit"
          name="intent"
          value="send"
          label="Send message"
        >
          <kpzi-icon name="send"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button variant="secondary" type="reset" label="Clear message">
          <kpzi-icon name="delete"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button label="Search messages">
          <kpzi-icon name="search"></kpzi-icon>
        </kpzi-icon-button>
      </div>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-icon-button type="submit" label="Cannot send">
          <kpzi-icon name="send"></kpzi-icon>
        </kpzi-icon-button>
      </fieldset>
    </form>
  );
}

const formSubmitAndReset: Story = {
  render: ({ onSubmit, onReset }) => <FormDemo onSubmit={onSubmit} onReset={onReset} />,
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const send = KpziIconButtonObject.get(canvasElement, 'Send message', options);
    const clear = KpziIconButtonObject.get(canvasElement, 'Clear message', options);
    const search = KpziIconButtonObject.get(canvasElement, 'Search messages', options);
    const blocked = KpziIconButtonObject.get(canvasElement, 'Cannot send', options);
    const input = canvas.getByLabelText('Message');

    await step('Icon buttons are associated with their form', async () => {
      const form = canvasElement.querySelector('form');
      await expect(send.form).toBe(form);
      await expect(blocked.form).toBe(form);
    });

    await step(
      'A submit icon button submits its name and value, also on the submitter',
      async () => {
        await send.click();
        await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
        await expect(args.onSubmit).toHaveBeenLastCalledWith(
          { message: 'See you at 10', intent: 'send' },
          'send',
        );
      },
    );

    await step('Enter on a submit icon button submits too', async () => {
      await send.pressEnter();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(2));
    });

    await step('A type="button" icon button does not submit', async () => {
      await search.click();
      await pause();
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });

    await step('A reset icon button restores the form', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, 'Running late');
      await clear.click();
      await waitFor(() => expect(input).toHaveValue('See you at 10'));
      await expect(args.onReset).toHaveBeenCalledTimes(1);
    });

    await step('In a disabled fieldset it is disabled and does not submit', async () => {
      await expect(blocked.isDisabled).toBe(true);
      await blocked.click();
      await pause();
      await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    });
  },
};

export const FormSubmitAndResetLight = inTheme('light', formSubmitAndReset);
export const FormSubmitAndResetDark = inTheme('dark', formSubmitAndReset);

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
      <input type="hidden" name="message" value="See you at 10" />
      <kpzi-icon-button type="submit" name="intent" value="send" label="Send message">
        <kpzi-icon name="send"></kpzi-icon>
      </kpzi-icon-button>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const button = KpziIconButtonObject.get(canvasElement, 'Send message', { user: userEvent });
    await button.click();
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
    await expect(args.onSubmit).toHaveBeenLastCalledWith(
      { message: 'See you at 10', intent: 'send' },
      '',
    );
  },
};

export const FormActionLight = inTheme('light', formAction);
export const FormActionDark = inTheme('dark', formAction);

// ---- Label required ----

const labelRequired: Story = {
  render: () => <div className="sb-row" data-testid="slot" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const container = canvasElement.querySelector<HTMLElement>('[data-testid="slot"]')!;
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    // The unnamed button is created here and removed again, so the page never keeps an icon
    // button without a name (axe would rightly fail the story).
    const unnamed = document.createElement('kpzi-icon-button');
    try {
      await step('An icon button without `label` warns once, naming the problem', async () => {
        container.append(unnamed);
        await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
        await expect(warn).toHaveBeenCalledWith(
          expect.stringContaining('missing `label`'),
          unnamed,
        );
        await expect(KpziIconButtonObject.of(unnamed, userEvent).accessibleName).toBe('');
      });

      await step('Reconnecting the same element does not warn again', async () => {
        unnamed.remove();
        container.append(unnamed);
        await pause();
        await expect(warn).toHaveBeenCalledTimes(1);
      });

      await step('A labelled icon button does not warn', async () => {
        const named = document.createElement('kpzi-icon-button');
        named.setAttribute('label', 'Search');
        container.append(named);
        await pause();
        await expect(warn).toHaveBeenCalledTimes(1);
        await expect(KpziIconButtonObject.of(named, userEvent).accessibleName).toBe('Search');
      });

      await step('Setting `label` later names the button', async () => {
        unnamed.label = 'Close';
        await expect(KpziIconButtonObject.of(unnamed, userEvent).accessibleName).toBe('Close');
      });
    } finally {
      warn.mockRestore();
    }
  },
};

export const LabelRequiredLight = inTheme('light', labelRequired);
export const LabelRequiredDark = inTheme('dark', labelRequired);
