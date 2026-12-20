import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import './index';
import type {} from './jsx';
import { KpziCheckboxObject } from './kpzi-checkbox.object';
import { KpziCheckbox as KpziCheckboxReact } from './react';

/**
 * Interaction tests for `<kpzi-checkbox>`. Each behaviour is exported once per theme (`inTheme`).
 * All interaction with the checkbox goes through `KpziCheckboxObject`. Run them with
 * `npm run test-storybook`.
 */

interface InteractionArgs {
  onChange: (checked: boolean) => void;
  onInput: (checked: boolean) => void;
  onSubmit: (data: string[]) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Checkbox/Interaction tests',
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

// ---- Toggle by pointer ----

const toggleByClick: Story = {
  render: ({ onChange, onInput }) => (
    <kpzi-checkbox
      name="updates"
      onChange={(event) => onChange(event.currentTarget.checked)}
      onInput={(event) => onInput(event.currentTarget.checked)}
    >
      Email me about new features
    </kpzi-checkbox>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const box = KpziCheckboxObject.get(canvasElement, 'Email me about new features', {
      user: userEvent,
    });

    await step('Clicking the box checks it and fires input and change once', async () => {
      await expect(box.isChecked).toBe(false);
      await box.click();
      await expect(box.isChecked).toBe(true);
      await expect(box.host.checked).toBe(true);
      await expect(box.host.hasAttribute('checked')).toBe(true);
      await expect(args.onInput).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenLastCalledWith(true);
    });

    await step('The checked box is filled with the selected colour', async () => {
      // Rendered output; waitFor rides out the fill's colour transition.
      const selected = tokenColor(box.host, '--kpzi-checkbox-selected');
      await waitFor(() => expect(box.boxColor).toBe(selected));
    });

    await step('Clicking the label text unchecks it', async () => {
      await box.clickLabel();
      await expect(box.isChecked).toBe(false);
      const empty = tokenColor(box.host, '--kpzi-color-transparent');
      await waitFor(() => expect(box.boxColor).toBe(empty));
      await expect(box.host.checked).toBe(false);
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
    <kpzi-checkbox onChange={(event) => onChange(event.currentTarget.checked)}>
      Remember me
    </kpzi-checkbox>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const box = KpziCheckboxObject.get(canvasElement, 'Remember me', { user: userEvent });

    await step('Focus lands on the box and shows the focus ring', async () => {
      await box.focus();
      await expect(box.isFocused).toBe(true);
      await expect(box.isFocusVisible).toBe(true);
    });

    await step('Space toggles it on and off', async () => {
      await box.pressSpace();
      await expect(box.isChecked).toBe(true);
      await box.pressSpace();
      await expect(box.isChecked).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    });
  },
};

export const ToggleBySpaceLight = inTheme('light', toggleBySpace);
export const ToggleBySpaceDark = inTheme('dark', toggleBySpace);

// ---- Indeterminate ----

const indeterminateClearedOnToggle: Story = {
  render: () => <kpzi-checkbox indeterminate>All toppings</kpzi-checkbox>,
  play: async ({ canvasElement, userEvent, step }) => {
    const box = KpziCheckboxObject.get(canvasElement, 'All toppings', { user: userEvent });

    await step('Starts indeterminate and unchecked', async () => {
      await expect(box.isIndeterminate).toBe(true);
      await expect(box.isChecked).toBe(false);
    });

    await step('Toggling clears indeterminate and checks the box', async () => {
      await box.click();
      await expect(box.isIndeterminate).toBe(false);
      await expect(box.host.indeterminate).toBe(false);
      await expect(box.host.hasAttribute('indeterminate')).toBe(false);
      await expect(box.isChecked).toBe(true);
    });

    await step('Setting the property again shows the mixed state', async () => {
      box.host.indeterminate = true;
      await expect(box.isIndeterminate).toBe(true);
    });
  },
};

export const IndeterminateClearedOnToggleLight = inTheme('light', indeterminateClearedOnToggle);
export const IndeterminateClearedOnToggleDark = inTheme('dark', indeterminateClearedOnToggle);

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
        <kpzi-checkbox name="updates" value="yes" checked>
          Email me about new features
        </kpzi-checkbox>
        <kpzi-checkbox name="digest">Send me the monthly digest</kpzi-checkbox>
      </div>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Save preferences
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
    const updates = KpziCheckboxObject.get(canvasElement, 'Email me about new features', options);
    const digest = KpziCheckboxObject.get(canvasElement, 'Send me the monthly digest', options);
    const form = canvasElement.querySelector('form')!;

    await step('Checkboxes are associated with their form', async () => {
      await expect(updates.form).toBe(form);
      await expect(digest.form).toBe(form);
    });

    await step('Only checked boxes submit, with their value (default "on")', async () => {
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['updates=yes']);

      await updates.click();
      await digest.click();
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['digest=on']);
    });

    await step('Reset restores the initial checked attribute state', async () => {
      form.reset();
      await expect(updates.isChecked).toBe(true);
      await expect(digest.isChecked).toBe(false);
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['updates=yes']);
    });
  },
};

export const FormSubmissionAndResetLight = inTheme('light', formSubmissionAndReset);
export const FormSubmissionAndResetDark = inTheme('dark', formSubmissionAndReset);

// ---- Disabled, including a disabled fieldset ----

