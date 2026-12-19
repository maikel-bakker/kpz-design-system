import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { inTheme } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import '../text-field/index';
import type {} from '../text-field/jsx';
import { KpziTextFieldObject } from '../text-field/kpzi-text-field.object';
import './index';
import type {} from './jsx';
import { KpziTextareaObject } from './kpzi-textarea.object';
import { KpziTextarea as KpziTextareaReact } from './react';

/**
 * Interaction tests for `<kpzi-textarea>`. Each behaviour is exported once per theme (`inTheme`).
 * All interaction with the textarea goes through `KpziTextareaObject`. Run them with
 * `npm run test-storybook`.
 */

interface InteractionArgs {
  onInput: (value: string) => void;
  onChange: (value: string) => void;
  onSubmit: (data: string[]) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Textarea/Interaction tests',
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

const column = { width: 'min(100%, 400px)' };

// ---- Type a multi-line value ----

const typeMultiLine: Story = {
  render: ({ onInput, onChange }) => (
    <kpzi-textarea
      label="Message"
      name="message"
      onInput={(event) => onInput(event.currentTarget.value)}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const message = KpziTextareaObject.get(canvasElement, 'Message', { user: userEvent });

    await step('Typing with Enter gives a multi-line value and one input per key', async () => {
      await message.type('Hi{Enter}there');
      await expect(message.value).toBe('Hi\nthere');
      await expect(message.host.value).toBe('Hi\nthere');
      await expect(args.onInput).toHaveBeenCalledTimes(8);
      await expect(args.onInput).toHaveBeenLastCalledWith('Hi\nthere');
      await expect(args.onChange).not.toHaveBeenCalled();
    });

    await step('Typing does not write the value attribute', async () => {
      await expect(message.host.hasAttribute('value')).toBe(false);
    });

    await step('Committing the edit fires change once from the host, with the value', async () => {
      await message.commit();
      await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('Hi\nthere');
    });

    await step('Setting the property or attribute from code fires no events', async () => {
      message.host.value = 'First line\nSecond line';
      await expect(message.value).toBe('First line\nSecond line');
      message.host.setAttribute('value', 'From the attribute');
      await expect(message.value).toBe('From the attribute');
      await expect(args.onInput).toHaveBeenCalledTimes(8);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
  },
};

export const TypeMultiLineLight = inTheme('light', typeMultiLine);
export const TypeMultiLineDark = inTheme('dark', typeMultiLine);

// ---- Enter adds a line and never submits ----

function EnterDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(entries(event.currentTarget));
  };
  return (
    <form className="sb-column" style={column} onSubmit={handleSubmit}>
      <kpzi-textarea label="Feedback" name="feedback" />
      <div className="sb-row">
        <button className="kpzi-button kpzi-button--primary" type="submit">
          Send
        </button>
      </div>
    </form>
  );
}

const enterAddsLine: Story = {
  render: ({ onSubmit }) => <EnterDemo onSubmit={onSubmit} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const feedback = KpziTextareaObject.get(canvasElement, 'Feedback', { user: userEvent });

    await step('Enter inserts a line break and does not submit the form', async () => {
      await feedback.type('Great');
      await feedback.pressEnter();
      await feedback.type('Thanks');
      await expect(feedback.value).toBe('Great\nThanks');
      await expect(args.onSubmit).not.toHaveBeenCalled();
    });

    await step('Shift+Enter adds a line too and does not submit', async () => {
      await feedback.focus();
      await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
      await expect(feedback.value).toBe('Great\nThanks\n');
      await expect(args.onSubmit).not.toHaveBeenCalled();
    });

    await step('The submit button submits the multi-line value', async () => {
      await userEvent.click(canvasElement.querySelector('button')!);
      await expect(args.onSubmit).toHaveBeenCalledExactlyOnceWith(['feedback=Great\nThanks\n']);
    });
  },
};

export const EnterAddsLineLight = inTheme('light', enterAddsLine);
export const EnterAddsLineDark = inTheme('dark', enterAddsLine);

// ---- Label, focus and name ----

