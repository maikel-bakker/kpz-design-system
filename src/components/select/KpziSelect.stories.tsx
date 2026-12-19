import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button/index';
import type {} from '../button/jsx';
import '../text-field/index';
import type {} from '../text-field/jsx';
import './index';
import type {} from './jsx';
import { KpziSelect as KpziSelectReact } from './react';

interface SelectArgs {
  label: string;
  value: string;
  placeholder: boolean;
  helper: string;
  error: string;
  required: boolean;
  disabled: boolean;
  name: string;
}

const COUNTRIES: [string, string][] = [
  ['be', 'Belgium'],
  ['de', 'Germany'],
  ['gr', 'Greece'],
  ['fr', 'France'],
  ['nl', 'Netherlands'],
  ['es', 'Spain'],
];

/** Every country, for the "many options" story. */
const ALL_COUNTRIES = [
  'Austria',
  'Belgium',
  'Bulgaria',
  'Croatia',
  'Cyprus',
  'Czechia',
  'Denmark',
  'Estonia',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'Hungary',
  'Iceland',
  'Ireland',
  'Italy',
  'Latvia',
  'Liechtenstein',
  'Lithuania',
  'Luxembourg',
  'Malta',
  'Netherlands',
  'Norway',
  'Poland',
  'Portugal',
  'Romania',
  'Slovakia',
  'Slovenia',
  'Spain',
  'Sweden',
  'Switzerland',
];

const countryOptions = (placeholder = true) => (
  <>
    {placeholder && <option value="">Choose a country</option>}
    {COUNTRIES.map(([value, name]) => (
      <option key={value} value={value}>
        {name}
      </option>
    ))}
  </>
);

