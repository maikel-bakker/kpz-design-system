import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziTooltipPlacement } from './kpzi-tooltip';

interface TooltipArgs {
  text: string;
  placement: KpziTooltipPlacement;
  showDelay: number;
  hideDelay: number;
}

const meta: Meta<TooltipArgs> = {
  title: 'Components/Tooltip',
  parameters: {
    docs: {
      description: {
        component:
          'A plain, text-only tooltip that describes an icon or terse control on hover and keyboard focus.',
      },
    },
  },
  argTypes: {
    text: { control: 'text' },
    placement: {
      control: 'inline-radio',
      options: ['block-start', 'block-end', 'inline-start', 'inline-end'],
    },
    showDelay: { control: 'number' },
    hideDelay: { control: 'number' },
  },
  args: {
    text: 'Edit draft',
    placement: 'block-start',
    showDelay: 500,
    hideDelay: 100,
  },
};

export default meta;
type Story = StoryObj<TooltipArgs>;

export const Playground: Story = {
  render: ({ text, placement, showDelay, hideDelay }) => (
    <div className="sb-column" style={{ minBlockSize: '12rem', alignItems: 'center' }}>
      <button id="tooltip-playground-trigger" className="kpzi-button kpzi-button--secondary">
        Edit
      </button>
      <kpzi-tooltip
        for="tooltip-playground-trigger"
        placement={placement}
        show-delay={`${showDelay}`}
        hide-delay={`${hideDelay}`}
      >
        {text}
      </kpzi-tooltip>
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ minBlockSize: '12rem', alignItems: 'center' }}>
      <button id="tooltip-html-trigger" className="kpzi-button kpzi-button--secondary">
        Edit
      </button>
      <div
        id="tooltip-html"
        className="kpzi-tooltip"
        role="tooltip"
        popover="manual"
        aria-hidden="true"
      >
        Edit draft
      </div>
      <small>Wire hover/focus and the anchor CSS yourself in plain HTML.</small>
    </div>
  ),
};

export const States: Story = {
  name: 'Content and placement',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ minBlockSize: '18rem', alignItems: 'center', gap: '5rem' }}>
      <div>
        <button id="tooltip-long-trigger" className="kpzi-button kpzi-button--secondary">
          Long label
        </button>
        <kpzi-tooltip for="tooltip-long-trigger">
          This text wraps when it reaches the maximum inline size, but remains plain text.
        </kpzi-tooltip>
      </div>
      <div dir="rtl">
        <button id="tooltip-rtl-trigger" className="kpzi-button kpzi-button--secondary">
          تحرير
        </button>
        <kpzi-tooltip for="tooltip-rtl-trigger" placement="inline-start">
          تحرير المسودة
        </kpzi-tooltip>
      </div>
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
            minBlockSize: '12rem',
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            background: 'var(--kpzi-color-canvas)',
          }}
        >
          <button id={`tooltip-${theme}-trigger`} className="kpzi-button kpzi-button--secondary">
            {theme === 'light' ? 'Light canvas' : 'Dark canvas'}
          </button>
          <kpzi-tooltip for={`tooltip-${theme}-trigger`}>Edit draft</kpzi-tooltip>
        </section>
      ))}
    </div>
  ),
};
