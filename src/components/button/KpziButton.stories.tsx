import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziButtonSize, KpziButtonType, KpziButtonVariant } from './kpzi-button';
import { KpziButton as KpziButtonReact } from './react';

interface ButtonArgs {
  text: string;
  label: string;
  loadingLabel: string;
  variant: KpziButtonVariant;
  size: KpziButtonSize;
  type: KpziButtonType;
  disabled: boolean;
  loading: boolean;
  fullWidth: boolean;
  name: string;
  value: string;
}

const VARIANTS: KpziButtonVariant[] = ['primary', 'secondary', 'tertiary', 'danger'];

const meta: Meta<ButtonArgs> = {
  title: 'Components/Button',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-button>` is a form-associated Web Component wrapping a native `<button>`. Three action weights (primary, secondary, tertiary), a danger variant for the confirming action of a destructive choice, two sizes, disabled and loading states. Use one primary action per meaningful context.',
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
      description:
        'Action weight, or `danger` for the confirming action of a destructive choice. Invalid values fall back to `secondary`.',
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
      description:
        'Busy: stays focusable, activation suppressed, spinner shown, `loading-label` announced.',
      table: { defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      name: 'full-width',
      control: 'boolean',
      description: 'Stretch to the container width (narrow and mobile layouts).',
      table: { defaultValue: { summary: 'false' } },
    },
    name: {
      control: 'text',
      description: 'Submitted with `value` when this button submits its form.',
    },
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
    <kpzi-button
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
    </kpzi-button>
  ),
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row">
      <kpzi-button variant="primary">Save changes</kpzi-button>
      <kpzi-button variant="secondary">Cancel</kpzi-button>
      <kpzi-button variant="tertiary">Learn more</kpzi-button>
      <kpzi-button variant="danger">Delete 3 files</kpzi-button>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <kpzi-button variant={variant} size="md">
            Medium {variant}
          </kpzi-button>
          <kpzi-button variant={variant} size="sm">
            Small {variant}
          </kpzi-button>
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
          <kpzi-button variant={variant}>Save draft</kpzi-button>
          <kpzi-button variant={variant} disabled>
            Save draft
          </kpzi-button>
          <kpzi-button variant={variant} loading>
            Save draft
          </kpzi-button>
        </div>
      ))}
    </div>
  ),
};

export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 240 }}>
      <kpzi-button variant="primary">Save changes and continue to payment details</kpzi-button>
      <kpzi-button variant="secondary">Datenschutzeinstellungen speichern</kpzi-button>
      <kpzi-button variant="tertiary" lang="de">
        Rechtsschutzversicherungsgesellschaften vergleichen
      </kpzi-button>
      <kpzi-button variant="primary" loading>
        Save changes and continue to payment details
      </kpzi-button>
    </div>
  ),
};

export const FullWidth: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 320px)' }}>
      <kpzi-button variant="primary" full-width>
        Continue
      </kpzi-button>
      <kpzi-button variant="secondary" full-width>
        Back
      </kpzi-button>
    </div>
  ),
};

function InFormDemo() {
  const [result, setResult] = useState('Nothing submitted yet.');
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const native = event.nativeEvent as SubmitEvent;
    const data = new FormData(event.currentTarget);
    const entries = [...data.entries()]
      .map(([key, value]) => `${key}=${typeof value === 'string' ? value : value.name}`)
      .join(', ');
    const submitter = (native.submitter as HTMLButtonElement | null)?.value ?? 'unknown';
    setResult(`Submitted by "${submitter}": ${entries}`);
  };
  return (
    <form
      className="sb-column"
      style={{ width: 'min(100%, 320px)' }}
      onSubmit={onSubmit}
      onReset={() => setResult('Form reset.')}
    >
      <label className="sb-column" style={{ gap: 'var(--kpzi-space-1)' }}>
        Display name
        <input name="displayName" defaultValue="Maria" />
      </label>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit" name="intent" value="save">
          Save profile
        </kpzi-button>
        <kpzi-button variant="secondary" type="reset">
          Reset
        </kpzi-button>
      </div>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-button variant="secondary" type="submit">
          Cannot submit
        </kpzi-button>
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
      {/* Order and alignment are provisional: left-aligned, primary first (no KPZI rule yet). */}
      <div className="sb-row">
        <kpzi-button variant="primary">Send invoice</kpzi-button>
        <kpzi-button variant="secondary">Save draft</kpzi-button>
        <kpzi-button variant="tertiary">Preview</kpzi-button>
      </div>
    </div>
  ),
};

export const DestructiveConfirmation: Story = {
  name: 'Destructive confirmation',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The one job of `danger`: the confirming action of a destructive choice, next to a normal Cancel. The question names the action and its object, the text says what cannot be undone, and the button repeats the verb with the object ("Delete 3 files", not "OK"). In a real page this sits in an alert dialog (see Dialog).',
      },
    },
  },
  render: () => (
    <div
      className="sb-surface sb-column"
      role="group"
      aria-labelledby="destructive-question"
      style={{ width: 'min(100%, 480px)' }}
    >
      <strong id="destructive-question">Delete 3 files permanently?</strong>
      <p style={{ margin: 0 }}>
        The files are removed for everyone in the workspace. You cannot undo this.
      </p>
      <div className="sb-row" style={{ justifyContent: 'flex-end' }}>
        <kpzi-button variant="tertiary">Cancel</kpzi-button>
        <kpzi-button variant="danger">Delete 3 files</kpzi-button>
      </div>
    </div>
  ),
};

export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Every variant right-to-left, including loading. The button has no direction-specific CSS: padding is logical, and the spinner is centred and symmetric, so it needs no mirroring.',
      },
    },
  },
  render: () => (
    <div dir="rtl" lang="ar" className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <kpzi-button variant={variant}>
            {variant === 'danger' ? 'حذف 3 ملفات' : 'حفظ المسودة'}
          </kpzi-button>
          <kpzi-button variant={variant} size="sm">
            {variant === 'danger' ? 'حذف 3 ملفات' : 'حفظ المسودة'}
          </kpzi-button>
          <kpzi-button
            variant={variant}
            loading
            loading-label={variant === 'danger' ? 'جارٍ الحذف' : 'جارٍ الحفظ'}
          >
            {variant === 'danger' ? 'حذف 3 ملفات' : 'حفظ المسودة'}
          </kpzi-button>
        </div>
      ))}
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
      <kpzi-button
        variant="primary"
        loading={saving || undefined}
        loading-label="Saving invoice"
        onClick={save}
        data-testid="save"
      >
        Save invoice
      </kpzi-button>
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
    <ul
      className="sb-column"
      style={{ listStyle: 'none', margin: 0, padding: 0, width: 'min(100%, 360px)' }}
    >
      {['INV-1042', 'INV-1043'].map((invoice) => (
        <li className="sb-row" key={invoice} style={{ justifyContent: 'space-between' }}>
          <span>Invoice {invoice}</span>
          <kpzi-button variant="tertiary" size="sm" label={`Edit invoice ${invoice}`}>
            Edit
          </kpzi-button>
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
          'Both themes side by side. `data-kpzi-theme` on any element scopes a theme to that section, and the Web Component inside follows it with no extra code. Use the Theme toolbar to switch the whole page.',
      },
    },
  },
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
          <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          {VARIANTS.map((variant) => (
            <div className="sb-row" key={variant}>
              <kpzi-button variant={variant}>Save draft</kpzi-button>
              <kpzi-button variant={variant} disabled>
                Save draft
              </kpzi-button>
              <kpzi-button variant={variant} loading>
                Save draft
              </kpzi-button>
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
          'The HTML/CSS layer on plain native `<button>` elements: no JavaScript, no Web Component. These use the same stylesheet (`button.css`) that `<kpzi-button>` adopts in its shadow root. Loading here is only the visual state: blocking activation and announcing it are up to you.',
      },
    },
  },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <button type="button" className={`kpzi-button kpzi-button--${variant}`}>
            Save draft
          </button>
          <button type="button" className={`kpzi-button kpzi-button--${variant} kpzi-button--sm`}>
            Save draft
          </button>
          <button type="button" className={`kpzi-button kpzi-button--${variant}`} disabled>
            Save draft
          </button>
          <button
            type="button"
            className={`kpzi-button kpzi-button--${variant}`}
            aria-busy="true"
            aria-disabled="true"
          >
            <span className="kpzi-button__label">Save draft</span>
            <span className="kpzi-button__spinner" aria-hidden="true" />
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
      <KpziButtonReact variant="primary" onClick={() => console.log('clicked')}>
        Save changes
      </KpziButtonReact>
      <KpziButtonReact variant="secondary" loading loadingLabel="Uploading file">
        Uploading
      </KpziButtonReact>
      <KpziButtonReact variant="tertiary" disabled>
        Learn more
      </KpziButtonReact>
    </div>
  ),
};