const labelFocusesTextarea: Story = {
  render: () => <kpzi-textarea label="Delivery instructions" required spellCheck="false" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const field = KpziTextareaObject.get(canvasElement, 'Delivery instructions', {
      user: userEvent,
    });

    await step('The label names the textarea; the asterisk is not in the name', async () => {
      await expect(field.accessibleName).toBe('Delivery instructions');
      await expect(field.showsRequiredMarker).toBe(true);
    });

    await step('Clicking the label focuses the textarea', async () => {
      await field.clickLabel();
      await expect(field.isFocused).toBe(true);
      await expect(field.isTextareaFocused).toBe(true);
    });

    await step('Keyboard focus lands on the textarea and shows the focus outline', async () => {
      await field.blur();
      await field.focus();
      await expect(field.isTextareaFocused).toBe(true);
      await expect(field.isFocusVisible).toBe(true);
    });

    await step('The host spellcheck attribute is forwarded to the textarea', async () => {
      await expect(field.spellcheck).toBe('false');
      field.host.removeAttribute('spellcheck');
      await expect(field.spellcheck).toBeNull();
    });
  },
};

export const LabelFocusesTextareaLight = inTheme('light', labelFocusesTextarea);
export const LabelFocusesTextareaDark = inTheme('dark', labelFocusesTextarea);

// ---- Form value and reset, next to a text field ----

function FormDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(entries(event.currentTarget));
  };
  return (
    <form className="sb-column" style={column} onSubmit={handleSubmit}>
      <kpzi-text-field label="Subject" name="subject" value="Order KPZI-2048" />
      <kpzi-textarea label="Message" name="message" value={'Hello,\nThe mug is chipped.'} />
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Send
        </kpzi-button>
        <kpzi-button type="reset">Reset</kpzi-button>
      </div>
    </form>
  );
}

const formValueAndReset: Story = {
  render: ({ onSubmit }) => <FormDemo onSubmit={onSubmit} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const subject = KpziTextFieldObject.get(canvasElement, 'Subject', options);
    const message = KpziTextareaObject.get(canvasElement, 'Message', options);
    const send = KpziButtonObject.get(canvasElement, 'Send', options);
    const reset = KpziButtonObject.get(canvasElement, 'Reset', options);
    const form = canvasElement.querySelector('form')!;

    await step('The textarea is associated with the form and submits name=value', async () => {
      await expect(message.form).toBe(form);
      await send.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith([
        'subject=Order KPZI-2048',
        'message=Hello,\nThe mug is chipped.',
      ]);
    });

    await step('Typed values are submitted, line breaks included', async () => {
      await message.clear();
      await message.type('Hi{Enter}{Enter}Please send a new mug.');
      await subject.type(' (mug)');
      await send.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith([
        'subject=Order KPZI-2048 (mug)',
        'message=Hi\n\nPlease send a new mug.',
      ]);
    });

    await step('Reset restores the initial value attribute', async () => {
      await reset.click();
      await expect(message.value).toBe('Hello,\nThe mug is chipped.');
      await expect(subject.value).toBe('Order KPZI-2048');
    });

    await step('Browser state restore sets the value', async () => {
      message.host.formStateRestoreCallback('Restored\ntext');
      await expect(message.value).toBe('Restored\ntext');
      await expect(entries(form)).toContain('message=Restored\ntext');
    });
  },
};

export const FormValueAndResetLight = inTheme('light', formValueAndReset);
export const FormValueAndResetDark = inTheme('dark', formValueAndReset);

// ---- Required and native constraints ----

const constraintValidity: Story = {
  render: () => (
    <form className="sb-column" style={column}>
      <kpzi-textarea label="Reason" name="reason" required minlength="20" />
      <kpzi-textarea label="Short note" name="note" maxlength="10" />
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const reason = KpziTextareaObject.get(canvasElement, 'Reason', options);
    const note = KpziTextareaObject.get(canvasElement, 'Short note', options);
    const form = canvasElement.querySelector('form')!;

    await step('Empty and required is valueMissing, with no visible error (#80)', async () => {
      await expect(reason.isRequired).toBe(true);
      await expect(reason.validity.valueMissing).toBe(true);
      await expect(reason.validationMessage).not.toBe('');
      await expect(form.checkValidity()).toBe(false);
      await expect(reason.isInvalid).toBe(false);
      await expect(reason.description).toBe('');
    });

    // `tooShort` is only set after a trusted user edit, which user-event cannot produce: the
    // minlength attribute reaching the textarea is checked instead.
    await step('A value makes it valid; minlength reaches the textarea', async () => {
      await expect(reason.textarea.minLength).toBe(20);
      await reason.type('Arrived{Enter}broken');
      await expect(reason.validity.valid).toBe(true);
      await expect(form.checkValidity()).toBe(true);
    });

    await step('Typing stops at maxlength, line breaks counted', async () => {
      await note.type('Hello{Enter}world, again');
      await expect(note.value).toBe('Hello\nworl');
    });
  },
};

