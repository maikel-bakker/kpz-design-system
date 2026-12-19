import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button/index';
import type {} from '../button/jsx';
import '../checkbox/index';
import type {} from '../checkbox/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../../icons/person';
import '../../icons/search';
import './index';
import type {} from './jsx';
import type { KpziTextFieldType } from './kpzi-text-field';
import { TEXT_FIELD_TYPES } from './kpzi-text-field.css';
import { KpziTextField as KpziTextFieldReact } from './react';

interface TextFieldArgs {
  label: string;
  type: KpziTextFieldType;
  value: string;
  placeholder: string;
  helper: string;
  error: string;
  required: boolean;
  disabled: boolean;
  readonly: boolean;
  name: string;
  autocomplete: string;
  maxlength: string;
}

const meta: Meta<TextFieldArgs> = {
  title: 'Components/Text field',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-text-field>` is a form-associated Web Component wrapping a native single-line `<input>`: an outlined field with a visible label above it, optional icons, and helper and error text.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label above the field and the accessible name. Required.',
    },
    type: {
      control: 'select',
      options: TEXT_FIELD_TYPES,
      table: { defaultValue: { summary: 'text' } },
    },
    value: {
      control: 'text',
      description:
        'Current value. The attribute sets it and its first value is the reset default; typing does not write the attribute.',
    },
    placeholder: {
      control: 'text',
      description: 'Example of the format, shown while empty. Never a replacement for the label.',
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
    autocomplete: { control: 'text', description: 'Autofill hint (`email`, `name`, ...).' },
    maxlength: { control: 'text', description: 'Maximum number of characters.' },
  },
  args: {
    label: 'Email',
    type: 'email',
    value: '',
    placeholder: 'name@example.com',
    helper: 'We send the receipt to this address.',
    error: '',
    required: false,
    disabled: false,
    readonly: false,
    name: 'email',
    autocomplete: 'email',
    maxlength: '',
  },
};

export default meta;
type Story = StoryObj<TextFieldArgs>;

const column = { width: 'min(100%, 360px)' };

/** The Web Component with every control. */
export const Playground: Story = {
  render: (args) => (
    <div style={column}>
      <kpzi-text-field
        label={args.label || undefined}
        type={args.type}
        value={args.value || undefined}
        placeholder={args.placeholder || undefined}
        helper={args.helper || undefined}
        error={args.error || undefined}
        required={args.required || undefined}
        disabled={args.disabled || undefined}
        readonly={args.readonly || undefined}
        name={args.name || undefined}
        autocomplete={args.autocomplete || undefined}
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
        <kpzi-text-field label="Empty" />
        <kpzi-text-field label="With placeholder" placeholder="For example, Ada Lovelace" />
        <kpzi-text-field label="Filled" value="Ada Lovelace" />
        <kpzi-text-field label="Required" required />
      </div>
      <div className="sb-column" style={column}>
        <kpzi-text-field label="Read-only" value="KPZI-2048" readonly />
        <kpzi-text-field label="Disabled" value="Ada Lovelace" disabled />
        <kpzi-text-field
          label="Disabled with placeholder"
          placeholder="For example, Ada Lovelace"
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
      <kpzi-text-field
        label="Email"
        type="email"
        value="ada@example"
        helper="We send the receipt to this address."
      />
      <kpzi-text-field
        label="Email"
        type="email"
        value="ada@example"
        required
        helper="We send the receipt to this address."
        error="Enter an email address, like name@example.com."
      />
    </div>
  ),
};

/** Decorative icons before or after the text, as `<kpzi-icon size="sm">` in the slots. */
export const Icons: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-text-field label="Search the docs" type="search" placeholder="Tokens, Button, ...">
        <kpzi-icon slot="leading" name="search" size="sm" />
      </kpzi-text-field>
      <kpzi-text-field label="Username" value="ada" helper="Visible to other members.">
        <kpzi-icon slot="leading" name="person" size="sm" />
      </kpzi-text-field>
      <kpzi-text-field label="Find a member" placeholder="Name or username">
        <kpzi-icon slot="trailing" name="search" size="sm" />
      </kpzi-text-field>
      <kpzi-text-field label="Disabled with icon" value="ada" disabled>
        <kpzi-icon slot="leading" name="person" size="sm" />
      </kpzi-text-field>
    </div>
  ),
};

/**
 * A password field. The trailing slot is decorative only; a show/hide button is not part of the
 * component yet.
 */
export const Password: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-text-field
        label="Password"
        type="password"
        autocomplete="new-password"
        minlength="12"
        required
        helper="At least 12 characters."
      />
    </div>
  ),
};

/** Long labels, values, helper and error text wrap or scroll; nothing overlaps. */
export const LongContent: Story = {
  name: 'Long content',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 300px)' }}>
      <kpzi-text-field
        label="Name of the organisation as it appears on your registration certificate"
        value="Karpouzi Internationale Ontwerpsystemen en Gebruikersinterfaces B.V."
        required
        helper="Use the full legal name, including the legal form, exactly as it is registered with the chamber of commerce."
      />
      <kpzi-text-field
        label="Rechtsschutzversicherungsgesellschaftsnummer"
        value="RSV-0042"
        error="Diese Nummer ist uns nicht bekannt. Prüfen Sie Ihre Versicherungspolice und versuchen Sie es erneut."
      />
    </div>
  ),
};

/** A small sign-up form: text fields with a checkbox and a submit button. */
function SignUpDemo() {
  const [submitted, setSubmitted] = useState('');
  const [emailError, setEmailError] = useState('');
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry = data.get('email');
    const email = typeof entry === 'string' ? entry : '';
    if (!email.includes('@')) {
      setEmailError('Enter an email address, like name@example.com.');
      setSubmitted('');
      return;
    }
    setEmailError('');
    setSubmitted(
      JSON.stringify(
        [...data.entries()].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`),
      ),
    );
  };
  return (
    <form
      className="sb-column"
      style={{ width: 'min(100%, 400px)' }}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="signup-title"
    >
      <h3 id="signup-title" style={{ margin: 0, font: 'var(--kpzi-type-heading-sm)' }}>
        Create your account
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
      <kpzi-text-field label="Full name" name="name" autocomplete="name" required />
      <kpzi-text-field
        label="Email"
        name="email"
        type="email"
        autocomplete="email"
        required
        helper="We send a confirmation link here."
        error={emailError || undefined}
      />
      <kpzi-text-field
        label="Password"
        name="password"
        type="password"
        autocomplete="new-password"
        minlength="12"
        required
        helper="At least 12 characters."
      />
      <kpzi-checkbox name="updates" value="yes">
        Email me about new features
      </kpzi-checkbox>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Create account
        </kpzi-button>
      </div>
      <output style={{ font: 'var(--kpzi-type-code)', overflowWrap: 'anywhere' }}>
        {submitted || 'Not submitted yet'}
      </output>
    </form>
  );
}

