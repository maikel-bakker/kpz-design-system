import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button/index';
import type {} from '../button/jsx';
import './index';
import type {} from './jsx';
import { KpziCheckbox as KpziCheckboxReact } from './react';

interface CheckboxArgs {
  text: string;
  label: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  required: boolean;
  name: string;
  value: string;
  helper: string;
  error: string;
}

const meta: Meta<CheckboxArgs> = {
  title: 'Components/Checkbox',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-checkbox>` is a form-associated Web Component wrapping a native `<input type="checkbox">`: one independent yes/no choice, or one option of several that can all be selected. Checked, unchecked and indeterminate, with helper and error text.',
      },
    },
  },
  argTypes: {
    text: {
      name: 'slot (text)',
      control: 'text',
      description:
        'Slotted visible label text. Provides the accessible name unless `label` is set.',
    },
    label: {
      control: 'text',
      description:
        'Accessible-name override, applied as the inner input `aria-label`. Prefer visible text; when used, start with the visible text (WCAG 2.5.3). Host `aria-label` is not forwarded.',
    },
    checked: {
      control: 'boolean',
      description:
        'Current state. Reflects; the value when first connected is what a form reset restores.',
      table: { defaultValue: { summary: 'false' } },
    },
    indeterminate: {
      control: 'boolean',
      description: 'Mixed state (dash). Cleared when the user toggles the box.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
    required: {
      control: 'boolean',
      description:
        'Must be checked for the form to be valid. Not shown until you set `error` (see #80).',
      table: { defaultValue: { summary: 'false' } },
    },
    name: { control: 'text', description: 'Form field name. Submitted only while checked.' },
    value: {
      control: 'text',
      description: 'Submitted with `name` while checked.',
      table: { defaultValue: { summary: 'on' } },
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
  },
  args: {
    text: 'Email me about new features',
    label: '',
    checked: false,
    indeterminate: false,
    disabled: false,
    required: false,
    name: 'updates',
    value: 'yes',
    helper: '',
    error: '',
  },
};

export default meta;
type Story = StoryObj<CheckboxArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: (args) => (
    <kpzi-checkbox
      checked={args.checked || undefined}
      indeterminate={args.indeterminate || undefined}
      disabled={args.disabled || undefined}
      required={args.required || undefined}
      name={args.name || undefined}
      value={args.value || undefined}
      helper={args.helper || undefined}
      error={args.error || undefined}
      label={args.label || undefined}
    >
      {args.text}
    </kpzi-checkbox>
  ),
};

/** Unchecked, checked and indeterminate, each enabled and disabled. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-checkbox>Unchecked</kpzi-checkbox>
        <kpzi-checkbox checked>Checked</kpzi-checkbox>
        <kpzi-checkbox indeterminate>Indeterminate</kpzi-checkbox>
      </div>
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-checkbox disabled>Unchecked, disabled</kpzi-checkbox>
        <kpzi-checkbox checked disabled>
          Checked, disabled
        </kpzi-checkbox>
        <kpzi-checkbox indeterminate disabled>
          Indeterminate, disabled
        </kpzi-checkbox>
      </div>
    </div>
  ),
};

/** Helper text, and an app-set error that replaces it. */
export const HelperAndError: Story = {
  name: 'Helper and error',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 420px)' }}>
      <kpzi-checkbox name="digest" helper="One email on the first Monday of each month.">
        Send me the monthly digest
      </kpzi-checkbox>
      <kpzi-checkbox
        name="terms"
        required
        helper="You can read them before you continue."
        error="Accept the terms and conditions to create your account."
      >
        I accept the terms and conditions
      </kpzi-checkbox>
      <kpzi-checkbox name="terms-checked" checked error="This choice is no longer available.">
        Keep my old plan
      </kpzi-checkbox>
    </div>
  ),
};

/** Long labels wrap; the box stays aligned with the first line. Long words break to fit. */
export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 320px)', gap: 0 }}>
      <kpzi-checkbox helper="We never share your address with advertisers or third parties.">
        Share my anonymised usage data with the product team so they can improve search results
      </kpzi-checkbox>
      <kpzi-checkbox>Datenschutzgrundverordnungskonformitätserklärung</kpzi-checkbox>
    </div>
  ),
};

/**
 * The recommended group pattern: a `<fieldset>` with a `<legend>` that names the question, one
 * checkbox per option. A parent checkbox can show `indeterminate` when only some are checked.
 */
function GroupDemo() {
  const toppings = ['Mushrooms', 'Olives', 'Red onion', 'Fresh basil'];
  const [selected, setSelected] = useState<string[]>(['Olives']);
  const all = selected.length === toppings.length;
  const some = selected.length > 0 && !all;
  return (
    <fieldset
      className="sb-column"
      style={{
        gap: 0,
        margin: 0,
        padding: 'var(--kpzi-space-4)',
        border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
        borderRadius: 'var(--kpzi-radius-md)',
        font: 'var(--kpzi-type-body)',
        color: 'var(--kpzi-color-text)',
      }}
    >
      <legend style={{ font: 'var(--kpzi-type-title)', paddingInline: 'var(--kpzi-space-1)' }}>
        Toppings
      </legend>
      <kpzi-checkbox
        checked={all || undefined}
        indeterminate={some || undefined}
        onChange={(event) => setSelected(event.currentTarget.checked ? toppings : [])}
      >
        All toppings
      </kpzi-checkbox>
      <div style={{ paddingInlineStart: 'var(--kpzi-space-8)' }}>
        {toppings.map((topping) => (
          <kpzi-checkbox
            key={topping}
            name="toppings"
            value={topping.toLowerCase().replaceAll(' ', '-')}
            checked={selected.includes(topping) || undefined}
            onChange={(event) => {
              const checked = event.currentTarget.checked;
              setSelected((current) =>
                checked
                  ? toppings.filter((t) => t === topping || current.includes(t))
                  : current.filter((t) => t !== topping),
              );
            }}
          >
            {topping}
          </kpzi-checkbox>
        ))}
      </div>
    </fieldset>
  );
}

export const Group: Story = {
  name: 'Group in a fieldset',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ width: 'min(100%, 360px)' }}>
      <GroupDemo />
    </div>
  ),
};

/** In a form: the value is submitted while checked, reset restores the initial state. */
function FormDemo() {
  const [submitted, setSubmitted] = useState('');
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(
      JSON.stringify(
        [...new FormData(event.currentTarget).entries()].map(
          ([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`,
        ),
      ),
    );
  };
  return (
    <form className="sb-column" style={{ width: 'min(100%, 420px)' }} onSubmit={onSubmit}>
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-checkbox name="updates" value="yes" checked>
          Email me about new features
        </kpzi-checkbox>
        <kpzi-checkbox name="terms" value="accepted" required>
          I accept the terms and conditions
        </kpzi-checkbox>
      </div>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Create account
        </kpzi-button>
        <kpzi-button type="reset">Reset</kpzi-button>
      </div>
      <output style={{ font: 'var(--kpzi-type-code)' }}>{submitted || 'Not submitted yet'}</output>
    </form>
  );
}

