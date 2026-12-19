import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { KPZI_ICONS, type KpziIconName } from '../../icons/catalog';
import '../icon/index';
import type {} from '../icon/jsx';
import { KPZI_ICON_VIEW_BOX } from '../icon/registry';
import './index';
import type {} from './jsx';
import type { KpziIconButtonVariant } from './kpzi-icon-button';
import { ICON_BUTTON_VARIANTS } from './kpzi-icon-button.css';
import { KpziIconButton as KpziIconButtonReact } from './react';

interface IconButtonArgs {
  icon: KpziIconName;
  label: string;
  variant: KpziIconButtonVariant;
  toggle: boolean;
  selected: boolean;
  disabled: boolean;
}

const ICON_NAMES = Object.keys(KPZI_ICONS) as KpziIconName[];

/** Emphasis, highest first, for specimen rows. */
const VARIANTS = [...ICON_BUTTON_VARIANTS].reverse();

const M3_NAME: Record<KpziIconButtonVariant, string> = {
  primary: 'M3 filled',
  tonal: 'M3 filled tonal',
  secondary: 'M3 outlined',
  tertiary: 'M3 standard',
};

/** A pasted plain-HTML icon: the SVG from the package, with `.kpzi-icon--mirror` if directional. */
/**
 * A tertiary toggle has no container, so its on state is only an icon colour (WCAG 1.4.1). Every
 * tertiary toggle in these stories therefore swaps its glyph; the other variants fill the container.
 */
function toggleGlyph(variant: KpziIconButtonVariant, selected: boolean): KpziIconName {
  if (variant !== 'tertiary') return 'favorite';
  return selected ? 'visibility-off' : 'visibility';
}

function toggleName(variant: KpziIconButtonVariant): string {
  return variant === 'tertiary' ? 'Show password' : 'Favourite';
}

function PlainIcon({ name }: { name: KpziIconName }) {
  const icon: { path: string; mirror?: boolean } = KPZI_ICONS[name];
  return (
    <svg
      className={icon.mirror ? 'kpzi-icon kpzi-icon--mirror' : 'kpzi-icon'}
      viewBox={KPZI_ICON_VIEW_BOX}
      aria-hidden="true"
      focusable="false"
    >
      <path d={icon.path} />
    </svg>
  );
}

