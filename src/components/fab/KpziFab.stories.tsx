import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../icons/add';
import '../../icons/edit';
import '../icon/index';
import type {} from '../icon/jsx';
import './index';
import type {} from './jsx';
import type { KpziFabSize, KpziFabVariant } from './kpzi-fab';
import { FAB_SIZES, FAB_VARIANTS } from './kpzi-fab.css';

interface FabArgs {
  label: string;
  icon: string;
  size: KpziFabSize;
  variant: KpziFabVariant;
  extended: boolean;
  disabled: boolean;
}

const meta: Meta<FabArgs> = {
  title: 'Components/Fab',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-fab>` is one prominent action floating above content. It never positions itself.',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    icon: { control: 'text' },
    size: { control: 'inline-radio', options: [...FAB_SIZES] },
    variant: { control: 'inline-radio', options: [...FAB_VARIANTS] },
    extended: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Compose',
    icon: 'edit',
    size: 'default',
    variant: 'subtle',
    extended: true,
    disabled: false,
  },
};
export default meta;
type Story = StoryObj<FabArgs>;

export const Playground: Story = {
  render: ({ label, icon, size, variant, extended, disabled }) => (
    <kpzi-fab
      label={label}
      icon={icon}
      size={size}
      variant={variant}
      extended={extended}
      disabled={disabled}
    />
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <button
      className="kpzi-fab kpzi-fab--strong kpzi-fab--extended"
      type="button"
      aria-label="Add item"
    >
      <span className="kpzi-fab__icon" aria-hidden="true">
        <kpzi-icon name="add" />
      </span>
      <span className="kpzi-fab__label">Add item</span>
    </button>
  ),
};

export const VariantsAndSizes: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-column" style={{ alignItems: 'start' }}>
      {FAB_VARIANTS.map((variant) => (
        <div className="sb-row" key={variant}>
          {FAB_SIZES.map((size) => (
            <kpzi-fab
              key={size}
              label={`${variant} ${size}`}
              icon="add"
              variant={variant}
              size={size}
            />
          ))}
        </div>
      ))}
      <kpzi-fab label="Add item" icon="add" extended />
      <kpzi-fab label="Disabled" icon="add" extended disabled />
    </div>
  ),
};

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
            background: 'var(--kpzi-color-canvas)',
          }}
        >
          <strong style={{ color: 'var(--kpzi-color-text)' }}>{theme}</strong>
          <kpzi-fab label="Compose" icon="edit" extended />
        </section>
      ))}
    </div>
  ),
};

export const Rtl: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" className="sb-column" style={{ alignItems: 'start' }}>
      <kpzi-fab label="إنشاء رسالة" icon="edit" extended />
      <kpzi-fab label="إضافة" icon="add" variant="strong" />
    </div>
  ),
};

export const ForcedColors: Story = {
  parameters: { controls: { disable: true }, forcedColors: 'active' },
  render: () => <kpzi-fab label="Add item" icon="add" extended />,
};

export const Shrinking: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-column">
      <div
        id="fab-scroll-target"
        tabIndex={0}
        style={{
          maxHeight: 180,
          overflow: 'auto',
          padding: 'var(--kpzi-space-4)',
          border: '1px solid var(--kpzi-color-border)',
        }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Scrollable content {i + 1}</p>
        ))}
      </div>
      <kpzi-fab label="Compose" icon="edit" extended scroll-target="#fab-scroll-target" />
    </div>
  ),
};
