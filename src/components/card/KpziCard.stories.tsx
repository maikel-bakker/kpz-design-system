import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import '../../components/button';
import type {} from './jsx';
import type { KpziCardVariant } from './kpzi-card';
import { CARD_VARIANTS } from './kpzi-card.css';

interface CardArgs {
  variant: KpziCardVariant;
  href: string;
  disabled: boolean;
}

const meta: Meta<CardArgs> = {
  title: 'Components/Card',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A content container for one subject, with optional media, metadata, body and independent actions.',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: [...CARD_VARIANTS] },
    href: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: { variant: 'outlined', href: '', disabled: false },
};

export default meta;
type Story = StoryObj<CardArgs>;

const image = (
  <div
    slot="media"
    style={{
      minHeight: '120px',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--kpzi-color-action-subtle)',
    }}
  >
    <span aria-hidden="true" style={{ fontSize: '2rem' }}>
      ▧
    </span>
  </div>
);

function CardContent({ href = '', disabled = false, variant = 'outlined' }: Partial<CardArgs>) {
  return (
    <kpzi-card variant={variant} href={href} disabled={disabled}>
      {image}
      <span slot="headline">Weekly report</span>
      <span slot="subhead">Updated two hours ago</span>
      <span>Revenue is up 12% compared with last week.</span>
      <span slot="actions">
        <kpzi-button variant="secondary">Share</kpzi-button>
        <kpzi-button variant="primary">Open</kpzi-button>
      </span>
    </kpzi-card>
  );
}

export const Playground: Story = { render: (args) => <CardContent {...args} /> };

export const HtmlCss: Story = {
  name: 'HTML/CSS layer',
  parameters: { controls: { disable: true } },
  render: () => (
    <article className="kpzi-card kpzi-card--interactive" style={{ maxInlineSize: '28rem' }}>
      <div className="kpzi-card__header">
        <h3 className="kpzi-card__headline">
          <a className="kpzi-card__link" href="#report">
            Weekly report
          </a>
        </h3>
        <div className="kpzi-card__subhead">Updated two hours ago</div>
      </div>
      <div className="kpzi-card__body">Revenue is up 12% compared with last week.</div>
      <div className="kpzi-card__actions">
        <button className="kpzi-button kpzi-button--secondary" type="button">
          Share
        </button>
      </div>
    </article>
  ),
};

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      className="sb-grid"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))' }}
    >
      {CARD_VARIANTS.map((variant) => (
        <CardContent key={variant} variant={variant} />
      ))}
    </div>
  ),
};

export const Interactive: Story = {
  parameters: { controls: { disable: true } },
  render: () => <CardContent href="#report" />,
};

export const LongContent: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ maxInlineSize: '24rem' }}>
      <kpzi-card variant="filled">
        <span slot="headline">
          A headline long enough to wrap naturally without clipping or relying on a fixed width
        </span>
        <span slot="subhead">
          A supporting line that remains readable when the card becomes narrow.
        </span>
        This body copy demonstrates that card content can wrap and grow with the container.
      </kpzi-card>
    </div>
  ),
};

export const Themes: Story = {
  parameters: { controls: { disable: true } },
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
          <CardContent variant="elevated" />
        </section>
      ))}
    </div>
  ),
};

export const Direction: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" style={{ maxInlineSize: '28rem' }}>
      <CardContent href="#report" />
    </div>
  ),
};