export const ConstraintValidityLight = inTheme('light', constraintValidity);
export const ConstraintValidityDark = inTheme('dark', constraintValidity);

// ---- Helper and error descriptions ----

function ErrorDemo() {
  const [error, setError] = useState('');
  return (
    <div className="sb-column" style={column}>
      <kpzi-textarea
        label="Reason for the return"
        helper="At least 20 characters."
        error={error || undefined}
      />
      <div className="sb-row">
        <kpzi-button onClick={() => setError('Tell us a bit more: what is broken, and how?')}>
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
    const reason = KpziTextareaObject.get(canvasElement, 'Reason for the return', options);
    const show = KpziButtonObject.get(canvasElement, 'Show error', options);
    const clear = KpziButtonObject.get(canvasElement, 'Clear error', options);

    await step('The helper text describes the textarea', async () => {
      await expect(reason.description).toBe('At least 20 characters.');
      await expect(reason.isInvalid).toBe(false);
      await expect(reason.validity.valid).toBe(true);
    });

    await step('An error replaces the helper, sets aria-invalid and customError', async () => {
      await show.click();
      await expect(reason.description).toBe('Tell us a bit more: what is broken, and how?');
      await expect(reason.isInvalid).toBe(true);
      await expect(reason.validity.customError).toBe(true);
      await expect(reason.validationMessage).toBe('Tell us a bit more: what is broken, and how?');
    });

    await step('Clearing the error brings the helper back', async () => {
      await clear.click();
      await expect(reason.description).toBe('At least 20 characters.');
      await expect(reason.isInvalid).toBe(false);
      await expect(reason.validity.valid).toBe(true);
    });
  },
};

export const ErrorDescriptionLight = inTheme('light', errorDescription);
export const ErrorDescriptionDark = inTheme('dark', errorDescription);

// ---- Disabled and read-only ----

const disabledAndReadonly: Story = {
  render: ({ onInput }) => (
    <form className="sb-column" style={column}>
      <kpzi-textarea
        label="Disabled"
        name="disabled"
        value="Cannot change"
        disabled
        onInput={(event) => onInput(event.currentTarget.value)}
      />
      <kpzi-textarea
        label="Read-only"
        name="readonly"
        value={'Delivered on 12 December.\nSigned for.'}
        readonly
        onInput={(event) => onInput(event.currentTarget.value)}
      />
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-textarea label="In the fieldset" name="inherited" value="Inherited" />
      </fieldset>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const disabled = KpziTextareaObject.get(canvasElement, 'Disabled', options);
    const readonly = KpziTextareaObject.get(canvasElement, 'Read-only', options);
    const inherited = KpziTextareaObject.get(canvasElement, 'In the fieldset', options);
    const form = canvasElement.querySelector('form')!;

    await step('Disabled fields are not focusable, editable, resizable or submitted', async () => {
      await expect(disabled.isDisabled).toBe(true);
      await expect(inherited.isDisabled).toBe(true);
      await expect(inherited.host.disabled).toBe(false);
      await expect(disabled.resize).toBe('none');
      await disabled.type('x');
      await expect(disabled.value).toBe('Cannot change');
      await disabled.focus();
      await expect(disabled.isFocused).toBe(false);
      await expect(entries(form)).toEqual(['readonly=Delivered on 12 December.\nSigned for.']);
    });

    await step('Read-only is focusable and submitted, but typing does not change it', async () => {
      await expect(readonly.isReadOnly).toBe(true);
      await readonly.focus();
      await expect(readonly.isTextareaFocused).toBe(true);
      await readonly.type('!{Enter}');
      await expect(readonly.value).toBe('Delivered on 12 December.\nSigned for.');
      await expect(args.onInput).not.toHaveBeenCalled();
      await expect(readonly.validity.valid).toBe(true);
    });

    await step('Enabling the fieldset enables its field', async () => {
      canvasElement.querySelector('fieldset')!.disabled = false;
      await expect(inherited.isDisabled).toBe(false);
      await expect(entries(form)).toEqual([
        'readonly=Delivered on 12 December.\nSigned for.',
        'inherited=Inherited',
      ]);
    });
  },
};

export const DisabledAndReadonlyLight = inTheme('light', disabledAndReadonly);
export const DisabledAndReadonlyDark = inTheme('dark', disabledAndReadonly);

// ---- Rows, resize and auto-grow ----