const meta: Meta<IconButtonArgs> = {
  title: 'Components/Icon button',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-icon-button>` is a form-associated, icon-only button: one compact action (search, close, more) or an on/off toggle (favourite, show password). It always needs a `label`, its only accessible name.',
      },
    },
  },
  argTypes: {
    icon: {
      name: 'slot (icon)',
      control: 'select',
      options: ICON_NAMES,
      description: 'The `<kpzi-icon>` in the default slot. Decorative: name the button instead.',
    },
    label: {
      control: 'text',
      description:
        'Required accessible name, applied as the inner button `aria-label`. Name the action, not the glyph. Host `aria-label` is not forwarded.',
    },
    variant: {
      control: 'inline-radio',
      options: [...ICON_BUTTON_VARIANTS],
      description:
        '`tertiary` (M3 standard), `secondary` (M3 outlined), `tonal` (M3 filled tonal), `primary` (M3 filled).',
      table: { defaultValue: { summary: 'tertiary' } },
    },
    toggle: {
      control: 'boolean',
      description: 'Toggle button: `aria-pressed`, flips `selected` on activation, fires `change`.',
      table: { defaultValue: { summary: 'false' } },
    },
    selected: {
      control: 'boolean',
      description: 'Selected state of a toggle. Ignored without `toggle`.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { defaultValue: { summary: 'false' } } },
  },
  args: {
    icon: 'favorite',
    label: 'Add to favourites',
    variant: 'tertiary',
    toggle: false,
    selected: false,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<IconButtonArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ icon, label, variant, toggle, selected, disabled }) => (
    <kpzi-icon-button
      variant={variant}
      label={label || undefined}
      toggle={toggle || undefined}
      selected={selected || undefined}
      disabled={disabled || undefined}
    >
      <kpzi-icon name={icon}></kpzi-icon>
    </kpzi-icon-button>
  ),
};

/**
 * The four variants, highest emphasis first, on each surface they are meant for. The tonal
 * container is `action-subtle`, a quiet purple tint, below 3:1 against every surface (faintest on
 * `surface-overlay`): the icon, not the container, identifies the button.
 */
export const Variants: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-column">
      {(['canvas', 'surface-raised', 'surface-overlay'] as const).map((surface) => (
        <div
          key={surface}
          className="sb-row"
          style={{
            padding: 'var(--kpzi-space-4)',
            borderRadius: 'var(--kpzi-radius-lg)',
            background: `var(--kpzi-color-${surface})`,
            color: 'var(--kpzi-color-text)',
          }}
        >
          <code style={{ minWidth: '10em' }}>{surface}</code>
          {VARIANTS.map((variant) => (
            <kpzi-icon-button key={variant} variant={variant} label={`Edit (${variant})`}>
              <kpzi-icon name="edit"></kpzi-icon>
            </kpzi-icon-button>
          ))}
        </div>
      ))}
    </div>
  ),
};

/**
 * Every variant at rest, disabled, as an unselected and a selected toggle, and a selected toggle
 * disabled. Hover and pressed are reviewed by pointing at the buttons; the focus ring with the
 * keyboard (Tab).
 */
export const States: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', textAlign: 'start' }}>
        <thead>
          <tr>
            {['Variant', 'Rest', 'Disabled', 'Toggle off', 'Toggle on', 'Toggle on, disabled'].map(
              (heading) => (
                <th key={heading} scope="col" style={{ padding: 'var(--kpzi-space-2)' }}>
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {VARIANTS.map((variant) => (
            <tr key={variant}>
              <th scope="row" style={{ padding: 'var(--kpzi-space-2)', textAlign: 'start' }}>
                <code>{variant}</code>
                <br />
                <small>{M3_NAME[variant]}</small>
              </th>
              <td style={{ padding: 'var(--kpzi-space-2)' }}>
                <kpzi-icon-button variant={variant} label={`Settings (${variant})`}>
                  <kpzi-icon name="settings"></kpzi-icon>
                </kpzi-icon-button>
              </td>
              <td style={{ padding: 'var(--kpzi-space-2)' }}>
                <kpzi-icon-button
                  variant={variant}
                  label={`Settings (${variant}, disabled)`}
                  disabled
                >
                  <kpzi-icon name="settings"></kpzi-icon>
                </kpzi-icon-button>
              </td>
              <td style={{ padding: 'var(--kpzi-space-2)' }}>
                <kpzi-icon-button
                  variant={variant}
                  label={`${toggleName(variant)} (${variant}, off)`}
                  toggle
                >
                  <kpzi-icon name={toggleGlyph(variant, false)}></kpzi-icon>
                </kpzi-icon-button>
              </td>
              <td style={{ padding: 'var(--kpzi-space-2)' }}>
                <kpzi-icon-button
                  variant={variant}
                  label={`${toggleName(variant)} (${variant}, on)`}
                  toggle
                  selected
                >
                  <kpzi-icon name={toggleGlyph(variant, true)}></kpzi-icon>
                </kpzi-icon-button>
              </td>
              <td style={{ padding: 'var(--kpzi-space-2)' }}>
                <kpzi-icon-button
                  variant={variant}
                  label={`${toggleName(variant)} (${variant}, on, disabled)`}
                  toggle
                  selected
                  disabled
                >
                  <kpzi-icon name={toggleGlyph(variant, true)}></kpzi-icon>
                </kpzi-icon-button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
};

function ToggleDemo() {
  const [visible, setVisible] = useState(false);
  const [favourite, setFavourite] = useState(false);
  return (
    <div className="sb-column">
      <div className="sb-row">
        {/* The same name in both states: aria-pressed carries the state. */}
        <KpziIconButtonReact
          variant="primary"
          label="Favourite"
          toggle
          selected={favourite}
          onChange={(event) => setFavourite(event.currentTarget.selected)}
        >
          <kpzi-icon name="favorite"></kpzi-icon>
        </KpziIconButtonReact>
        <span>Favourite: {favourite ? 'on' : 'off'}</span>
      </div>
      <div className="sb-row">
        {/* A different glyph per state: swap the slotted icon on change. */}
        <KpziIconButtonReact
          label="Show password"
          toggle
          selected={visible}
          onChange={(event) => setVisible(event.currentTarget.selected)}
        >
          <kpzi-icon name={visible ? 'visibility-off' : 'visibility'}></kpzi-icon>
        </KpziIconButtonReact>
        <span>Password {visible ? 'shown' : 'hidden'}</span>
      </div>
    </div>
  );
}

/**
 * Toggles through the React adapter. The label stays the same in both states, and `aria-pressed`
 * tells assistive technology whether it is on. To show another glyph while selected, swap the
 * slotted icon on `change`, as the password toggle does.
 */
export const Toggle: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ToggleDemo />,
};

/**
 * In context: an app bar and a list row's actions. Icon buttons sit edge to edge without a gap;
 * their 44px targets never overlap because the 40px circle is drawn inside the target.
 */
export const InContext: Story = {
  name: 'In an app bar and a list',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 480px)' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--kpzi-space-1)',
          padding: 'var(--kpzi-space-1)',
          borderRadius: 'var(--kpzi-radius-lg)',
          background: 'var(--kpzi-color-surface-raised)',
          color: 'var(--kpzi-color-text)',
        }}
      >
        <kpzi-icon-button label="Back to inbox">
          <kpzi-icon name="arrow-back"></kpzi-icon>
        </kpzi-icon-button>
        <span style={{ flex: 1, font: 'var(--kpzi-type-title)' }}>Invoice #2041</span>
        <kpzi-icon-button label="Search invoices">
          <kpzi-icon name="search"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button label="Download PDF">
          <kpzi-icon name="download"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button label="More actions">
          <kpzi-icon name="more-vert"></kpzi-icon>
        </kpzi-icon-button>
      </header>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--kpzi-space-2)',
          paddingInlineStart: 'var(--kpzi-space-4)',
          borderBlockEnd: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
          color: 'var(--kpzi-color-text)',
        }}
      >
        <span style={{ flex: 1 }}>Quarterly report, final version for the board.pdf</span>
        <kpzi-icon-button label="Edit Quarterly report">
          <kpzi-icon name="edit"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button label="Delete Quarterly report">
          <kpzi-icon name="delete"></kpzi-icon>
        </kpzi-icon-button>
      </div>
      <div className="sb-row">
        <kpzi-icon-button variant="primary" label="Add invoice">
          <kpzi-icon name="add"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button variant="tonal" label="Upload invoice">
          <kpzi-icon name="upload"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-icon-button variant="secondary" label="Help">
          <kpzi-icon name="help"></kpzi-icon>
        </kpzi-icon-button>
      </div>
    </div>
  ),
};

/**
 * Right-to-left: the back arrow points the other way, because the icon is directional
 * (`mirror`), in the Web Component and in plain HTML. The button itself needs nothing.
 */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} className="sb-row">
          <code>{dir}</code>
          <kpzi-icon-button label={`Back (${dir}, Web Component)`}>
            <kpzi-icon name="arrow-back"></kpzi-icon>
          </kpzi-icon-button>
          <button type="button" className="kpzi-icon-button" aria-label={`Back (${dir}, HTML/CSS)`}>
            <PlainIcon name="arrow-back" />
          </button>
          <kpzi-icon-button variant="primary" label={`Send (${dir})`}>
            <kpzi-icon name="send"></kpzi-icon>
          </kpzi-icon-button>
          <kpzi-icon-button variant="secondary" label={`Search (${dir}, not mirrored)`}>
            <kpzi-icon name="search"></kpzi-icon>
          </kpzi-icon-button>
        </div>
      ))}
    </div>
  ),
};

/**
 * The HTML/CSS layer on plain native buttons: no JavaScript, no Web Component. Each row pairs the
 * Web Component (first) with the same state in plain HTML (second), so both can be compared.
 */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <code style={{ minWidth: '6em' }}>{variant}</code>
          <kpzi-icon-button variant={variant} label={`Delete (${variant}, Web Component)`}>
            <kpzi-icon name="delete"></kpzi-icon>
          </kpzi-icon-button>
          <button
            type="button"
            className={`kpzi-icon-button kpzi-icon-button--${variant}`}
            aria-label={`Delete (${variant}, HTML/CSS)`}
          >
            <PlainIcon name="delete" />
          </button>
          <button
            type="button"
            className={`kpzi-icon-button kpzi-icon-button--${variant}`}
            aria-label={`Delete (${variant}, HTML/CSS, disabled)`}
            disabled
          >
            <PlainIcon name="delete" />
          </button>
          <button
            type="button"
            className={`kpzi-icon-button kpzi-icon-button--${variant}`}
            aria-label={`${toggleName(variant)} (${variant}, HTML/CSS, off)`}
            aria-pressed="false"
          >
            <PlainIcon name={toggleGlyph(variant, false)} />
          </button>
          <button
            type="button"
            className={`kpzi-icon-button kpzi-icon-button--${variant}`}
            aria-label={`${toggleName(variant)} (${variant}, HTML/CSS, on)`}
            aria-pressed="true"
          >
            <PlainIcon name={toggleGlyph(variant, true)} />
          </button>
          <kpzi-icon-button
            variant={variant}
            label={`${toggleName(variant)} (${variant}, Web Component, on)`}
            toggle
            selected
          >
            <kpzi-icon name={toggleGlyph(variant, true)}></kpzi-icon>
          </kpzi-icon-button>
        </div>
      ))}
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
          {VARIANTS.map((variant) => (
            <div className="sb-row" key={variant}>
              <kpzi-icon-button variant={variant} label={`Share (${theme}, ${variant})`}>
                <kpzi-icon name="send"></kpzi-icon>
              </kpzi-icon-button>
              <kpzi-icon-button
                variant={variant}
                label={`${toggleName(variant)} (${theme}, ${variant}, on)`}
                toggle
                selected
              >
                <kpzi-icon name={toggleGlyph(variant, true)}></kpzi-icon>
              </kpzi-icon-button>
              <button
                type="button"
                className={`kpzi-icon-button kpzi-icon-button--${variant}`}
                aria-label={`Share (${theme}, ${variant}, HTML/CSS)`}
              >
                <PlainIcon name="send" />
              </button>
              <kpzi-icon-button
                variant={variant}
                label={`Share (${theme}, ${variant}, disabled)`}
                disabled
              >
                <kpzi-icon name="send"></kpzi-icon>
              </kpzi-icon-button>
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
};
