import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button/index';
import type {} from '../button/jsx';
import '../text-field/index';
import type {} from '../text-field/jsx';
import './index';
import type {} from './jsx';
import type { KpziTextareaResize } from './kpzi-textarea';
import { TEXTAREA_RESIZE } from './kpzi-textarea.css';
import { KpziTextarea as KpziTextareaReact } from './react';

interface TextareaArgs {
  label: string;
  value: string;
  placeholder: string;
  helper: string;
  error: string;
  rows: string;
  maxRows: string;
  autoGrow: boolean;
  resize: KpziTextareaResize;
  required: boolean;
  disabled: boolean;
  readonly: boolean;
  name: string;
  maxlength: string;
}

const meta: Meta<TextareaArgs> = {
  title: 'Components/Textarea',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-textarea>` is a form-associated Web Component wrapping a native multi-line `<textarea>`: an outlined field with a visible label above it, and helper and error text. The multi-line sibling of the text field.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label above the field and the accessible name. Required.',
    },
    value: {
      control: 'text',
      description:
        'Current value. The attribute sets it and its first value is the reset default; typing does not write the attribute.',
    },
    placeholder: {
      control: 'text',
      description: 'Example of the content, shown while empty. Never a replacement for the label.',
    },
    helper: {
      control: 'text',
      description: 'Helper text, linked with `aria-describedby`. Hidden while `error` is set.',
    },
    error: {
      control: 'text',
      description:
        'Error message: error style, `aria-invalid`, linked with `aria-describedby`, `customError` validity.',
    },
    rows: {
      control: 'text',
      description: 'Visible lines and the minimum height. Positive whole number.',
      table: { defaultValue: { summary: '3' } },
    },
    maxRows: {
      name: 'max-rows',
      control: 'text',
      description: 'Maximum height in lines; beyond it the text scrolls. Empty: no maximum.',
    },
    autoGrow: {
      name: 'auto-grow',
      control: 'boolean',
      description:
        'Grow with the content (CSS `field-sizing: content`), from `rows` to `max-rows`. Falls back to a fixed, resizable height.',
      table: { defaultValue: { summary: 'false' } },
    },
    resize: {
      control: 'inline-radio',
      options: TEXTAREA_RESIZE,
      description: '`vertical`: the user can drag the height. `none`: no resize handle.',
      table: { defaultValue: { summary: 'vertical' } },
    },
    required: {
      control: 'boolean',
      description: 'Must have a value. Adds an asterisk to the label, hidden from screen readers.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
    readonly: {
      control: 'boolean',
      description: 'Focusable and submitted, not editable. Dashed outline.',
      table: { defaultValue: { summary: 'false' } },
    },
    name: { control: 'text', description: 'Form field name.' },
    maxlength: { control: 'text', description: 'Maximum number of characters.' },
  },
  args: {
    label: 'Message',
    value: '',
    placeholder: '',
    helper: 'We reply within two working days.',
    error: '',
    rows: '3',
    maxRows: '',
    autoGrow: false,
    resize: 'vertical',
    required: false,
    disabled: false,
    readonly: false,
    name: 'message',
    maxlength: '',
  },
};

export default meta;
type Story = StoryObj<TextareaArgs>;

const column = { width: 'min(100%, 400px)' };

const LONG_TEXT = [
  'Thank you for the quick delivery. The package arrived on Tuesday, two days earlier than expected, and everything was well protected.',
  'One of the three mugs has a small chip on the handle, though. It looks like it happened before packing, because the wrapping around it was intact.',
  'Could you send a replacement for that mug? I am happy to send the damaged one back, or a photo if that is easier for you.',
  'My order number is KPZI-2048. I am at home most mornings this week, if a courier needs to collect anything.',
].join('\n\n');

/** The Web Component with every control. */
export const Playground: Story = {
  render: (args) => (
    <div style={column}>
      <kpzi-textarea
        label={args.label || undefined}
        value={args.value || undefined}
        placeholder={args.placeholder || undefined}
        helper={args.helper || undefined}
        error={args.error || undefined}
        rows={args.rows || undefined}
        max-rows={args.maxRows || undefined}
        auto-grow={args.autoGrow || undefined}
        resize={args.resize}
        required={args.required || undefined}
        disabled={args.disabled || undefined}
        readonly={args.readonly || undefined}
        name={args.name || undefined}
        maxlength={args.maxlength || undefined}
      />
    </div>
  ),
};

/** Empty, with a placeholder, filled, required, read-only and disabled. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div className="sb-column" style={column}>
        <kpzi-textarea label="Empty" />
        <kpzi-textarea
          label="With placeholder"
          placeholder="For example, leave the parcel with the neighbours at number 12."
        />
        <kpzi-textarea label="Filled" value={'Ring the bell twice.\nThe door is at the back.'} />
        <kpzi-textarea label="Required" required />
      </div>
      <div className="sb-column" style={column}>
        <kpzi-textarea
          label="Read-only"
          value={'Delivered on 12 December.\nSigned for by A. Lovelace.'}
          readonly
        />
        <kpzi-textarea
          label="Disabled"
          value={'Ring the bell twice.\nThe door is at the back.'}
          disabled
        />
        <kpzi-textarea
          label="Disabled with placeholder"
          placeholder="For example, leave it at the door."
          helper="Helper text keeps its contrast."
          disabled
        />
      </div>
    </div>
  ),
};

/** Helper text, and an app-set error that replaces it. */
export const HelperAndError: Story = {
  name: 'Helper and error',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-textarea
        label="Delivery instructions"
        helper="Visible to the courier. Do not include door codes."
      />
      <kpzi-textarea
        label="Reason for the return"
        value="Broken"
        required
        minlength="20"
        helper="At least 20 characters."
        error="Tell us a bit more: what is broken, and how? At least 20 characters."
      />
    </div>
  ),
};

/** Long text scrolls inside the field; long labels and descriptions wrap. */
export const LongText: Story = {
  name: 'Long text',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 340px)' }}>
      <kpzi-textarea
        label="Message to the seller"
        rows="5"
        value={LONG_TEXT}
        helper="Scrolls inside the field. Drag the corner to make it taller."
      />
      <kpzi-textarea
        label="Beschreibung der Rechtsschutzversicherungsgesellschaftsangelegenheit"
        value="Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft"
        required
        error="Diese Beschreibung ist zu kurz. Beschreiben Sie den Vorfall in mindestens zwei Sätzen und versuchen Sie es erneut."
      />
    </div>
  ),
};

/**
 * Auto-grow: the field grows with its content from `rows` to `max-rows`, then scrolls. Uses CSS
 * `field-sizing: content`; where it is not supported, the field keeps its rows height and the
 * resize handle.
 */
export const AutoGrow: Story = {
  name: 'Auto-grow',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-textarea
        label="Comment"
        rows="2"
        max-rows="6"
        auto-grow
        helper="Grows from 2 to 6 lines as you type, then scrolls."
      />
      <kpzi-textarea
        label="Notes, no maximum"
        auto-grow
        value={
          'Starts at 3 lines.\nAnd grows with every line you add.\nLike this one.\nAnd this one.'
        }
      />
    </div>
  ),
};

/** `resize="none"`: a fixed height with no handle, for layouts that must not shift. */
export const ResizeNone: Story = {
  name: 'Resize none',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-textarea
        label="Short bio"
        rows="4"
        resize="none"
        maxlength="280"
        helper="Shown on your profile. At most 280 characters."
      />
    </div>
  ),
};

/** A contact form: text fields and a textarea, submitted together. Enter in the textarea adds a line. */
function ContactDemo() {
  const [submitted, setSubmitted] = useState('');
  const [messageError, setMessageError] = useState('');
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry = data.get('message');
    const message = typeof entry === 'string' ? entry.trim() : '';
    if (message.length < 10) {
      setMessageError('Write a message of at least 10 characters.');
      setSubmitted('');
      return;
    }
    setMessageError('');
    setSubmitted(
      JSON.stringify(
        [...data.entries()].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`),
      ),
    );
  };
  return (
    <form
      className="sb-column"
      style={{ width: 'min(100%, 420px)' }}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="contact-title"
    >
      <h3 id="contact-title" style={{ margin: 0, font: 'var(--kpzi-type-heading-sm)' }}>
        Contact support
      </h3>
      <p
        style={{
          margin: 0,
          font: 'var(--kpzi-type-body-sm)',
          color: 'var(--kpzi-color-text-muted)',
        }}
      >
        Fields marked with * are required.
      </p>
      <kpzi-text-field label="Email" name="email" type="email" autocomplete="email" required />
      <kpzi-text-field label="Subject" name="subject" />
      <kpzi-textarea
        label="Message"
        name="message"
        rows="4"
        required
        helper="Describe the problem and what you expected. Enter starts a new line."
        error={messageError || undefined}
      />
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Send message
        </kpzi-button>
        <kpzi-button type="reset">Clear</kpzi-button>
      </div>
      <output
        style={{ font: 'var(--kpzi-type-code)', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
      >
        {submitted || 'Not submitted yet'}
      </output>
    </form>
  );
}

export const ContactForm: Story = {
  name: 'In a form',
  parameters: { controls: { disable: true } },
  render: () => <ContactDemo />,
};

/** Right-to-left: label, text, resize handle and helper follow the direction. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 320px)' }}>
        <kpzi-textarea label="رسالتك" required helper="سنرد خلال يومي عمل." />
        <kpzi-textarea
          label="ملاحظات"
          value={'السطر الأول.\nالسطر الثاني.'}
          error="الرسالة قصيرة جدًا."
        />
      </div>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 320px)' }}>
        <div className="kpzi-textarea">
          <label className="kpzi-textarea__label" htmlFor="rtl-html-notes">
            ملاحظات (HTML/CSS)
          </label>
          <textarea className="kpzi-textarea__input" id="rtl-html-notes" rows={3} />
        </div>
      </div>
    </div>
  ),
};

/** Both themes side by side. `data-kpzi-theme` scopes a theme to a section. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            width: 'min(100%, 360px)',
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          <kpzi-textarea
            label="Placeholder"
            rows="2"
            placeholder="For example, placeholder in text-muted"
          />
          <kpzi-textarea
            label="Filled, required"
            rows="2"
            value={'Ring the bell twice.\nThe door is at the back.'}
            required
            helper="Helper text in text-muted."
          />
          <kpzi-textarea label="Error" rows="2" value="Broken" error="Error text in danger." />
          <kpzi-textarea label="Read-only" rows="2" value="Signed for by A. Lovelace." readonly />
          <kpzi-textarea label="Disabled" rows="2" value="Ring the bell twice." disabled />
        </section>
      ))}
    </div>
  ),
};

/** The HTML/CSS layer on plain native elements: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div className="sb-column" style={column}>
        <div className="kpzi-textarea">
          <label className="kpzi-textarea__label" htmlFor="html-message">
            Message
          </label>
          <textarea
            className="kpzi-textarea__input"
            id="html-message"
            name="message"
            rows={3}
            required
            aria-describedby="html-message-help"
          />
          <div className="kpzi-textarea__helper" id="html-message-help">
            We reply within two working days.
          </div>
        </div>
        <div className="kpzi-textarea">
          <label className="kpzi-textarea__label" htmlFor="html-reason">
            Reason for the return
          </label>
          <textarea
            className="kpzi-textarea__input"
            id="html-reason"
            name="reason"
            rows={3}
            defaultValue="Broken"
            aria-invalid="true"
            aria-describedby="html-reason-error"
          />
          <div className="kpzi-textarea__error" id="html-reason-error">
            Tell us a bit more: what is broken, and how?
          </div>
        </div>
      </div>
      <div className="sb-column" style={column}>
        <div className="kpzi-textarea kpzi-textarea--auto-grow">
          <label className="kpzi-textarea__label" htmlFor="html-comment">
            Comment (auto-grow, 2 to 6 lines)
          </label>
          <textarea
            className="kpzi-textarea__input"
            id="html-comment"
            rows={2}
            style={
              {
                '--kpzi-textarea-rows': 2,
                '--kpzi-textarea-max-rows': 6,
              } as CSSProperties
            }
          />
        </div>
        <div className="kpzi-textarea kpzi-textarea--resize-none">
          <label className="kpzi-textarea__label" htmlFor="html-readonly">
            Delivery note (read-only, no resize)
          </label>
          <textarea
            className="kpzi-textarea__input"
            id="html-readonly"
            rows={3}
            defaultValue={'Delivered on 12 December.\nSigned for by A. Lovelace.'}
            readOnly
          />
        </div>
        <div className="kpzi-textarea">
          <label className="kpzi-textarea__label" htmlFor="html-disabled">
            Disabled
          </label>
          <textarea
            className="kpzi-textarea__input"
            id="html-disabled"
            rows={3}
            defaultValue="Ring the bell twice."
            disabled
          />
        </div>
      </div>
    </div>
  ),
};

/** Web Component and HTML/CSS layer next to each other: they render the same. */
export const HtmlCssParity: Story = {
  name: 'HTML/CSS and Web Component parity',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div style={column}>
        <kpzi-textarea
          label="Web Component"
          value={'Ring the bell twice.\nThe door is at the back.'}
          required
          helper="Helper text"
        />
      </div>
      <div style={column}>
        <div className="kpzi-textarea">
          <label className="kpzi-textarea__label" htmlFor="parity-textarea">
            HTML/CSS layer
          </label>
          <textarea
            className="kpzi-textarea__input"
            id="parity-textarea"
            rows={3}
            defaultValue={'Ring the bell twice.\nThe door is at the back.'}
            required
            aria-describedby="parity-help"
          />
          <div className="kpzi-textarea__helper" id="parity-help">
            Helper text
          </div>
        </div>
      </div>
    </div>
  ),
};

/** The React adapter, controlled by React state. */
function ReactDemo() {
  const [bio, setBio] = useState('Designer and developer.\nLikes watermelons.');
  return (
    <div className="sb-column" style={column}>
      <KpziTextareaReact
        label="Short bio"
        name="bio"
        value={bio}
        maxlength="160"
        autoGrow
        helper={`${bio.length} of 160 characters`}
        onInput={(event) => setBio(event.currentTarget.value)}
      />
      <output style={{ whiteSpace: 'pre-wrap' }}>{bio || 'No bio yet.'}</output>
    </div>
  );
}

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactDemo />,
};