const meta: Meta<SelectArgs> = {
  title: 'Components/Select',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-select>` is a form-associated Web Component wrapping a native `<select>`: one choice from a list, in a closed field that matches the text field, with the browser’s own option picker.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label above the field and the accessible name. Required.',
    },
    value: {
      control: 'select',
      options: ['', ...COUNTRIES.map(([value]) => value)],
      description:
        'Selected value. The attribute selects and its first value is the reset default; a user’s choice does not write the attribute.',
    },
    placeholder: {
      name: 'placeholder option',
      control: 'boolean',
      description: 'Story only: start with `<option value="">Choose a country</option>`.',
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
      description:
        'An option with a non-empty value must be selected. Adds an asterisk, hidden from screen readers.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
    name: { control: 'text', description: 'Form field name.' },
  },
  args: {
    label: 'Country',
    value: '',
    placeholder: true,
    helper: 'We ship to these countries.',
    error: '',
    required: false,
    disabled: false,
    name: 'country',
  },
};

export default meta;
type Story = StoryObj<SelectArgs>;

const column = { width: 'min(100%, 360px)' };

/** The Web Component with every control. */
export const Playground: Story = {
  render: (args) => (
    <div style={column}>
      <kpzi-select
        label={args.label || undefined}
        value={args.value || undefined}
        helper={args.helper || undefined}
        error={args.error || undefined}
        required={args.required || undefined}
        disabled={args.disabled || undefined}
        name={args.name || undefined}
      >
        {countryOptions(args.placeholder)}
      </kpzi-select>
    </div>
  ),
};

/** With a placeholder option, selected, required and disabled. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div className="sb-column" style={column}>
        <kpzi-select label="Placeholder option">{countryOptions()}</kpzi-select>
        <kpzi-select label="Selected" value="nl">
          {countryOptions()}
        </kpzi-select>
        <kpzi-select label="No placeholder option">{countryOptions(false)}</kpzi-select>
        <kpzi-select label="Required" required>
          {countryOptions()}
        </kpzi-select>
      </div>
      <div className="sb-column" style={column}>
        <kpzi-select label="Disabled" value="nl" disabled>
          {countryOptions()}
        </kpzi-select>
        <kpzi-select
          label="Disabled with placeholder"
          helper="Helper text keeps its contrast."
          disabled
        >
          {countryOptions()}
        </kpzi-select>
        <kpzi-select label="With a disabled option" helper="Greece is sold out.">
          <option value="">Choose a country</option>
          <option value="be">Belgium</option>
          <option value="gr" disabled>
            Greece (sold out)
          </option>
          <option value="nl">Netherlands</option>
        </kpzi-select>
      </div>
    </div>
  ),
};

/** Related options grouped with `<optgroup label>`. */
export const Optgroups: Story = {
  name: 'Option groups',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-select label="Delivery" name="delivery" value="standard">
        <optgroup label="Home delivery">
          <option value="standard">Standard, 3 to 5 working days</option>
          <option value="express">Express, next working day</option>
        </optgroup>
        <optgroup label="Pick up">
          <option value="store">From a store</option>
          <option value="locker">From a parcel locker</option>
        </optgroup>
      </kpzi-select>
    </div>
  ),
};

/** Helper text, and an app-set error that replaces it. */
export const HelperAndError: Story = {
  name: 'Helper and error',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-select label="Country" helper="We ship to these countries.">
        {countryOptions()}
      </kpzi-select>
      <kpzi-select
        label="Country"
        required
        helper="We ship to these countries."
        error="Choose the country we ship your order to."
      >
        {countryOptions()}
      </kpzi-select>
    </div>
  ),
};

/** Long labels, option text, helper and error text: the label wraps, the option text truncates. */
export const LongContent: Story = {
  name: 'Long content',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 300px)' }}>
      <kpzi-select
        label="Country of residence for tax purposes, as on your most recent tax return"
        value="long"
        required
        helper="If you are a tax resident of more than one country, choose the one where you spend most of the year."
      >
        <option value="">Choose a country</option>
        <option value="long">
          The United Kingdom of Great Britain and Northern Ireland, including the Crown Dependencies
        </option>
        <option value="nl">Netherlands</option>
      </kpzi-select>
      <kpzi-select
        label="Rechtsschutzversicherungsgesellschaft"
        value="a"
        error="Diese Versicherung ist für Ihr Bundesland nicht verfügbar. Wählen Sie eine andere Gesellschaft."
      >
        <option value="a">Allgemeine Rechtsschutz-Versicherungs-Aktiengesellschaft</option>
      </kpzi-select>
    </div>
  ),
};

/** Many options: the browser's picker scrolls and supports type-ahead (type "Sw"). */
export const ManyOptions: Story = {
  name: 'Many options',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={column}>
      <kpzi-select label="Country" name="country" helper="Type the first letters to jump.">
        <option value="">Choose a country</option>
        {ALL_COUNTRIES.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </kpzi-select>
    </div>
  ),
};

/** A shipping form: selects next to text fields, with a submit button. */
function ShippingDemo() {
  const [submitted, setSubmitted] = useState('');
  const [countryError, setCountryError] = useState('');
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get('country')) {
      setCountryError('Choose the country we ship your order to.');
      setSubmitted('');
      return;
    }
    setCountryError('');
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
      onReset={() => {
        setCountryError('');
        setSubmitted('');
      }}
      aria-labelledby="shipping-title"
    >
      <h3 id="shipping-title" style={{ margin: 0, font: 'var(--kpzi-type-heading-sm)' }}>
        Shipping address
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
        label="Street and number"
        name="street"
        autocomplete="street-address"
        required
      />
      <kpzi-select
        label="Country"
        name="country"
        autocomplete="country"
        required
        helper="We ship to these countries."
        error={countryError || undefined}
      >
        {countryOptions()}
      </kpzi-select>
      <kpzi-select label="Delivery" name="delivery" value="standard">
        <option value="standard">Standard, 3 to 5 working days</option>
        <option value="express">Express, next working day</option>
      </kpzi-select>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Continue to payment
        </kpzi-button>
        <kpzi-button type="reset">Clear</kpzi-button>
      </div>
      <output style={{ font: 'var(--kpzi-type-code)', overflowWrap: 'anywhere' }}>
        {submitted || 'Not submitted yet'}
      </output>
    </form>
  );
}

export const InAForm: Story = {
  name: 'In a form',
  parameters: { controls: { disable: true } },
  render: () => <ShippingDemo />,
};

/** Right-to-left: label, selected text, chevron and helper follow the direction. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 300px)' }}>
        <kpzi-select label="البلد" required helper="نشحن إلى هذه البلدان.">
          <option value="">اختر بلدًا</option>
          <option value="eg">مصر</option>
          <option value="jo">الأردن</option>
          <option value="ma">المغرب</option>
        </kpzi-select>
        <kpzi-select label="طريقة التوصيل" value="express" error="التوصيل السريع غير متاح.">
          <option value="standard">عادي</option>
          <option value="express">سريع</option>
        </kpzi-select>
      </div>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 300px)' }}>
        <div className="kpzi-select">
          <label className="kpzi-select__label" htmlFor="rtl-html-country">
            البلد (HTML/CSS)
          </label>
          <div className="kpzi-select__control">
            <select className="kpzi-select__input" id="rtl-html-country" defaultValue="jo">
              <option value="eg">مصر</option>
              <option value="jo">الأردن</option>
            </select>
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
          <kpzi-select label="Placeholder option" helper="Helper text in text-muted.">
            {countryOptions()}
          </kpzi-select>
          <kpzi-select label="Selected, required" value="nl" required>
            {countryOptions()}
          </kpzi-select>
          <kpzi-select label="Error" error="Error text in danger.">
            {countryOptions()}
          </kpzi-select>
          <kpzi-select label="Disabled" value="nl" disabled>
            {countryOptions()}
          </kpzi-select>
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
        <div className="kpzi-select">
          <label className="kpzi-select__label" htmlFor="html-country">
            Country
          </label>
          <div className="kpzi-select__control">
            <select
              className="kpzi-select__input"
              id="html-country"
              name="country"
              required
              aria-invalid="false"
              aria-describedby="html-country-help"
            >
              {countryOptions()}
            </select>
          </div>
          <div className="kpzi-select__helper" id="html-country-help">
            We ship to these countries.
          </div>
        </div>
        <div className="kpzi-select">
          <label className="kpzi-select__label" htmlFor="html-delivery">
            Delivery
          </label>
          <div className="kpzi-select__control">
            <select
              className="kpzi-select__input"
              id="html-delivery"
              name="delivery"
              defaultValue="express"
              aria-invalid="true"
              aria-describedby="html-delivery-error"
            >
              <option value="standard">Standard, 3 to 5 working days</option>
              <option value="express">Express, next working day</option>
            </select>
          </div>
          <div className="kpzi-select__error" id="html-delivery-error">
            Express delivery is not available for this address.
          </div>
        </div>
      </div>
      <div className="sb-column" style={column}>
        <div className="kpzi-select">
          <label className="kpzi-select__label" htmlFor="html-groups">
            Pick-up point
          </label>
          <div className="kpzi-select__control">
            <select className="kpzi-select__input" id="html-groups" defaultValue="locker">
              <optgroup label="Stores">
                <option value="centre">City centre</option>
              </optgroup>
              <optgroup label="Lockers">
                <option value="locker">Station locker</option>
              </optgroup>
            </select>
          </div>
        </div>
        <div className="kpzi-select">
          <label className="kpzi-select__label" htmlFor="html-disabled">
            Disabled
          </label>
          <div className="kpzi-select__control">
            <select className="kpzi-select__input" id="html-disabled" defaultValue="nl" disabled>
              {countryOptions()}
            </select>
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
        <kpzi-select label="Web Component" value="nl" required helper="Helper text">
          {countryOptions()}
        </kpzi-select>
      </div>
      <div style={column}>
        <div className="kpzi-select">
          <label className="kpzi-select__label" htmlFor="parity-select">
            HTML/CSS layer
          </label>
          <div className="kpzi-select__control">
            <select
              className="kpzi-select__input"
              id="parity-select"
              defaultValue="nl"
              required
              aria-invalid="false"
              aria-describedby="parity-help"
            >
              {countryOptions()}
            </select>
          </div>
          <div className="kpzi-select__helper" id="parity-help">
            Helper text
          </div>
        </div>
      </div>
    </div>
  ),
};

/** The React adapter, controlled by React state. */
function ReactDemo() {
  const [country, setCountry] = useState('gr');
  const name = COUNTRIES.find(([value]) => value === country)?.[1];
  return (
    <div className="sb-column" style={column}>
      <KpziSelectReact
        label="Ship to"
        name="ship-to"
        value={country}
        onChange={(event) => setCountry(event.currentTarget.value)}
      >
        {countryOptions()}
      </KpziSelectReact>
      <output>{name ? `Shipping to ${name}.` : 'No country chosen.'}</output>
    </div>
  );
}

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactDemo />,
};