const disabled: Story = {
  render: ({ onChange }) => (
    <form className="sb-column">
      <kpzi-checkbox
        name="own"
        checked
        disabled
        onChange={(event) => onChange(event.currentTarget.checked)}
      >
        Disabled itself
      </kpzi-checkbox>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-checkbox name="inherited" checked>
          Disabled by the fieldset
        </kpzi-checkbox>
      </fieldset>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const own = KpziCheckboxObject.get(canvasElement, 'Disabled itself', options);
    const inherited = KpziCheckboxObject.get(canvasElement, 'Disabled by the fieldset', options);
    const form = canvasElement.querySelector('form')!;

    await step('Both are disabled and not submitted', async () => {
      await expect(own.isDisabled).toBe(true);
      await expect(inherited.isDisabled).toBe(true);
      await expect(inherited.host.disabled).toBe(false);
      await expect([...new FormData(form).keys()]).toEqual([]);
    });

    await step('Clicks and focus do nothing', async () => {
      await own.click();
      await inherited.clickLabel();
      await expect(own.isChecked).toBe(true);
      await expect(inherited.isChecked).toBe(true);
      await expect(args.onChange).not.toHaveBeenCalled();
      await own.focus();
      await expect(own.isFocused).toBe(false);
    });

    await step('Enabling the fieldset enables its checkbox', async () => {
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
      <kpzi-checkbox name="terms" required>
        I accept the terms and conditions
      </kpzi-checkbox>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const terms = KpziCheckboxObject.get(canvasElement, 'I accept the terms and conditions', {
      user: userEvent,
    });
    const form = canvasElement.querySelector('form')!;

    await step('Unchecked and required is valueMissing, with no visible error (#80)', async () => {
      await expect(terms.isRequired).toBe(true);
      await expect(terms.validity.valueMissing).toBe(true);
      await expect(terms.validationMessage).not.toBe('');
      await expect(form.checkValidity()).toBe(false);
      await expect(terms.isInvalid).toBe(false);
      await expect(terms.description).toBe('');
    });

    await step('Checking it makes the form valid', async () => {
      await terms.click();
      await expect(terms.validity.valid).toBe(true);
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
      <kpzi-checkbox
        name="terms"
        helper="You can read them before you continue."
        error={error || undefined}
      >
        I accept the terms and conditions
      </kpzi-checkbox>
      <div className="sb-row">
        <kpzi-button
          onClick={() => setError('Accept the terms and conditions to create your account.')}
        >
          Show error
        </kpzi-button>
        <kpzi-button onClick={() => setError('')}>Clear error</kpzi-button>
      </div>
    </div>
  );
}

const errorDescription: Story = {
  render: () => <ErrorDemo />,
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const terms = KpziCheckboxObject.get(
      canvasElement,
      'I accept the terms and conditions',
      options,
    );
    const show = KpziButtonObject.get(canvasElement, 'Show error', options);
    const clear = KpziButtonObject.get(canvasElement, 'Clear error', options);

    await step('The helper text describes the checkbox', async () => {
      await expect(terms.description).toBe('You can read them before you continue.');
      await expect(terms.isInvalid).toBe(false);
      await expect(terms.validity.valid).toBe(true);
    });

    await step('An error replaces the helper, sets aria-invalid and customError', async () => {
      await show.click();
      await expect(terms.description).toBe(
        'Accept the terms and conditions to create your account.',
      );
      await expect(terms.isInvalid).toBe(true);
      await expect(terms.validity.customError).toBe(true);
      await expect(terms.validationMessage).toBe(
        'Accept the terms and conditions to create your account.',
      );
    });

    await step('Clearing the error brings the helper back', async () => {
      await clear.click();
      await expect(terms.description).toBe('You can read them before you continue.');
      await expect(terms.isInvalid).toBe(false);
      await expect(terms.validity.valid).toBe(true);
    });
  },
};

export const ErrorDescriptionLight = inTheme('light', errorDescription);
export const ErrorDescriptionDark = inTheme('dark', errorDescription);

// ---- Accessible name override ----

const accessibleNameOverride: Story = {
  render: () => <kpzi-checkbox label="Select invoice INV-1042">Select</kpzi-checkbox>,
  play: async ({ canvasElement, userEvent }) => {
    const box = KpziCheckboxObject.get(canvasElement, 'Select invoice INV-1042', {
      user: userEvent,
    });
    await expect(box.text).toBe('Select');
    await expect(box.input.getAttribute('aria-label')).toBe('Select invoice INV-1042');
  },
};

export const AccessibleNameOverrideLight = inTheme('light', accessibleNameOverride);
export const AccessibleNameOverrideDark = inTheme('dark', accessibleNameOverride);

// ---- React adapter: controlled ----

function ReactControlled({ onChange }: Pick<InteractionArgs, 'onChange'>) {
  const [checked, setChecked] = useState(false);
  return (
    <div className="sb-column">
      <KpziCheckboxReact
        checked={checked}
        onChange={(event) => {
          onChange(event.currentTarget.checked);
          setChecked(event.currentTarget.checked);
        }}
      >
        Email me about new features
      </KpziCheckboxReact>
      <output>{checked ? 'Subscribed' : 'Not subscribed'}</output>
    </div>
  );
}

const reactControlled: Story = {
  render: ({ onChange }) => <ReactControlled onChange={onChange} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const box = KpziCheckboxObject.get(canvasElement, 'Email me about new features', {
      user: userEvent,
    });
    await box.click();
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith(true);
    await expect(await canvas.findByText('Subscribed')).toBeTruthy();
    await expect(box.isChecked).toBe(true);
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
