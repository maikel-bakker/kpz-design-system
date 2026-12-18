import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpzButtonSize, KpzButtonType, KpzButtonVariant } from './kpz-button';
import { KpzButton as KpzButtonReact } from './react';

interface ButtonArgs {
  text: string;
  label: string;
  loadingLabel: string;
  variant: KpzButtonVariant;
  size: KpzButtonSize;
  type: KpzButtonType;
  disabled: boolean;
  loading: boolean;
  fullWidth: boolean;
  name: string;
  value: string;
}

const VARIANTS: KpzButtonVariant[] = ['primary', 'secondary', 'tertiary'];

const meta: Meta<ButtonArgs> = {
  title: 'Components/Button',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpz-button>` is a form-associated Web Component wrapping a native `<button>`. Three action weights (primary, secondary, tertiary), two sizes, disabled and loading states. Use one primary action per meaningful context.',
      },
    },
  },
  argTypes: {
    text: {
      name: 'slot (text)',
      control: 'text',
      description: 'Slotted visible label text. Provides the accessible name unless `label` is set.',
    },
    label: {
      control: 'text',
      description:
        'Accessible-name override, applied as the inner button `aria-label`. Prefer visible text; when used, start with the visible text (WCAG 2.5.3). Host `aria-label` is not forwarded.',
    },
    loadingLabel: {
      name: 'loading-label',
      control: 'text',
      description:
        'Announced through a polite live region when `loading` becomes true; cleared when it ends. English default: localise it.',
      table: { defaultValue: { summary: 'Loading' } },
    },
    variant: {
      control: 'inline-radio',
      options: VARIANTS,
      description: 'Action weight. Invalid values fall back to `secondary`.',
      table: { defaultValue: { summary: 'secondary' } },
    },
    size: {
      control: 'inline-radio',
      options: ['md', 'sm'],
      table: { defaultValue: { summary: 'md' } },
    },
    type: {
      control: 'inline-radio',
      options: ['button', 'submit', 'reset'],
      table: { defaultValue: { summary: 'button' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
    loading: {
      control: 'boolean',
      description: 'Busy: stays focusable, activation suppressed, spinner shown, `loading-label` announced.',
      table: { defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      name: 'full-width',
      control: 'boolean',
      description: 'Stretch to the container width (narrow and mobile layouts).',
      table: { defaultValue: { summary: 'false' } },
    },
    name: { control: 'text', description: 'Submitted with `value` when this button submits its form.' },
    value: { control: 'text' },
  },
  args: {
    text: 'Save changes',
    label: '',
    loadingLabel: '',
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    fullWidth: false,
    name: '',
    value: '',
  },
};

export default meta;
type Story = StoryObj<ButtonArgs>;

export const Playground: Story = {
  render: ({ text, label, loadingLabel, fullWidth, disabled, loading, name, value, ...attrs }) => (
    <kpz-button
      {...attrs}
      label={label || undefined}
      loading-label={loadingLabel || undefined}
      name={name || undefined}
      value={value || undefined}
      disabled={disabled || undefined}
      loading={loading || undefined}
      full-width={fullWidth || undefined}
    >
      {text}
    </kpz-button>
  ),
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row">
      <kpz-button variant="primary">Save changes</kpz-button>
      <kpz-button variant="secondary">Cancel</kpz-button>
      <kpz-button variant="tertiary">Learn more</kpz-button>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <kpz-button variant={variant} size="md">
            Medium {variant}
          </kpz-button>
          <kpz-button variant={variant} size="sm">
            Small {variant}
          </kpz-button>
        </div>
      ))}
    </div>
  ),
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <kpz-button variant={variant}>Save draft</kpz-button>
          <kpz-button variant={variant} disabled>
            Save draft
          </kpz-button>
          <kpz-button variant={variant} loading>
            Save draft
          </kpz-button>
        </div>
      ))}
    </div>
  ),
};

export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 240 }}>
      <kpz-button variant="primary">Save changes and continue to payment details</kpz-button>
      <kpz-button variant="secondary">Datenschutzeinstellungen speichern</kpz-button>
      <kpz-button variant="tertiary" lang="de">
        Rechtsschutzversicherungsgesellschaften vergleichen
      </kpz-button>
      <kpz-button variant="primary" loading>
        Save changes and continue to payment details
      </kpz-button>
    </div>
  ),
};

export const FullWidth: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 320px)' }}>
      <kpz-button variant="primary" full-width>
        Continue
      </kpz-button>
      <kpz-button variant="secondary" full-width>
        Back
      </kpz-button>
    </div>
  ),
};

function InFormDemo() {
  const [result, setResult] = useState('Nothing submitted yet.');
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const native = event.nativeEvent as SubmitEvent;
    const data = new FormData(event.currentTarget);
    const entries = [...data.entries()].map(([key, value]) => `${key}=${String(value)}`).join(', ');
    const submitter = native.submitter?.textContent?.trim() ?? 'unknown';
    setResult(`Submitted by "${submitter}": ${entries}`);
  };
  return (
    <form className="sb-column" style={{ width: 'min(100%, 320px)' }} onSubmit={onSubmit} onReset={() => setResult('Form reset.')}>
      <label className="sb-column" style={{ gap: 'var(--kpz-space-1)' }}>
        Display name
        <input name="displayName" defaultValue="Maria" />
      </label>
      <div className="sb-row">
        <kpz-button variant="primary" type="submit" name="intent" value="save">
          Save profile
        </kpz-button>
        <kpz-button variant="secondary" type="reset">
          Reset
        </kpz-button>
      </div>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpz-button variant="secondary" type="submit">
          Cannot submit
        </kpz-button>
      </fieldset>
      <output role="status" aria-live="polite" data-testid="form-result">
        {result}
      </output>
    </form>
  );
}

export const InForm: Story = {
  parameters: { controls: { disable: true } },
  render: () => <InFormDemo />,
};

export const ActionGroup: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-surface sb-column" style={{ width: 'min(100%, 560px)' }}>
      <p style={{ margin: 0 }}>You have unsaved changes to this invoice.</p>
      {/* Order and alignment are provisional: left-aligned, primary first (no KPZ rule yet). */}
      <div className="sb-row">
        <kpz-button variant="primary">Send invoice</kpz-button>
        <kpz-button variant="secondary">Save draft</kpz-button>
        <kpz-button variant="tertiary">Preview</kpz-button>
      </div>
    </div>
  ),
};

function LoadingAnnouncementDemo() {
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState('');
  const save = () => {
    setResult('');
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      // The result message is the page's job; the button only announces that loading started.
      setResult('Invoice saved.');
    }, 2000);
  };
  return (
    <div className="sb-column" style={{ width: 'min(100%, 320px)' }}>
      <kpz-button
        variant="primary"
        loading={saving || undefined}
        loading-label="Saving invoice"
        onClick={save}
        data-testid="save"
      >
        Save invoice
      </kpz-button>
      <p role="status" style={{ margin: 0 }} data-testid="page-result">
        {result}
      </p>
    </div>
  );
}

export const LoadingAnnouncement: Story = {
  name: 'Loading announcement',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'When `loading` becomes true the button announces its `loading-label` ("Saving invoice") through a polite live region; it clears when loading ends. The completion message ("Invoice saved.") is announced by the page in its own status region.',
      },
    },
  },
  render: () => <LoadingAnnouncementDemo />,
};

export const AccessibleNameOverride: Story = {
  name: 'Accessible name override',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Repeated visible text ("Edit") gets a distinguishing accessible name through `label`. The override starts with the visible text so speech-input users can still say what they see (WCAG 2.5.3).',
      },
    },
  },
  render: () => (
    <ul className="sb-column" style={{ listStyle: 'none', margin: 0, padding: 0, width: 'min(100%, 360px)' }}>
      {['INV-1042', 'INV-1043'].map((invoice) => (
        <li className="sb-row" key={invoice} style={{ justifyContent: 'space-between' }}>
          <span>Invoice {invoice}</span>
          <kpz-button variant="tertiary" size="sm" label={`Edit invoice ${invoice}`}>
            Edit
          </kpz-button>
        </li>
      ))}
    </ul>
  ),
};

export const Themes: Story = {
  name: 'Light and dark',
  parameters: {
    controls: { disable: true },
    layout: 'padded',
    docs: {
      description: {
        story:
          'Both themes side by side. `data-kpz-theme` on any element scopes a theme to that section, and the Web Component inside follows it with no extra code. Use the Theme toolbar to switch the whole page.',
      },
    },
  },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpz-theme={theme}
          className="sb-column"
          style={{
            padding: 'var(--kpz-space-6)',
            borderRadius: 'var(--kpz-radius-lg)',
            border: 'var(--kpz-border-width-thin) solid var(--kpz-color-border)',
            background: 'var(--kpz-color-canvas)',
            color: 'var(--kpz-color-text)',
          }}
        >
          <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          {VARIANTS.map((variant) => (
            <div className="sb-row" key={variant}>
              <kpz-button variant={variant}>Save draft</kpz-button>
              <kpz-button variant={variant} disabled>
                Save draft
              </kpz-button>
              <kpz-button variant={variant} loading>
                Save draft
              </kpz-button>
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The HTML/CSS layer on plain native `<button>` elements: no JavaScript, no Web Component. These use the same stylesheet (`button.css`) that `<kpz-button>` adopts in its shadow root. Loading here is only the visual state: blocking activation and announcing it are up to you.',
      },
    },
  },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <button type="button" className={`kpz-button kpz-button--${variant}`}>
            Save draft
          </button>
          <button type="button" className={`kpz-button kpz-button--${variant} kpz-button--sm`}>
            Save draft
          </button>
          <button type="button" className={`kpz-button kpz-button--${variant}`} disabled>
            Save draft
          </button>
          <button type="button" className={`kpz-button kpz-button--${variant}`} aria-busy="true" aria-disabled="true">
            <span className="kpz-button__label">Save draft</span>
            <span className="kpz-button__spinner" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  ),
};

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row">
      <KpzButtonReact variant="primary" onClick={() => console.log('clicked')}>
        Save changes
      </KpzButtonReact>
      <KpzButtonReact variant="secondary" loading loadingLabel="Uploading file">
        Uploading
      </KpzButtonReact>
      <KpzButtonReact variant="tertiary" disabled>
        Learn more
      </KpzButtonReact>
    </div>
  ),
};
