import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inTheme } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import './index';
import type {} from './jsx';
import { KpziSwitchObject } from './kpzi-switch.object';
import { KpziSwitch as KpziSwitchReact } from './react';

/**
 * Interaction tests for `<kpzi-switch>`. Each behaviour is exported once per theme (`inTheme`).
 * All interaction with the switch goes through `KpziSwitchObject`. Run them with
 * `npm run test-storybook`.
 */

interface InteractionArgs {
  onChange: (checked: boolean) => void;
  onInput: (checked: boolean) => void;
  onSubmit: (data: string[]) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Switch/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onChange: fn(),
    onInput: fn(),
    onSubmit: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

// ---- Semantics ----

const switchRole: Story = {
  render: () => <kpzi-switch checked>Wi-Fi</kpzi-switch>,
  play: async ({ canvasElement, userEvent, step }) => {
    const wifi = KpziSwitchObject.get(canvasElement, 'Wi-Fi', { user: userEvent });

    await step('The inner control is a native checkbox with the switch role', async () => {
      await expect(wifi.input.type).toBe('checkbox');
      await expect(wifi.role).toBe('switch');
    });

    await step('aria-checked comes from the native checked state, not an attribute', async () => {
      await expect(wifi.isChecked).toBe(true);
      await expect(wifi.ariaCheckedAttribute).toBeNull();
    });
  },
};

export const SwitchRoleLight = inTheme('light', switchRole);
export const SwitchRoleDark = inTheme('dark', switchRole);

// ---- Toggle by pointer ----

const toggleByClick: Story = {
  render: ({ onChange, onInput }) => (
    <kpzi-switch
      name="wifi"
      onChange={(event) => onChange(event.currentTarget.checked)}
      onInput={(event) => onInput(event.currentTarget.checked)}
    >
      Wi-Fi
    </kpzi-switch>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const wifi = KpziSwitchObject.get(canvasElement, 'Wi-Fi', { user: userEvent });

    await step('Clicking the track turns it on and fires input and change once', async () => {
      await expect(wifi.isChecked).toBe(false);
      await wifi.click();
      await expect(wifi.isChecked).toBe(true);
      await expect(wifi.host.checked).toBe(true);
      await expect(wifi.host.hasAttribute('checked')).toBe(true);
      await expect(args.onInput).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenLastCalledWith(true);
    });

    await step('Clicking the label text turns it off', async () => {
      await wifi.clickLabel();
      await expect(wifi.isChecked).toBe(false);
      await expect(wifi.host.checked).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
      await expect(args.onChange).toHaveBeenLastCalledWith(false);
    });
  },
};

export const ToggleByClickLight = inTheme('light', toggleByClick);
export const ToggleByClickDark = inTheme('dark', toggleByClick);

// ---- Toggle by keyboard ----

const toggleBySpace: Story = {
  render: ({ onChange }) => (
    <kpzi-switch onChange={(event) => onChange(event.currentTarget.checked)}>Bluetooth</kpzi-switch>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const bluetooth = KpziSwitchObject.get(canvasElement, 'Bluetooth', { user: userEvent });

    await step('Focus lands on the switch and shows the focus ring', async () => {
      await bluetooth.focus();
      await expect(bluetooth.isFocused).toBe(true);
      await expect(bluetooth.isFocusVisible).toBe(true);
    });

    await step('Space toggles it on and off', async () => {
      await bluetooth.pressSpace();
      await expect(bluetooth.isChecked).toBe(true);
      await bluetooth.pressSpace();
      await expect(bluetooth.isChecked).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    });

    await step('Enter does not toggle it (native checkbox behaviour)', async () => {
      await bluetooth.pressEnter();
      await expect(bluetooth.isChecked).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    });
  },
};

export const ToggleBySpaceLight = inTheme('light', toggleBySpace);
export const ToggleBySpaceDark = inTheme('dark', toggleBySpace);

// ---- Handle position, left-to-right and right-to-left ----

const handlePosition: Story = {
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="ltr">
        <kpzi-switch>Airplane mode</kpzi-switch>
      </div>
      <div dir="rtl" lang="ar">
        <kpzi-switch>وضع الطيران</kpzi-switch>
      </div>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const ltr = KpziSwitchObject.get(canvasElement, 'Airplane mode', options);
    const rtl = KpziSwitchObject.get(canvasElement, 'وضع الطيران', options);

    await step('Each switch resolves its own direction', async () => {
      await expect(ltr.direction).toBe('ltr');
      await expect(rtl.direction).toBe('rtl');
    });

    await step('Off: the handle is at the inline start (left in LTR, right in RTL)', async () => {
      await expect(ltr.handleSide).toBe('left');
      await expect(rtl.handleSide).toBe('right');
    });

    await step('The label follows the track at the inline end', async () => {
      await expect(ltr.labelSide).toBe('right');
      await expect(rtl.labelSide).toBe('left');
    });

    await step('On: the handle moves to the inline end (right in LTR, left in RTL)', async () => {
      await ltr.click();
      await rtl.click();
      await waitFor(() => expect(ltr.handleSide).toBe('right'));
      await waitFor(() => expect(rtl.handleSide).toBe('left'));
    });

    await step('Off again: back to the inline start', async () => {
      await rtl.pressSpace();
      await waitFor(() => expect(rtl.handleSide).toBe('right'));
    });
  },
};

