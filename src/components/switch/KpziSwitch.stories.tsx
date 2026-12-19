import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziSwitchLabelPosition } from './kpzi-switch';
import { SWITCH_LABEL_POSITIONS } from './kpzi-switch.css';
import { KpziSwitch as KpziSwitchReact } from './react';

interface SwitchArgs {
  text: string;
  label: string;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  name: string;
  value: string;
  helper: string;
  error: string;
  labelPosition: KpziSwitchLabelPosition;
}

const meta: Meta<SwitchArgs> = {
  title: 'Components/Switch',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-switch>` is a form-associated Web Component wrapping a native `<input type="checkbox" role="switch">`: one setting that turns on or off and takes effect at once. On and off, with helper and error text.',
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
        'On when true. Reflects; the value when first connected is what a form reset restores.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
    required: {
      control: 'boolean',
      description:
        'Must be on for the form to be valid. Not shown until you set `error` (see #80).',
      table: { defaultValue: { summary: 'false' } },
    },
    name: { control: 'text', description: 'Form field name. Submitted only while on.' },
    value: {
      control: 'text',
      description: 'Submitted with `name` while on.',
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
    labelPosition: {
      name: 'label-position',
      control: 'inline-radio',
      options: SWITCH_LABEL_POSITIONS,
      description:
        '`end`: switch first, label after it. `start`: label first, switch at the end of a full-width row (settings lists).',
      table: { defaultValue: { summary: 'end' } },
    },
  },
  args: {
    text: 'Wi-Fi',
    label: '',
    checked: false,
    disabled: false,
    required: false,
    name: 'wifi',
    value: '',
    helper: '',
    error: '',
    labelPosition: 'end',
  },
};

export default meta;
type Story = StoryObj<SwitchArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: (args) => (
    <div style={{ width: 'min(100%, 360px)' }}>
      <kpzi-switch
        checked={args.checked || undefined}
        disabled={args.disabled || undefined}
        required={args.required || undefined}
        name={args.name || undefined}
        value={args.value || undefined}
        helper={args.helper || undefined}
        error={args.error || undefined}
        label={args.label || undefined}
        label-position={args.labelPosition}
      >
        {args.text}
      </kpzi-switch>
    </div>
  ),
};

/** Off and on, each enabled and disabled. */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-switch>Off</kpzi-switch>
        <kpzi-switch checked>On</kpzi-switch>
      </div>
      <div className="sb-column" style={{ gap: 0 }}>
        <kpzi-switch disabled>Off, disabled</kpzi-switch>
        <kpzi-switch checked disabled>
          On, disabled
        </kpzi-switch>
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
      <kpzi-switch name="sync" checked helper="Keeps your bookmarks the same on every device.">
        Sync bookmarks
      </kpzi-switch>
      <kpzi-switch
        name="backup"
        helper="Backs up your photos every night."
        error="Connect to Wi-Fi to turn on backup."
      >
        Photo backup
      </kpzi-switch>
      <kpzi-switch name="hotspot" checked error="Your plan does not include a hotspot.">
        Personal hotspot
      </kpzi-switch>
    </div>
  ),
};

/** Long labels wrap; the switch stays aligned with the first line. Long words break to fit. */
export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 320px)', gap: 0 }}>
      <kpzi-switch helper="Files you delete stay in the bin for 30 days before they go for good.">
        Automatically empty the bin and remove old versions of files you have not opened this year
      </kpzi-switch>
      <kpzi-switch>Datenschutzgrundverordnungskonformitätserklärung</kpzi-switch>
    </div>
  ),
};

const panel: CSSProperties = {
  boxSizing: 'border-box',
  width: 'min(100%, 420px)',
  margin: 0,
  padding: 'var(--kpzi-space-2) var(--kpzi-space-4)',
  border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
  borderRadius: 'var(--kpzi-radius-lg)',
  background: 'var(--kpzi-color-surface)',
  color: 'var(--kpzi-color-text)',
  font: 'var(--kpzi-type-body)',
};

/**
 * A settings list: each switch applies at once, so there is no Save button. `label-position="start"`
 * puts the label first and the switch at the end of the row, as in M3 lists.
 */
function SettingsDemo() {
  const [wifi, setWifi] = useState(true);
  return (
    <section style={panel} aria-labelledby="settings-heading">
      <h2
        id="settings-heading"
        style={{ font: 'var(--kpzi-type-title)', margin: 'var(--kpzi-space-2) 0' }}
      >
        Connections
      </h2>
      <kpzi-switch
        label-position="start"
        checked={wifi || undefined}
        helper={wifi ? 'Connected to Home' : 'Off'}
        onChange={(event) => setWifi(event.currentTarget.checked)}
      >
        Wi-Fi
      </kpzi-switch>
      <kpzi-switch label-position="start">Bluetooth</kpzi-switch>
      <kpzi-switch label-position="start" helper="Turns off Wi-Fi and Bluetooth.">
        Airplane mode
      </kpzi-switch>
      <kpzi-switch label-position="start" disabled helper="Your plan does not include a hotspot.">
        Personal hotspot
      </kpzi-switch>
    </section>
  );
}

export const SettingsList: Story = {
  name: 'Settings list',
  parameters: { controls: { disable: true } },
  render: () => <SettingsDemo />,
};

/** Label first, switch at the end of the row. The default is the other way round. */
export const LabelPosition: Story = {
  name: 'Label position',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-switch checked>Label at the end (default)</kpzi-switch>
      <kpzi-switch checked label-position="start" helper="Helper text stays under the label.">
        Label at the start
      </kpzi-switch>
    </div>
  ),
};

/** Right-to-left: off is on the right, on is on the left, and the label is on the left. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <div dir="rtl" lang="ar" className="sb-column" style={{ gap: 0, width: 'min(100%, 300px)' }}>
        <kpzi-switch>الواي فاي</kpzi-switch>
        <kpzi-switch checked helper="متصل بشبكة المنزل.">
          البلوتوث
        </kpzi-switch>
        <kpzi-switch error="اتصل بشبكة واي فاي لتشغيل النسخ الاحتياطي.">
          النسخ الاحتياطي للصور
        </kpzi-switch>
        <kpzi-switch label-position="start" checked>
          الوضع الداكن
        </kpzi-switch>
      </div>
      <div dir="rtl" lang="ar" className="sb-column" style={{ gap: 0, width: 'min(100%, 300px)' }}>
        <label className="kpzi-switch">
          <input className="kpzi-switch__input" type="checkbox" role="switch" />
          <span className="kpzi-switch__label">الواي فاي (HTML/CSS)</span>
        </label>
        <label className="kpzi-switch">
          <input className="kpzi-switch__input" type="checkbox" role="switch" defaultChecked />
          <span className="kpzi-switch__label">البلوتوث (HTML/CSS)</span>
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
      <kpzi-switch label="Enable rule Archive newsletters" checked>
        Enable
      </kpzi-switch>
      <kpzi-switch label="Enable rule Flag messages from my manager">Enable</kpzi-switch>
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
          <kpzi-switch>Off</kpzi-switch>
          <kpzi-switch checked>On</kpzi-switch>
          <kpzi-switch disabled>Off, disabled</kpzi-switch>
          <kpzi-switch checked disabled>
            On, disabled
          </kpzi-switch>
          <kpzi-switch helper="Helper text in text-muted.">With helper</kpzi-switch>
          <kpzi-switch error="Error text in danger.">Off, with error</kpzi-switch>
          <kpzi-switch checked error="Error text in danger.">
            On, with error
          </kpzi-switch>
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
      <div className="sb-column" style={{ gap: 0 }}>
        <label className="kpzi-switch">
          <input className="kpzi-switch__input" type="checkbox" role="switch" name="a" />
          <span className="kpzi-switch__label">Off</span>
        </label>
        <label className="kpzi-switch">
          <input
            className="kpzi-switch__input"
            type="checkbox"
            role="switch"
            name="b"
            defaultChecked
          />
          <span className="kpzi-switch__label">On</span>
        </label>
        <label className="kpzi-switch">
          <input className="kpzi-switch__input" type="checkbox" role="switch" name="c" disabled />
          <span className="kpzi-switch__label">Off, disabled</span>
        </label>
        <label className="kpzi-switch">
          <input
            className="kpzi-switch__input"
            type="checkbox"
            role="switch"
            name="d"
            defaultChecked
            disabled
          />
          <span className="kpzi-switch__label">On, disabled</span>
        </label>
      </div>
      <div className="sb-column" style={{ gap: 0, width: 'min(100%, 420px)' }}>
        <label className="kpzi-switch">
          <input
            className="kpzi-switch__input"
            type="checkbox"
            role="switch"
            name="sync"
            aria-describedby="html-sync-help"
          />
          <span className="kpzi-switch__label">Sync bookmarks</span>
        </label>
        <div className="kpzi-switch__helper" id="html-sync-help">
          Keeps your bookmarks the same on every device.
        </div>
        <label className="kpzi-switch">
          <input
            className="kpzi-switch__input"
            type="checkbox"
            role="switch"
            name="backup"
            aria-invalid="true"
            aria-describedby="html-backup-error"
          />
          <span className="kpzi-switch__label">Photo backup</span>
        </label>
        <div className="kpzi-switch__error" id="html-backup-error">
          Connect to Wi-Fi to turn on backup.
        </div>
        <label className="kpzi-switch kpzi-switch--label-start">
          <input
            className="kpzi-switch__input"
            type="checkbox"
            role="switch"
            name="dark"
            defaultChecked
          />
          <span className="kpzi-switch__label">Label at the start</span>
        </label>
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
        <kpzi-switch checked helper="Helper text">
          Web Component
        </kpzi-switch>
        <kpzi-switch>Web Component, off</kpzi-switch>
      </div>
      <div className="sb-column" style={{ gap: 0 }}>
        <label className="kpzi-switch">
          <input
            className="kpzi-switch__input"
            type="checkbox"
            role="switch"
            defaultChecked
            aria-describedby="parity-help"
          />
          <span className="kpzi-switch__label">HTML/CSS layer</span>
        </label>
        <div className="kpzi-switch__helper" id="parity-help">
          Helper text
        </div>
        <label className="kpzi-switch">
          <input className="kpzi-switch__input" type="checkbox" role="switch" />
          <span className="kpzi-switch__label">HTML/CSS layer, off</span>
        </label>
      </div>
    </div>
  ),
};

/** The React adapter, controlled by React state. */
function ReactDemo() {
  const [checked, setChecked] = useState(true);
  return (
    <div className="sb-column" style={{ gap: 0 }}>
      <KpziSwitchReact
        name="location"
        checked={checked}
        helper={checked ? 'Apps can use your location.' : 'Apps cannot use your location.'}
        onChange={(event) => setChecked(event.currentTarget.checked)}
      >
        Location services
      </KpziSwitchReact>
      <KpziSwitchReact disabled>Disabled</KpziSwitchReact>
    </div>
  );
}

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactDemo />,
};