const sizing: Story = {
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-textarea label="Default rows" />
      <kpzi-textarea label="Five rows" rows="5" />
      <kpzi-textarea label="Invalid rows" rows="lots" />
      <kpzi-textarea label="Fixed" resize="none" />
      <kpzi-textarea label="Growing" rows="2" max-rows="4" auto-grow />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const byDefault = KpziTextareaObject.get(canvasElement, 'Default rows', options);
    const five = KpziTextareaObject.get(canvasElement, 'Five rows', options);
    const invalid = KpziTextareaObject.get(canvasElement, 'Invalid rows', options);
    const fixed = KpziTextareaObject.get(canvasElement, 'Fixed', options);
    const growing = KpziTextareaObject.get(canvasElement, 'Growing', options);
    const lines = (field: KpziTextareaObject) => Math.floor(field.height / field.lineHeight);

    await step('rows sets the height in lines: 3 by default and for invalid values', async () => {
      await expect(byDefault.rows).toBe(3);
      await expect(invalid.rows).toBe(3);
      await expect(five.rows).toBe(5);
      await expect(lines(byDefault)).toBe(3);
      await expect(lines(five)).toBe(5);
    });

    await step(
      'The height can be resized vertically by default; resize="none" fixes it',
      async () => {
        await expect(byDefault.resize).toBe('block');
        await expect(fixed.resize).toBe('none');
      },
    );

    // All three test browsers (Chromium, Firefox, WebKit) support `field-sizing`; the fallback for
    // older browsers is a fixed, resizable height, reviewed by hand.
    await step('auto-grow starts at rows, grows with the text, stops at max-rows', async () => {
      await expect(growing.growsWithContent).toBe(true);
      await expect(growing.resize).toBe('none');
      await expect(lines(growing)).toBe(2);
      await growing.type('One{Enter}Two{Enter}Three');
      await expect(lines(growing)).toBe(3);
      await expect(growing.isScrollable).toBe(false);
      await growing.type('{Enter}Four{Enter}Five{Enter}Six');
      await expect(lines(growing)).toBe(4);
      await expect(growing.isScrollable).toBe(true);
    });
  },
};

export const SizingLight = inTheme('light', sizing);
export const SizingDark = inTheme('dark', sizing);

// ---- Selection API ----

const selection: Story = {
  render: () => <kpzi-textarea label="Address" value={'12 Melon Street\nAmsterdam'} />,
  play: async ({ canvasElement, userEvent, step }) => {
    const address = KpziTextareaObject.get(canvasElement, 'Address', { user: userEvent });

    await step('select() and setSelectionRange() select the text', async () => {
      await address.focus();
      address.host.select();
      await expect(address.selection).toEqual([0, 25]);
      address.host.setSelectionRange(16, 25);
      await expect(address.selection).toEqual([16, 25]);
    });
  },
};

export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

// ---- React adapter: controlled ----

function ReactControlled({ onInput }: Pick<InteractionArgs, 'onInput'>) {
  const [notes, setNotes] = useState('');
  return (
    <div className="sb-column" style={column}>
      <KpziTextareaReact
        label="Notes"
        helper="Plain text: < and > are removed."
        value={notes}
        onInput={(event) => {
          onInput(event.currentTarget.value);
          // Controlled: plain text only, angle brackets are removed. (When the cleaned value
          // equals the current state React does not re-render, so a rejected key only
          // disappears with the next accepted one: a known limitation of controlled custom
          // elements, see Textarea.mdx.)
          setNotes(event.currentTarget.value.replace(/[<>]/g, ''));
        }}
      />
      <output>{notes ? `Lines: ${notes.split('\n').length}` : 'No notes yet'}</output>
      <kpzi-button onClick={() => setNotes('')}>Clear notes</kpzi-button>
    </div>
  );
}

const reactControlled: Story = {
  render: ({ onInput }) => <ReactControlled onInput={onInput} />,
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const notes = KpziTextareaObject.get(canvasElement, 'Notes', options);

    await step('React state follows typing', async () => {
      await notes.type('a{Enter}b');
      await expect(args.onInput).toHaveBeenLastCalledWith('a\nb');
      await expect(await canvas.findByText('Lines: 2')).toBeTruthy();
    });

    await step('React can reject input: angle brackets are removed', async () => {
      await notes.type('{Enter}<c>d');
      await expect(notes.value).toBe('a\nb\ncd');
      await expect(await canvas.findByText('Lines: 3')).toBeTruthy();
    });

    await step('Setting state from outside updates the field', async () => {
      await KpziButtonObject.get(canvasElement, 'Clear notes', options).click();
      await expect(await canvas.findByText('No notes yet')).toBeTruthy();
      await expect(notes.value).toBe('');
    });
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
