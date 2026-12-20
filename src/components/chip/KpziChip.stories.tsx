import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';

const meta: Meta = {
  title: 'Components/Chip',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-chip>` provides compact assist actions, filters, and removable input values.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => (
    <div className="sb-column">
      <div className="sb-row">
        <kpzi-chip type="assist" label="Add to calendar" />
        <kpzi-chip type="filter" label="Open now" selected />
        <kpzi-chip type="input" label="ana@example.com" />
      </div>
      <kpzi-chip-set label="Filters">
        <kpzi-chip type="filter" label="Open now" value="open" />
        <kpzi-chip type="filter" label="Under €20" value="cheap" />
        <kpzi-chip type="filter" label="Wheelchair accessible" value="accessible" />
      </kpzi-chip-set>
    </div>
  ),
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      <kpzi-chip type="assist" label="Directions" />
      <kpzi-chip type="assist" label="Disabled action" disabled />
      <kpzi-chip type="filter" label="Selected filter" selected />
      <kpzi-chip
        type="input"
        label="long-recipient-name@example.com"
        remove-label="Remove recipient"
      />
    </div>
  ),
};

export const SingleSelection: Story = {
  render: () => (
    <kpzi-chip-set label="Sort by" selection="single">
      <kpzi-chip type="filter" label="Relevance" value="relevance" selected />
      <kpzi-chip type="filter" label="Distance" value="distance" />
      <kpzi-chip type="filter" label="Rating" value="rating" />
    </kpzi-chip-set>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="kpzi-chip-set" role="group" aria-label="Filters">
      <button className="kpzi-chip" type="button">
        Open now
      </button>
      <button className="kpzi-chip kpzi-chip--filter" type="button" aria-pressed="true">
        Under €20
      </button>
      <span className="kpzi-chip kpzi-chip--input">
        <span className="kpzi-chip__label">ana@example.com</span>
        <button className="kpzi-chip__remove" type="button" aria-label="Remove ana@example.com">
          ×
        </button>
      </span>
    </div>
  ),
};

export const RightToLeft: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl">
      <kpzi-chip-set label="مرشحات">
        <kpzi-chip type="filter" label="مفتوح الآن" selected />
      </kpzi-chip-set>
    </div>
  ),
};

export const Themes: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{ padding: 'var(--kpzi-space-6)', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-chip-set label={`${theme} filters`}>
            <kpzi-chip type="filter" label="Open now" selected />
            <kpzi-chip type="filter" label="Under €20" />
          </kpzi-chip-set>
        </section>
      ))}
    </div>
  ),
};