export const InForm: Story = {
  name: 'In a form',
  parameters: { controls: { disable: true } },
  render: () => <FormDemo />,
};

/** Right-to-left: the box moves to the start (right) side; the check mark does not mirror. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="rtl" lang="ar" className="sb-column" style={{ gap: 0, width: 'min(100%, 280px)' }}>
        <kpzi-checkbox checked helper="رسالة واحدة في الشهر.">
          أرسل لي النشرة الشهرية
        </kpzi-checkbox>
        <kpzi-checkbox indeterminate>كل الإضافات</kpzi-checkbox>
        <kpzi-checkbox error="يجب قبول الشروط للمتابعة.">أوافق على الشروط</kpzi-checkbox>
      </div>
      <div dir="rtl" lang="ar" className="sb-column" style={{ gap: 0, width: 'min(100%, 280px)' }}>
        <label className="kpzi-checkbox">
          <input className="kpzi-checkbox__input" type="checkbox" defaultChecked />
          <span className="kpzi-checkbox__label">أرسل لي النشرة الشهرية (HTML/CSS)</span>
        </label>
      </div>
    </div>
  ),
};

/** Accessible-name override: visible text stays the start of the name (WCAG 2.5.3). */
export const AccessibleNameOverride: Story = {
  name: 'Accessible name override',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ gap: 0 }}>
      <kpzi-checkbox label="Select invoice INV-1042">Select</kpzi-checkbox>
      <kpzi-checkbox label="Select invoice INV-1043">Select</kpzi-checkbox>
    </div>
  ),
};

