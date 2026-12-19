import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button/index';
import type {} from '../button/jsx';
import './index';
import type {} from './jsx';
import { KpziRadio as KpziRadioReact, KpziRadioGroup as KpziRadioGroupReact } from './react';

interface RadioGroupArgs {
  label: string;
  value: string;
  name: string;
  orientation: 'vertical' | 'horizontal';
  required: boolean;
  disabled: boolean;
  helper: string;
  error: string;
}

const meta: Meta<RadioGroupArgs> = {
  title: 'Components/Radio',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-radio-group>` is a form-associated group of `<kpzi-radio>` options: the user selects exactly one. The group owns the selection, roving focus, arrow keys, form value, validity and reset; each radio renders a native `<input type="radio">`.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible group label (the legend) and the radiogroup’s accessible name.',
    },
    value: {
      control: 'select',
      options: ['', 's', 'm', 'l'],
      description: 'The selected radio’s value. Reflects; the first value is the reset default.',
    },
    name: { control: 'text', description: 'Form field name.' },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      table: { defaultValue: { summary: 'vertical' } },
    },
    required: {
      control: 'boolean',
      description: 'A radio must be selected. Not shown until you set `error` (see #80).',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
    helper: {
      control: 'text',
      description: 'Helper text after the radios. Hidden while `error` is set.',
    },
    error: {
      control: 'text',
      description:
        'Error message: error style, `aria-invalid`, linked with `aria-describedby`, `customError` validity.',
    },
  },
  args: {
    label: 'Size',
    value: 'm',
    name: 'size',
    orientation: 'vertical',
    required: false,
    disabled: false,
    helper: '',
    error: '',
  },
};

export default meta;
type Story = StoryObj<RadioGroupArgs>;

/** The Web Components with every group control. */
export const Playground: Story = {
  render: (args) => (
    <kpzi-radio-group
      label={args.label || undefined}
      value={args.value || undefined}
      name={args.name || undefined}
      orientation={args.orientation}
      required={args.required || undefined}
      disabled={args.disabled || undefined}
      helper={args.helper || undefined}
      error={args.error || undefined}
    >
      <kpzi-radio value="s">Small</kpzi-radio>
      <kpzi-radio value="m">Medium</kpzi-radio>
      <kpzi-radio value="l">Large</kpzi-radio>
    </kpzi-radio-group>
  ),
};

/** Unselected, selected, disabled and disabled selected, in one group and a disabled group. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <kpzi-radio-group label="Delivery" value="standard">
        <kpzi-radio value="standard">Standard (selected)</kpzi-radio>
        <kpzi-radio value="express">Express</kpzi-radio>
        <kpzi-radio value="same-day" disabled>
          Same day (disabled)
        </kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group label="Delivery, disabled group" value="standard" disabled>
        <kpzi-radio value="standard">Standard (selected)</kpzi-radio>
        <kpzi-radio value="express">Express</kpzi-radio>
      </kpzi-radio-group>
    </div>
  ),
};

/** Vertical is the default: one option per 44px row. */
export const Vertical: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <kpzi-radio-group label="Notification frequency" name="frequency">
      <kpzi-radio value="instant">Every new message</kpzi-radio>
      <kpzi-radio value="daily">Daily summary</kpzi-radio>
      <kpzi-radio value="weekly">Weekly summary</kpzi-radio>
      <kpzi-radio value="never">Never</kpzi-radio>
    </kpzi-radio-group>
  ),
};

/** Horizontal: short options side by side, wrapping onto new lines in a narrow container. */
export const Horizontal: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 420px)' }}>
      <kpzi-radio-group label="Size" name="size" orientation="horizontal" value="m">
        <kpzi-radio value="s">Small</kpzi-radio>
        <kpzi-radio value="m">Medium</kpzi-radio>
        <kpzi-radio value="l">Large</kpzi-radio>
      </kpzi-radio-group>
      <div style={{ width: 220 }}>
        <kpzi-radio-group
          label="Size, narrow container"
          orientation="horizontal"
          helper="The options wrap onto a new line."
        >
          <kpzi-radio value="s">Small</kpzi-radio>
          <kpzi-radio value="m">Medium</kpzi-radio>
          <kpzi-radio value="l">Large</kpzi-radio>
          <kpzi-radio value="xl">Extra large</kpzi-radio>
        </kpzi-radio-group>
      </div>
    </div>
  ),
};

/** A preselected option: the group's `value`, or a `checked` radio when the group has none. */
export const Preselected: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <kpzi-radio-group label="Plan (group value)" value="team">
        <kpzi-radio value="personal">Personal</kpzi-radio>
        <kpzi-radio value="team">Team</kpzi-radio>
        <kpzi-radio value="enterprise">Enterprise</kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group label="Plan (checked radio)">
        <kpzi-radio value="personal">Personal</kpzi-radio>
        <kpzi-radio value="team">Team</kpzi-radio>
        <kpzi-radio value="enterprise" checked>
          Enterprise
        </kpzi-radio>
      </kpzi-radio-group>
    </div>
  ),
};

/** Helper text, and an app-set error that replaces it and marks every radio. */
export const HelperAndError: Story = {
  name: 'Helper and error',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 420px)' }}>
      <kpzi-radio-group
        label="Delivery"
        helper="Express orders placed before 2 pm arrive the next working day."
      >
        <kpzi-radio value="standard">Standard, 3 to 5 working days</kpzi-radio>
        <kpzi-radio value="express">Express, next working day</kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group
        label="Payment method"
        required
        helper="You will not be charged until the order ships."
        error="Choose how you want to pay."
      >
        <kpzi-radio value="card">Card</kpzi-radio>
        <kpzi-radio value="paypal">PayPal</kpzi-radio>
        <kpzi-radio value="invoice">Invoice</kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group label="Plan" value="legacy" error="This plan is no longer available.">
        <kpzi-radio value="legacy">Legacy (selected)</kpzi-radio>
        <kpzi-radio value="team">Team</kpzi-radio>
      </kpzi-radio-group>
    </div>
  ),
};

/** Long labels and legends wrap; the circle stays aligned with the first line. */
export const LongLabels: Story = {
  name: 'Long labels',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ width: 'min(100%, 320px)' }}>
      <kpzi-radio-group
        label="What should happen to your files when your subscription ends?"
        helper="You can change this until the last day of your billing period."
      >
        <kpzi-radio value="archive">
          Keep my files in read-only storage for 90 days, then delete them permanently
        </kpzi-radio>
        <kpzi-radio value="export">
          Email me an export of every file and delete the originals
        </kpzi-radio>
        <kpzi-radio value="delete">Datenschutzgrundverordnungskonformitätslöschung</kpzi-radio>
      </kpzi-radio-group>
    </div>
  ),
};

/** In a form: the selected value is submitted under `name`, reset restores the first selection. */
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
      <kpzi-radio-group label="Size" name="size" value="m" orientation="horizontal">
        <kpzi-radio value="s">Small</kpzi-radio>
        <kpzi-radio value="m">Medium</kpzi-radio>
        <kpzi-radio value="l">Large</kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group label="Delivery" name="delivery" required>
        <kpzi-radio value="standard">Standard</kpzi-radio>
        <kpzi-radio value="express">Express</kpzi-radio>
      </kpzi-radio-group>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Place order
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

/**
 * Right-to-left: the circle moves to the start (right) side, horizontal groups run right to left,
 * and Left and Right arrows swap (Right selects the previous option).
 */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="rtl" lang="ar" className="sb-column" style={{ width: 'min(100%, 300px)' }}>
        <kpzi-radio-group label="الحجم" value="m" helper="يمكنك تغيير الحجم لاحقًا.">
          <kpzi-radio value="s">صغير</kpzi-radio>
          <kpzi-radio value="m">متوسط</kpzi-radio>
          <kpzi-radio value="l">كبير</kpzi-radio>
        </kpzi-radio-group>
        <kpzi-radio-group label="التوصيل" orientation="horizontal" error="اختر طريقة التوصيل.">
          <kpzi-radio value="standard">عادي</kpzi-radio>
          <kpzi-radio value="express">سريع</kpzi-radio>
        </kpzi-radio-group>
      </div>
      <div dir="rtl" lang="ar" style={{ width: 'min(100%, 300px)' }}>
        <fieldset className="kpzi-radio-group" role="radiogroup">
          <legend className="kpzi-radio-group__legend">الحجم (HTML/CSS)</legend>
          <label className="kpzi-radio">
            <input className="kpzi-radio__input" type="radio" name="rtl-size" value="s" />
            <span className="kpzi-radio__label">صغير</span>
          </label>
          <label className="kpzi-radio">
            <input
              className="kpzi-radio__input"
              type="radio"
              name="rtl-size"
              value="m"
              defaultChecked
            />
            <span className="kpzi-radio__label">متوسط</span>
          </label>
        </fieldset>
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
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <kpzi-radio-group
            label={theme === 'light' ? 'Light' : 'Dark'}
            value="selected"
            helper="Helper text in text-muted."
          >
            <kpzi-radio value="unselected">Unselected</kpzi-radio>
            <kpzi-radio value="selected">Selected</kpzi-radio>
            <kpzi-radio value="disabled" disabled>
              Disabled
            </kpzi-radio>
          </kpzi-radio-group>
          <kpzi-radio-group label="Disabled group" value="selected" disabled>
            <kpzi-radio value="selected">Selected, disabled</kpzi-radio>
            <kpzi-radio value="other">Unselected, disabled</kpzi-radio>
          </kpzi-radio-group>
          <kpzi-radio-group label="With error" value="selected" error="Error text in danger.">
            <kpzi-radio value="selected">Selected</kpzi-radio>
            <kpzi-radio value="other">Unselected</kpzi-radio>
          </kpzi-radio-group>
        </section>
      ))}
    </div>
  ),
};

/**
 * The HTML/CSS layer on plain native elements: no JavaScript, no Web Component, the same
 * stylesheet the elements adopt. Native radios group by `name`, so the browser supplies the
 * arrow keys and the single Tab stop.
 */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <fieldset className="kpzi-radio-group" role="radiogroup" aria-describedby="html-size-help">
        <legend className="kpzi-radio-group__legend">Size</legend>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="html-size" value="s" />
          <span className="kpzi-radio__label">Small</span>
        </label>
        <label className="kpzi-radio">
          <input
            className="kpzi-radio__input"
            type="radio"
            name="html-size"
            value="m"
            defaultChecked
          />
          <span className="kpzi-radio__label">Medium</span>
        </label>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="html-size" value="l" disabled />
          <span className="kpzi-radio__label">Large (disabled)</span>
        </label>
        <div className="kpzi-radio-group__helper" id="html-size-help">
          Sizes run small.
        </div>
      </fieldset>
      <fieldset
        className="kpzi-radio-group"
        role="radiogroup"
        aria-invalid="true"
        aria-describedby="html-pay-error"
      >
        <legend className="kpzi-radio-group__legend">Payment method</legend>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="html-pay" value="card" required />
          <span className="kpzi-radio__label">Card</span>
        </label>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="html-pay" value="paypal" />
          <span className="kpzi-radio__label">PayPal</span>
        </label>
        <div className="kpzi-radio-group__error" id="html-pay-error">
          Choose how you want to pay.
        </div>
      </fieldset>
      <fieldset className="kpzi-radio-group kpzi-radio-group--horizontal" disabled>
        <legend className="kpzi-radio-group__legend">Disabled fieldset</legend>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="html-off" defaultChecked />
          <span className="kpzi-radio__label">On</span>
        </label>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="html-off" />
          <span className="kpzi-radio__label">Off</span>
        </label>
      </fieldset>
    </div>
  ),
};

/** Web Components and HTML/CSS layer next to each other: they render the same. */
export const HtmlCssParity: Story = {
  name: 'HTML/CSS and Web Component parity',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <kpzi-radio-group label="Web Component" value="b" helper="Helper text">
        <kpzi-radio value="a">Option A</kpzi-radio>
        <kpzi-radio value="b">Option B</kpzi-radio>
      </kpzi-radio-group>
      <fieldset className="kpzi-radio-group" role="radiogroup" aria-describedby="parity-help">
        <legend className="kpzi-radio-group__legend">HTML/CSS layer</legend>
        <label className="kpzi-radio">
          <input className="kpzi-radio__input" type="radio" name="parity" value="a" />
          <span className="kpzi-radio__label">Option A</span>
        </label>
        <label className="kpzi-radio">
          <input
            className="kpzi-radio__input"
            type="radio"
            name="parity"
            value="b"
            defaultChecked
          />
          <span className="kpzi-radio__label">Option B</span>
        </label>
        <div className="kpzi-radio-group__helper" id="parity-help">
          Helper text
        </div>
      </fieldset>
    </div>
  ),
};

/** The React adapters, controlled by React state. */
function ReactDemo() {
  const [size, setSize] = useState('m');
  return (
    <div className="sb-column">
      <KpziRadioGroupReact
        label="Size"
        name="size"
        value={size}
        orientation="horizontal"
        onChange={(event) => setSize(event.currentTarget.value)}
      >
        <KpziRadioReact value="s">Small</KpziRadioReact>
        <KpziRadioReact value="m">Medium</KpziRadioReact>
        <KpziRadioReact value="l">Large</KpziRadioReact>
      </KpziRadioGroupReact>
      <output>Selected: {size}</output>
    </div>
  );
}

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactDemo />,
};