export const SignUpForm: Story = {
  name: 'Sign-up form',
  parameters: { controls: { disable: true } },
  render: () => <SignUpDemo />,
};

/** Right-to-left: label, text, icons and helper follow the direction. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 300px)' }}>
        <kpzi-text-field label="اسم المستخدم" required helper="يظهر للأعضاء الآخرين.">
          <kpzi-icon slot="leading" name="person" size="sm" />
        </kpzi-text-field>
        <kpzi-text-field label="الاسم الكامل" value="أدا لوفلايس" error="الاسم غير مكتمل." />
      </div>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 300px)' }}>
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="rtl-html-search">
            بحث (HTML/CSS)
          </label>
          <div className="kpzi-text-field__control">
            <span className="kpzi-text-field__leading" aria-hidden="true">
              <kpzi-icon name="search" size="sm" />
            </span>
            <input className="kpzi-text-field__input" id="rtl-html-search" type="search" />
          </div>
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
            width: 'min(100%, 340px)',
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          <kpzi-text-field label="Placeholder" placeholder="Placeholder in text-muted" />
          <kpzi-text-field label="Filled, required" value="Ada Lovelace" required />
          <kpzi-text-field label="With icon and helper" helper="Helper text in text-muted.">
            <kpzi-icon slot="leading" name="search" size="sm" />
          </kpzi-text-field>
          <kpzi-text-field label="Error" value="ada@" error="Error text in danger." />
          <kpzi-text-field label="Read-only" value="KPZI-2048" readonly />
          <kpzi-text-field label="Disabled" value="Ada Lovelace" disabled />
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
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="html-email">
            Email
          </label>
          <div className="kpzi-text-field__control">
            <input
              className="kpzi-text-field__input"
              id="html-email"
              type="email"
              name="email"
              placeholder="name@example.com"
              required
              aria-describedby="html-email-help"
            />
          </div>
          <div className="kpzi-text-field__helper" id="html-email-help">
            We send the receipt to this address.
          </div>
        </div>
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="html-name">
            Full name
          </label>
          <div className="kpzi-text-field__control">
            <input
              className="kpzi-text-field__input"
              id="html-name"
              name="name"
              defaultValue="Ada"
              aria-invalid="true"
              aria-describedby="html-name-error"
            />
          </div>
          <div className="kpzi-text-field__error" id="html-name-error">
            Enter your full name, as on your ID.
          </div>
        </div>
      </div>
      <div className="sb-column" style={column}>
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="html-search">
            Search the docs
          </label>
          <div className="kpzi-text-field__control">
            <span className="kpzi-text-field__leading" aria-hidden="true">
              <kpzi-icon name="search" size="sm" />
            </span>
            <input className="kpzi-text-field__input" id="html-search" type="search" />
          </div>
        </div>
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="html-readonly">
            Order number
          </label>
          <div className="kpzi-text-field__control">
            <input
              className="kpzi-text-field__input"
              id="html-readonly"
              defaultValue="KPZI-2048"
              readOnly
            />
          </div>
        </div>
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="html-disabled">
            Disabled
          </label>
          <div className="kpzi-text-field__control">
            <input
              className="kpzi-text-field__input"
              id="html-disabled"
              defaultValue="Ada Lovelace"
              disabled
            />
          </div>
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
        <kpzi-text-field label="Web Component" value="Ada Lovelace" required helper="Helper text">
          <kpzi-icon slot="leading" name="person" size="sm" />
        </kpzi-text-field>
      </div>
      <div style={column}>
        <div className="kpzi-text-field">
          <label className="kpzi-text-field__label" htmlFor="parity-input">
            HTML/CSS layer
          </label>
          <div className="kpzi-text-field__control">
            <span className="kpzi-text-field__leading" aria-hidden="true">
              <kpzi-icon name="person" size="sm" />
            </span>
            <input
              className="kpzi-text-field__input"
              id="parity-input"
              defaultValue="Ada Lovelace"
              required
              aria-describedby="parity-help"
            />
          </div>
          <div className="kpzi-text-field__helper" id="parity-help">
            Helper text
          </div>
        </div>
      </div>
    </div>
  ),
};

/** The React adapter, controlled by React state. */
function ReactDemo() {
  const [name, setName] = useState('Ada');
  return (
    <div className="sb-column" style={column}>
      <KpziTextFieldReact
        label="Display name"
        name="display-name"
        value={name}
        helper={`${name.length} of 30 characters`}
        maxlength="30"
        onInput={(event) => setName(event.currentTarget.value)}
      />
      <output>Hello, {name || 'stranger'}.</output>
    </div>
  );
}

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactDemo />,
};