/** A `<label for>` in the page names the box and toggles it, as for a native checkbox. */
export const ExternalLabel: Story = {
  name: 'External label',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row">
      <label htmlFor="external-label-terms">I accept the terms and conditions</label>
      <kpzi-checkbox id="external-label-terms"></kpzi-checkbox>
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
            gap: 0,
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          <kpzi-checkbox>Unchecked</kpzi-checkbox>
          <kpzi-checkbox checked>Checked</kpzi-checkbox>
          <kpzi-checkbox indeterminate>Indeterminate</kpzi-checkbox>
          <kpzi-checkbox checked disabled>
            Checked, disabled
          </kpzi-checkbox>
          <kpzi-checkbox disabled>Unchecked, disabled</kpzi-checkbox>
          <kpzi-checkbox helper="Helper text in text-muted.">With helper</kpzi-checkbox>
          <kpzi-checkbox checked error="Error text in danger.">
            With error
          </kpzi-checkbox>
        </section>
      ))}
    </div>
  ),
};

/**
 * The HTML/CSS layer on plain native elements: no JavaScript, no Web Component, the same
 * stylesheet `<kpzi-checkbox>` adopts. Indeterminate has no HTML attribute, so this story sets
 * the property from a ref, as a page script would.
 */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div className="sb-column" style={{ gap: 0 }}>
        <label className="kpzi-checkbox">
          <input className="kpzi-checkbox__input" type="checkbox" name="a" />
          <span className="kpzi-checkbox__label">Unchecked</span>
        </label>
        <label className="kpzi-checkbox">
          <input className="kpzi-checkbox__input" type="checkbox" name="b" defaultChecked />
          <span className="kpzi-checkbox__label">Checked</span>
        </label>
        <label className="kpzi-checkbox">
          <input
            className="kpzi-checkbox__input"
            type="checkbox"
            name="c"
            ref={(input) => {
              if (input) input.indeterminate = true;
            }}
          />
          <span className="kpzi-checkbox__label">Indeterminate</span>
        </label>
        <label className="kpzi-checkbox">
          <input className="kpzi-checkbox__input" type="checkbox" name="d" disabled />
          <span className="kpzi-checkbox__label">Unchecked, disabled</span>
        </label>
        <label className="kpzi-checkbox">
          <input
            className="kpzi-checkbox__input"
            type="checkbox"
            name="e"
            defaultChecked
            disabled
          />
          <span className="kpzi-checkbox__label">Checked, disabled</span>
        </label>
      </div>
      <div className="sb-column" style={{ gap: 0, width: 'min(100%, 420px)' }}>
        <label className="kpzi-checkbox">
          <input
            className="kpzi-checkbox__input"
            type="checkbox"
            name="digest"
            aria-describedby="html-digest-help"
          />
          <span className="kpzi-checkbox__label">Send me the monthly digest</span>
        </label>
        <div className="kpzi-checkbox__helper" id="html-digest-help">
          One email on the first Monday of each month.
        </div>
        <label className="kpzi-checkbox">
          <input
            className="kpzi-checkbox__input"
            type="checkbox"
            name="terms"
            aria-invalid="true"
            aria-describedby="html-terms-error"
          />
          <span className="kpzi-checkbox__label">I accept the terms and conditions</span>
        </label>
        <div className="kpzi-checkbox__error" id="html-terms-error">
          Accept the terms and conditions to create your account.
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
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-checkbox checked helper="Helper text">
          Web Component
        </kpzi-checkbox>
      </div>
      <div className="sb-column" style={{ gap: 0 }}>
        <label className="kpzi-checkbox">
          <input
            className="kpzi-checkbox__input"
            type="checkbox"
            defaultChecked
            aria-describedby="parity-help"
          />
          <span className="kpzi-checkbox__label">HTML/CSS layer</span>
        </label>
        <div className="kpzi-checkbox__helper" id="parity-help">
          Helper text
        </div>
      </div>
    </div>
  ),
};

/** The React adapter, controlled by React state. */
function ReactDemo() {
  const [checked, setChecked] = useState(true);
  return (
    <div className="sb-column" style={{ gap: 0 }}>
      <KpziCheckboxReact
        name="updates"
        checked={checked}
        helper={checked ? 'You will get product news.' : 'You will not get product news.'}
        onChange={(event) => setChecked(event.currentTarget.checked)}
      >
        Email me about new features
      </KpziCheckboxReact>
      <KpziCheckboxReact disabled>Disabled</KpziCheckboxReact>
    </div>
  );
}

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactDemo />,
};
