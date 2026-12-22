import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../menu/index';
import type {} from '../menu/jsx';
import type { KpziSplitButtonSize, KpziSplitButtonVariant } from './kpzi-split-button';
import { KpziSplitButton as KpziSplitButtonReact } from './react';

interface SplitButtonArgs {
  label: string;
  menuLabel: string;
  variant: KpziSplitButtonVariant;
  size: KpziSplitButtonSize;
  disabled: boolean;
}

const VARIANTS: readonly KpziSplitButtonVariant[] = ['primary', 'secondary', 'tertiary', 'danger'];

const meta: Meta<SplitButtonArgs> = {
  title: 'Components/Split button',
  parameters: {
    docs: {
      description: {
        component:
          'A primary action paired with a menu button for related alternatives. The two controls remain separate keyboard stops; the trailing button opens a `kpzi-menu`.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Visible label and accessible name of the primary action.',
    },
    menuLabel: {
      name: 'menu-label',
      control: 'text',
      description: 'Accessible name of the menu button. Defaults to “More options for <label>”.',
    },
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Save',
    menuLabel: '',
    variant: 'primary',
    size: 'md',
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<SplitButtonArgs>;

const MenuItems = () => (
  <>
    <kpzi-menu-item>Save as…</kpzi-menu-item>
    <kpzi-menu-item>Save a copy</kpzi-menu-item>
  </>
);

/** The Web Component with every public control. */
export const Playground: Story = {
  render: ({ label, menuLabel, variant, size, disabled }) => (
    <kpzi-split-button
      label={label}
      menu-label={menuLabel || undefined}
      variant={variant}
      size={size}
      disabled={disabled || undefined}
    >
      <MenuItems />
    </kpzi-split-button>
  ),
};

/** Action weights and sizes inherited from `<kpzi-button>`. */
export const VariantsAndSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          <kpzi-split-button label="Save" variant={variant}>
            <MenuItems />
          </kpzi-split-button>
          <kpzi-split-button label="Save" variant={variant} size="sm">
            <MenuItems />
          </kpzi-split-button>
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row">
      <kpzi-split-button label="Save" disabled>
        <MenuItems />
      </kpzi-split-button>
      <kpzi-split-button label="Save" variant="secondary" disabled>
        <MenuItems />
      </kpzi-split-button>
    </div>
  ),
};

export const LongTranslatedLabels: Story = {
  name: 'Long translated labels',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ maxWidth: 360 }}>
      <kpzi-split-button label="Save changes and continue to payment details">
        <kpzi-menu-item>
          Save changes as a new version and continue to payment details
        </kpzi-menu-item>
        <kpzi-menu-item>Save a copy for later</kpzi-menu-item>
      </kpzi-split-button>
      <kpzi-split-button
        lang="de"
        label="Änderungen speichern und mit den Zahlungsdetails fortfahren"
        menu-label="Weitere Speicheroptionen"
      >
        <kpzi-menu-item>Unter einem neuen Namen speichern</kpzi-menu-item>
        <kpzi-menu-item>Eine Kopie speichern</kpzi-menu-item>
      </kpzi-split-button>
    </div>
  ),
};

/** Right-to-left order comes from logical layout, with no direction-specific rules. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" lang="ar" className="sb-column">
      <kpzi-split-button label="حفظ" menu-label="خيارات إضافية للحفظ">
        <kpzi-menu-item>حفظ باسم…</kpzi-menu-item>
        <kpzi-menu-item>حفظ نسخة</kpzi-menu-item>
      </kpzi-split-button>
    </div>
  ),
};

/** Plain native buttons share the visual layer; the menu behavior needs `<kpzi-menu>`. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="kpzi-split-button">
      <button type="button" className="kpzi-button kpzi-button--primary kpzi-split-button__primary">
        Save
      </button>
      <kpzi-menu>
        <button
          slot="trigger"
          type="button"
          aria-label="More options for Save"
          className="kpzi-button kpzi-button--primary kpzi-split-button__menu"
        >
          <svg
            className="kpzi-split-button__chevron"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M7 10l5 5 5-5" />
          </svg>
        </button>
        <MenuItems />
      </kpzi-menu>
    </div>
  ),
};

/** Both themes, with plain HTML and the Web Component side by side. */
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
          <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          <kpzi-split-button label="Save">
            <MenuItems />
          </kpzi-split-button>
          <div className="kpzi-split-button">
            <button
              type="button"
              className="kpzi-button kpzi-button--primary kpzi-split-button__primary"
            >
              Save
            </button>
            <kpzi-menu>
              <button
                slot="trigger"
                type="button"
                aria-label="More options for Save"
                className="kpzi-button kpzi-button--primary kpzi-split-button__menu"
              >
                <svg
                  className="kpzi-split-button__chevron"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M7 10l5 5 5-5" />
                </svg>
              </button>
              <MenuItems />
            </kpzi-menu>
          </div>
        </section>
      ))}
    </div>
  ),
};

export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => (
    <KpziSplitButtonReact label="Save" variant="primary">
      <kpzi-menu-item>Save as…</kpzi-menu-item>
      <kpzi-menu-item>Save a copy</kpzi-menu-item>
    </KpziSplitButtonReact>
  ),
};
