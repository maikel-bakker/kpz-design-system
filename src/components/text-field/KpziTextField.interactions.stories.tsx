import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import type { Mock } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import '../icon/index';
import type {} from '../icon/jsx';
import '../../icons/search';
import './index';
import type {} from './jsx';
import { KpziTextFieldObject } from './kpzi-text-field.object';
import { KpziTextField as KpziTextFieldReact } from './react';

/**
 * Interaction tests for `<kpzi-text-field>`. Each behaviour is exported once per theme
 * (`inTheme`). All interaction with the text field goes through `KpziTextFieldObject`. Run them
 * with `npm run test-storybook`.
 */

interface InteractionArgs {
  onInput: (value: string) => void;
  onChange: (value: string) => void;
  onSubmit: (data: string[]) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Text field/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onInput: fn(),
    onChange: fn(),
    onSubmit: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

const entries = (form: HTMLFormElement) =>
  [...new FormData(form).entries()].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`);

// ---- Type and read the value ----

const typeAndRead: Story = {
  render: ({ onInput, onChange }) => (
    <kpzi-text-field
      label="Full name"
      name="name"
      onInput={(event) => onInput(event.currentTarget.value)}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const field = KpziTextFieldObject.get(canvasElement, 'Full name', { user: userEvent });

    await step('Typing updates the value property and fires input once per key', async () => {
      await field.type('Ada');
      await expect(field.value).toBe('Ada');
      await expect(field.host.value).toBe('Ada');
      await expect(args.onInput).toHaveBeenCalledTimes(3);
      await expect(args.onInput).toHaveBeenLastCalledWith('Ada');
      await expect(args.onChange).not.toHaveBeenCalled();
    });

    await step('Typing does not write the value attribute', async () => {
      await expect(field.host.hasAttribute('value')).toBe(false);
    });

    await step('Committing the edit fires change once from the host, with the value', async () => {
      await field.commit();
      await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('Ada');
    });

    await step('Setting the property or attribute from code fires no events', async () => {
      field.host.value = 'Grace Hopper';
      await expect(field.value).toBe('Grace Hopper');
      field.host.setAttribute('value', 'Katherine Johnson');
      await expect(field.value).toBe('Katherine Johnson');
      await expect(args.onInput).toHaveBeenCalledTimes(3);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
  },
};

export const TypeAndReadLight = inTheme('light', typeAndRead);
export const TypeAndReadDark = inTheme('dark', typeAndRead);

// ---- Label, focus and name ----

const labelFocusesInput: Story = {
  render: () => <kpzi-text-field label="Email" type="email" required />,
  play: async ({ canvasElement, userEvent, step }) => {
    const field = KpziTextFieldObject.get(canvasElement, 'Email', { user: userEvent });

    await step('The label names the input; the required asterisk is not in the name', async () => {
      await expect(field.accessibleName).toBe('Email');
      await expect(field.showsRequiredMarker).toBe(true);
      await expect(field.inputType).toBe('email');
    });

    await step('Clicking the label focuses the input', async () => {
      await field.clickLabel();
      await expect(field.isFocused).toBe(true);
    });

    await step('Keyboard focus lands on the input and shows the focus outline', async () => {
      await field.blur();
      await field.focus();
      await expect(field.isFocused).toBe(true);
      await expect(field.isFocusVisible).toBe(true);
      // Rendered output; waitFor rides out the outline's colour transition.
      const focusOutline = tokenColor(field.host, '--kpzi-text-field-outline-focus');
      await waitFor(() => expect(field.outlineColor).toBe(focusOutline));
    });
  },
};

export const LabelFocusesInputLight = inTheme('light', labelFocusesInput);
export const LabelFocusesInputDark = inTheme('dark', labelFocusesInput);

// ---- Form submission, Enter and reset ----

function FormDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(entries(event.currentTarget));
  };
  return (
    <form className="sb-column" style={{ width: 'min(100%, 360px)' }} onSubmit={handleSubmit}>
      <kpzi-text-field label="Full name" name="name" value="Ada Lovelace" />
      <kpzi-text-field label="Email" name="email" type="email" />
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Save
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
    const name = KpziTextFieldObject.get(canvasElement, 'Full name', options);
    const email = KpziTextFieldObject.get(canvasElement, 'Email', options);
    const save = KpziButtonObject.get(canvasElement, 'Save', options);
    const form = canvasElement.querySelector('form')!;

    await step('Fields are associated with their form and submit name=value', async () => {
      await expect(name.form).toBe(form);
      await save.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['name=Ada Lovelace', 'email=']);
    });

    await step('Typed values are submitted', async () => {
      await name.clear();
      await name.type('Grace Hopper');
      await email.type('grace@example.com');
      await save.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith([
        'name=Grace Hopper',
        'email=grace@example.com',
      ]);
    });

    await step('Reset restores the initial value attribute', async () => {
      form.reset();
      await expect(name.value).toBe('Ada Lovelace');
      await expect(email.value).toBe('');
      await save.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['name=Ada Lovelace', 'email=']);
    });
  },
};

export const FormSubmissionAndResetLight = inTheme('light', formSubmissionAndReset);
export const FormSubmissionAndResetDark = inTheme('dark', formSubmissionAndReset);

// ---- Implicit submission: Enter ----

interface SubmitRecord {
  form: string;
  submitter: string;
  data: string[];
}

function ImplicitSubmissionDemo({ onSubmit }: { onSubmit: (record: SubmitRecord) => void }) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    onSubmit({
      form: event.currentTarget.getAttribute('aria-label') ?? '',
      submitter: submitter?.value ?? '',
      data: entries(event.currentTarget),
    });
  };
  return (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <form aria-label="Native button" className="sb-column" onSubmit={handleSubmit}>
        <kpzi-text-field label="Search the docs" name="q" type="search" />
        <button
          className="kpzi-button kpzi-button--primary"
          type="submit"
          name="action"
          value="search"
        >
          Search
        </button>
      </form>
      <form aria-label="KPZI button" className="sb-column" onSubmit={handleSubmit}>
        <KpziTextFieldReact label="Coupon" name="coupon" />
        <kpzi-button variant="primary" type="submit" value="apply">
          Apply
        </kpzi-button>
      </form>
      <form aria-label="No button" onSubmit={handleSubmit}>
        <kpzi-text-field label="Quick note" name="note" />
      </form>
      <form aria-label="Disabled button" className="sb-column" onSubmit={handleSubmit}>
        <kpzi-text-field label="Nickname" name="nickname" />
        <button className="kpzi-button kpzi-button--primary" type="submit" disabled>
          Save nickname
        </button>
      </form>
    </div>
  );
}

const implicitSubmission: Story = {
  render: ({ onSubmit }) => (
    <ImplicitSubmissionDemo onSubmit={(record) => onSubmit([JSON.stringify(record)])} />
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const last = (): SubmitRecord => {
      const [data] = (args.onSubmit as Mock<InteractionArgs['onSubmit']>).mock.lastCall ?? [[]];
      return JSON.parse(data[0] ?? '{}') as SubmitRecord;
    };

    await step('Enter submits with the native default button as submitter', async () => {
      const search = KpziTextFieldObject.get(canvasElement, 'Search the docs', options);
      await search.type('tokens');
      await search.pressEnter();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
      await expect(search.isFocused).toBe(true);
      await expect(last()).toEqual({
        form: 'Native button',
        submitter: 'search',
        data: ['q=tokens'],
      });
    });

    await step('Enter submits a form whose default button is a kpzi-button', async () => {
      const coupon = KpziTextFieldObject.get(canvasElement, 'Coupon', options);
      await coupon.type('SPRING');
      await coupon.pressEnter();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(2));
      await expect(coupon.isFocused).toBe(true);
      await expect(last().form).toBe('KPZI button');
      await expect(last().submitter).toBe('apply');
      await expect(last().data).toEqual(['coupon=SPRING']);
    });

    await step('Enter submits a form without a submit button', async () => {
      const note = KpziTextFieldObject.get(canvasElement, 'Quick note', options);
      await note.type('Call back');
      await note.pressEnter();
      await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(3));
      await expect(note.isFocused).toBe(true);
      await expect(last()).toEqual({ form: 'No button', submitter: '', data: ['note=Call back'] });
    });

    await step('Shift+Enter and a disabled default button do not submit', async () => {
      const note = KpziTextFieldObject.get(canvasElement, 'Quick note', options);
      await note.focus();
      await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
      await expect(note.isFocused).toBe(true);
      const nickname = KpziTextFieldObject.get(canvasElement, 'Nickname', options);
      await nickname.type('Ada');
      await nickname.pressEnter();
      await expect(nickname.isFocused).toBe(true);
      await expect(args.onSubmit).toHaveBeenCalledTimes(3);
    });
  },
};

export const ImplicitSubmissionLight = inTheme('light', implicitSubmission);
export const ImplicitSubmissionDark = inTheme('dark', implicitSubmission);

// ---- Required and native constraints ----

const constraintValidity: Story = {
  render: () => (
    <form className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-text-field label="Email" name="email" type="email" required />
      <kpzi-text-field label="Postcode" name="postcode" minlength="4" pattern="[0-9]{4}[A-Z]{2}" />
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const email = KpziTextFieldObject.get(canvasElement, 'Email', options);
    const postcode = KpziTextFieldObject.get(canvasElement, 'Postcode', options);
    const form = canvasElement.querySelector('form')!;

    await step('Empty and required is valueMissing, with no visible error (#80)', async () => {
      await expect(email.isRequired).toBe(true);
      await expect(email.validity.valueMissing).toBe(true);
      await expect(email.validationMessage).not.toBe('');
      await expect(form.checkValidity()).toBe(false);
      await expect(email.isInvalid).toBe(false);
      await expect(email.description).toBe('');
    });

    await step('A malformed email is typeMismatch; a valid one is valid', async () => {
      await email.type('ada');
      await expect(email.validity.typeMismatch).toBe(true);
      await email.type('@example.com');
      await expect(email.validity.valid).toBe(true);
    });

    // `tooShort` is only set after a trusted user edit, which user-event cannot produce: the
    // minlength attribute reaching the input is checked instead.
    await step('pattern is checked; minlength reaches the input', async () => {
      await expect(postcode.input.minLength).toBe(4);
      await postcode.type('1234ab');
      await expect(postcode.validity.patternMismatch).toBe(true);
      await postcode.clear();
      await postcode.type('1234AB');
      await expect(postcode.value).toBe('1234AB');
      await expect(postcode.validity.valid).toBe(true);
      await expect(form.checkValidity()).toBe(true);
    });
  },
};

export const ConstraintValidityLight = inTheme('light', constraintValidity);
export const ConstraintValidityDark = inTheme('dark', constraintValidity);

// ---- Helper and error descriptions ----

function ErrorDemo() {
  const [error, setError] = useState('');
  return (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-text-field
        label="Email"
        type="email"
        helper="We send the receipt to this address."
        error={error || undefined}
      />
      <div className="sb-row">
        <kpzi-button onClick={() => setError('Enter an email address, like name@example.com.')}>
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
    const email = KpziTextFieldObject.get(canvasElement, 'Email', options);
    const show = KpziButtonObject.get(canvasElement, 'Show error', options);
    const clear = KpziButtonObject.get(canvasElement, 'Clear error', options);

    await step('The helper text describes the input', async () => {
      await expect(email.description).toBe('We send the receipt to this address.');
      await expect(email.isInvalid).toBe(false);
      await expect(email.validity.valid).toBe(true);
    });

    await step('An error replaces the helper, sets aria-invalid and customError', async () => {
      await show.click();
      await expect(email.description).toBe('Enter an email address, like name@example.com.');
      await expect(email.isInvalid).toBe(true);
      await expect(email.validity.customError).toBe(true);
      await expect(email.validationMessage).toBe('Enter an email address, like name@example.com.');
    });

    await step('Clearing the error brings the helper back', async () => {
      await clear.click();
      await expect(email.description).toBe('We send the receipt to this address.');
      await expect(email.isInvalid).toBe(false);
      await expect(email.validity.valid).toBe(true);
    });
  },
};

export const ErrorDescriptionLight = inTheme('light', errorDescription);
export const ErrorDescriptionDark = inTheme('dark', errorDescription);

// ---- Disabled and read-only ----

const disabledAndReadonly: Story = {
  render: ({ onInput }) => (
    <form className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-text-field
        label="Disabled"
        name="disabled"
        value="Cannot change"
        disabled
        onInput={(event) => onInput(event.currentTarget.value)}
      />
      <kpzi-text-field
        label="Read-only"
        name="readonly"
        value="KPZI-2048"
        readonly
        onInput={(event) => onInput(event.currentTarget.value)}
      />
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-text-field label="In the fieldset" name="inherited" value="Inherited" />
      </fieldset>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const disabled = KpziTextFieldObject.get(canvasElement, 'Disabled', options);
    const readonly = KpziTextFieldObject.get(canvasElement, 'Read-only', options);
    const inherited = KpziTextFieldObject.get(canvasElement, 'In the fieldset', options);
    const form = canvasElement.querySelector('form')!;

    await step('Disabled fields are not focusable, editable or submitted', async () => {
      await expect(disabled.isDisabled).toBe(true);
      await expect(inherited.isDisabled).toBe(true);
      await expect(inherited.host.disabled).toBe(false);
      await disabled.type('x');
      await expect(disabled.value).toBe('Cannot change');
      await disabled.focus();
      await expect(disabled.isFocused).toBe(false);
      await expect(entries(form)).toEqual(['readonly=KPZI-2048']);
    });

    await step('Read-only is focusable and submitted, but typing does not change it', async () => {
      await expect(readonly.isReadOnly).toBe(true);
      await readonly.focus();
      await expect(readonly.isFocused).toBe(true);
      await readonly.type('9');
      await expect(readonly.value).toBe('KPZI-2048');
      await expect(args.onInput).not.toHaveBeenCalled();
      await expect(readonly.validity.valid).toBe(true);
    });

    await step('Enabling the fieldset enables its field', async () => {
      canvasElement.querySelector('fieldset')!.disabled = false;
      await expect(inherited.isDisabled).toBe(false);
      await expect(entries(form)).toEqual(['readonly=KPZI-2048', 'inherited=Inherited']);
    });
  },
};

export const DisabledAndReadonlyLight = inTheme('light', disabledAndReadonly);
export const DisabledAndReadonlyDark = inTheme('dark', disabledAndReadonly);

// ---- Selection API and icons ----

const selectionAndIcons: Story = {
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-text-field label="Coupon code" value="SPRING-2026" />
      <kpzi-text-field label="Search the docs" type="search">
        {/* A label on a decorative slot icon is a misuse: the field must still hide it. */}
        <kpzi-icon slot="leading" name="search" size="sm" label="Search icon" />
      </kpzi-text-field>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const coupon = KpziTextFieldObject.get(canvasElement, 'Coupon code', options);
    const search = KpziTextFieldObject.get(canvasElement, 'Search the docs', options);

    await step('select() and setSelectionRange() select the text', async () => {
      await coupon.focus();
      coupon.host.select();
      await expect(coupon.selection).toEqual([0, 11]);
      coupon.host.setSelectionRange(0, 6);
      await expect(coupon.selection).toEqual([0, 6]);
    });

    await step('Only filled icon slots are shown', async () => {
      await expect(coupon.icons).toEqual([]);
      await expect(search.icons).toEqual(['leading']);
      await expect(search.accessibleName).toBe('Search the docs');
    });

    await step('Icons are hidden from assistive technology, even with a label', async () => {
      await expect(search.iconsHiddenFromAssistiveTech).toEqual(['leading', 'trailing']);
    });
  },
};

export const SelectionAndIconsLight = inTheme('light', selectionAndIcons);
export const SelectionAndIconsDark = inTheme('dark', selectionAndIcons);

// ---- React adapter: controlled ----

function ReactControlled({ onInput }: Pick<InteractionArgs, 'onInput'>) {
  const [code, setCode] = useState('');
  return (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <KpziTextFieldReact
        label="Verification code"
        inputmode="numeric"
        helper="Digits only."
        value={code}
        onInput={(event) => {
          onInput(event.currentTarget.value);
          // Controlled: keep digits only, at most 6.
          setCode(event.currentTarget.value.replace(/\D/g, '').slice(0, 6));
        }}
      />
      <output>{code ? `Code: ${code}` : 'No code yet'}</output>
      <kpzi-button onClick={() => setCode('')}>Clear code</kpzi-button>
    </div>
  );
}

const reactControlled: Story = {
  render: ({ onInput }) => <ReactControlled onInput={onInput} />,
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const field = KpziTextFieldObject.get(canvasElement, 'Verification code', options);

    await step('React state follows typing', async () => {
      await field.type('12');
      await expect(args.onInput).toHaveBeenLastCalledWith('12');
      await expect(await canvas.findByText('Code: 12')).toBeTruthy();
    });

    await step('React can reject input: letters are removed', async () => {
      await field.type('a3');
      await expect(field.value).toBe('123');
      await expect(await canvas.findByText('Code: 123')).toBeTruthy();
    });

    await step('Setting state from outside updates the field', async () => {
      await KpziButtonObject.get(canvasElement, 'Clear code', options).click();
      await expect(await canvas.findByText('No code yet')).toBeTruthy();
      await expect(field.value).toBe('');
    });
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