export const HandlePositionLight = inTheme('light', handlePosition);
export const HandlePositionDark = inTheme('dark', handlePosition);

// ---- Label position ----

const labelPositionStart: Story = {
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="ltr" style={{ width: 280 }}>
        <kpzi-switch label-position="start">Dark mode</kpzi-switch>
      </div>
      <div dir="rtl" lang="ar" style={{ width: 280 }}>
        <kpzi-switch label-position="start">الوضع الداكن</kpzi-switch>
      </div>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const ltr = KpziSwitchObject.get(canvasElement, 'Dark mode', options);
    const rtl = KpziSwitchObject.get(canvasElement, 'الوضع الداكن', options);

    await step('label-position="start" puts the label before the switch', async () => {
      await expect(ltr.row.classList.contains('kpzi-switch--label-start')).toBe(true);
      await expect(ltr.labelSide).toBe('left');
      await expect(rtl.labelSide).toBe('right');
    });

    await step('The handle still starts at the inline start of the track', async () => {
      await expect(ltr.handleSide).toBe('left');
      await expect(rtl.handleSide).toBe('right');
    });
  },
};

export const LabelPositionStartLight = inTheme('light', labelPositionStart);
export const LabelPositionStartDark = inTheme('dark', labelPositionStart);

// ---- Form submission and reset ----

function FormDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(
      [...new FormData(event.currentTarget).entries()].map(
        ([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`,
      ),
    );
  };
  return (
    <form className="sb-column" onSubmit={handleSubmit}>
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-switch name="notifications" value="enabled" checked>
          Notifications
        </kpzi-switch>
        <kpzi-switch name="autoplay">Autoplay videos</kpzi-switch>
      </div>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Save settings
        </kpzi-button>
        <kpzi-button type="reset">Reset</kpzi-button>
      </div>
    </form>
  );
}

const formSubmissionAndReset: Story = {
  render: ({ onSubmit }) => <FormDemo onSubmit={onSubmit} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const notifications = KpziSwitchObject.get(canvasElement, 'Notifications', options);
    const autoplay = KpziSwitchObject.get(canvasElement, 'Autoplay videos', options);
    const form = canvasElement.querySelector('form')!;

    await step('Switches are associated with their form', async () => {
      await expect(notifications.form).toBe(form);
      await expect(autoplay.form).toBe(form);
    });

    await step('Only switches that are on submit, with their value (default "on")', async () => {
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['notifications=enabled']);

      await notifications.click();
      await autoplay.click();
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['autoplay=on']);
    });

    await step('Reset restores the initial checked attribute state', async () => {
      form.reset();
      await expect(notifications.isChecked).toBe(true);
      await expect(autoplay.isChecked).toBe(false);
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['notifications=enabled']);
    });
  },
};

export const FormSubmissionAndResetLight = inTheme('light', formSubmissionAndReset);
export const FormSubmissionAndResetDark = inTheme('dark', formSubmissionAndReset);

// ---- Disabled, including a disabled fieldset ----

const disabled: Story = {
  render: ({ onChange }) => (
    <form className="sb-column">
      <kpzi-switch
        name="own"
        checked
        disabled
        onChange={(event) => onChange(event.currentTarget.checked)}
      >
        Disabled itself
      </kpzi-switch>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-switch name="inherited" checked>
          Disabled by the fieldset
        </kpzi-switch>
      </fieldset>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const own = KpziSwitchObject.get(canvasElement, 'Disabled itself', options);
    const inherited = KpziSwitchObject.get(canvasElement, 'Disabled by the fieldset', options);
    const form = canvasElement.querySelector('form')!;

    await step('Both are disabled and not submitted', async () => {
      await expect(own.isDisabled).toBe(true);
      await expect(inherited.isDisabled).toBe(true);
      await expect(inherited.host.disabled).toBe(false);
      await expect([...new FormData(form).keys()]).toEqual([]);
    });

    await step('Clicks, Space and focus do nothing', async () => {
      await own.click();
      await inherited.clickLabel();
      await own.pressSpace();
      await expect(own.isChecked).toBe(true);
      await expect(inherited.isChecked).toBe(true);
      await expect(args.onChange).not.toHaveBeenCalled();
      await own.focus();
      await expect(own.isFocused).toBe(false);
    });

    await step('Enabling the fieldset enables its switch', async () => {
      canvasElement.querySelector('fieldset')!.disabled = false;
      await expect(inherited.isDisabled).toBe(false);
      await expect([...new FormData(form).keys()]).toEqual(['inherited']);
    });
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

// ---- Required validity ----

const requiredValidity: Story = {
  render: () => (
    <form className="sb-column">
      <kpzi-switch name="backup" required>
        Back up before updating
      </kpzi-switch>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const backup = KpziSwitchObject.get(canvasElement, 'Back up before updating', {
      user: userEvent,
    });
    const form = canvasElement.querySelector('form')!;

    await step('Off and required is valueMissing, with no visible error (#80)', async () => {
      await expect(backup.isRequired).toBe(true);
      await expect(backup.validity.valueMissing).toBe(true);
      await expect(form.checkValidity()).toBe(false);
      await expect(backup.isInvalid).toBe(false);
      await expect(backup.description).toBe('');
    });

    await step('Turning it on makes the form valid', async () => {
      await backup.click();
      await expect(backup.validity.valid).toBe(true);
      await expect(form.checkValidity()).toBe(true);
    });
  },
};

export const RequiredValidityLight = inTheme('light', requiredValidity);
export const RequiredValidityDark = inTheme('dark', requiredValidity);

// ---- Helper and error descriptions ----

function ErrorDemo() {
  const [error, setError] = useState('');
  return (
    <div className="sb-column">
      <kpzi-switch
        name="sync"
        helper="Keeps your bookmarks the same on every device."
        error={error || undefined}
      >
        Sync bookmarks
      </kpzi-switch>
      <div className="sb-row">
        <kpzi-button onClick={() => setError('Sign in to turn on sync.')}>Show error</kpzi-button>
        <kpzi-button onClick={() => setError('')}>Clear error</kpzi-button>
      </div>
    </div>
  );
}

const errorDescription: Story = {
  render: () => <ErrorDemo />,
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const sync = KpziSwitchObject.get(canvasElement, 'Sync bookmarks', options);
    const show = KpziButtonObject.get(canvasElement, 'Show error', options);
    const clear = KpziButtonObject.get(canvasElement, 'Clear error', options);

    await step('The helper text describes the switch', async () => {
      await expect(sync.description).toBe('Keeps your bookmarks the same on every device.');
      await expect(sync.isInvalid).toBe(false);
      await expect(sync.validity.valid).toBe(true);
    });

    await step('An error replaces the helper, sets aria-invalid and customError', async () => {
      await show.click();
      await expect(sync.description).toBe('Sign in to turn on sync.');
      await expect(sync.isInvalid).toBe(true);
      await expect(sync.validity.customError).toBe(true);
      await expect(sync.validationMessage).toBe('Sign in to turn on sync.');
    });

    await step('Clearing the error brings the helper back', async () => {
      await clear.click();
      await expect(sync.description).toBe('Keeps your bookmarks the same on every device.');
      await expect(sync.isInvalid).toBe(false);
      await expect(sync.validity.valid).toBe(true);
    });
  },
};

export const ErrorDescriptionLight = inTheme('light', errorDescription);
export const ErrorDescriptionDark = inTheme('dark', errorDescription);

// ---- Accessible name override ----

const accessibleNameOverride: Story = {
  render: () => <kpzi-switch label="Enable rule Archive newsletters">Enable</kpzi-switch>,
  play: async ({ canvasElement, userEvent }) => {
    const rule = KpziSwitchObject.get(canvasElement, 'Enable rule Archive newsletters', {
      user: userEvent,
    });
    await expect(rule.text).toBe('Enable');
    await expect(rule.input.getAttribute('aria-label')).toBe('Enable rule Archive newsletters');
  },
};

export const AccessibleNameOverrideLight = inTheme('light', accessibleNameOverride);
export const AccessibleNameOverrideDark = inTheme('dark', accessibleNameOverride);

// ---- React adapter: controlled ----

function ReactControlled({ onChange }: Pick<InteractionArgs, 'onChange'>) {
  const [checked, setChecked] = useState(false);
  return (
    <div className="sb-column">
      <KpziSwitchReact
        checked={checked}
        onChange={(event) => {
          onChange(event.currentTarget.checked);
          setChecked(event.currentTarget.checked);
        }}
      >
        Location services
      </KpziSwitchReact>
      <output>{checked ? 'Location on' : 'Location off'}</output>
    </div>
  );
}

const reactControlled: Story = {
  render: ({ onChange }) => <ReactControlled onChange={onChange} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const location = KpziSwitchObject.get(canvasElement, 'Location services', {
      user: userEvent,
    });
    await location.click();
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith(true);
    await expect(await canvas.findByText('Location on')).toBeTruthy();
    await expect(location.isChecked).toBe(true);
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
