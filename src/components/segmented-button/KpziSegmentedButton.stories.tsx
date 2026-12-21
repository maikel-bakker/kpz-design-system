import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';

const meta: Meta = {
  title: 'Components/Segmented button',
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj;

const options = (
  <>
    <kpzi-segment value="day" label="Day">
      Day
    </kpzi-segment>
    <kpzi-segment value="week" label="Week" selected>
      Week
    </kpzi-segment>
    <kpzi-segment value="month" label="Month">
      Month
    </kpzi-segment>
  </>
);

export const Playground: Story = {
  render: () => (
    <kpzi-segmented-button label="Calendar view" name="view" value="week">
      {options}
    </kpzi-segmented-button>
  ),
};

export const Multiple: Story = {
  render: () => (
    <kpzi-segmented-button label="Filters" name="filters" multiple value="open assigned">
      <kpzi-segment value="open" label="Open" selected>
        Open
      </kpzi-segment>
      <kpzi-segment value="assigned" label="Assigned" selected>
        Assigned
      </kpzi-segment>
      <kpzi-segment value="closed" label="Closed">
        Closed
      </kpzi-segment>
    </kpzi-segmented-button>
  ),
};

export const Icons: Story = {
  render: () => (
    <kpzi-segmented-button label="Units" name="unit" value="celsius">
      <kpzi-segment value="celsius" label="Celsius" icon="°C" selected>
        Celsius
      </kpzi-segment>
      <kpzi-segment value="fahrenheit" label="Fahrenheit" icon="°F">
        Fahrenheit
      </kpzi-segment>
    </kpzi-segmented-button>
  ),
};

export const States: Story = {
  render: () => (
    <div className="sb-column">
      <kpzi-segmented-button label="Disabled group" disabled>
        {options}
      </kpzi-segmented-button>
      <kpzi-segmented-button label="Disabled option" value="day">
        <kpzi-segment value="day" label="Day" selected>
          Day
        </kpzi-segment>
        <kpzi-segment value="week" label="Week" disabled>
          Week
        </kpzi-segment>
        <kpzi-segment value="month" label="Month">
          Month
        </kpzi-segment>
      </kpzi-segmented-button>
    </div>
  ),
};

export const HtmlCss: Story = {
  render: () => (
    <fieldset className="kpzi-segmented-button">
      <legend className="kpzi-segmented-button__legend">Calendar view</legend>
      <label className="kpzi-segmented-button__segment">
        <input
          className="kpzi-segmented-button__input"
          type="radio"
          name="html-view"
          value="day"
          defaultChecked
        />
        <span className="kpzi-segmented-button__label">Day</span>
      </label>
      <label className="kpzi-segmented-button__segment">
        <input
          className="kpzi-segmented-button__input"
          type="radio"
          name="html-view"
          value="week"
        />
        <span className="kpzi-segmented-button__label">Week</span>
      </label>
      <label className="kpzi-segmented-button__segment">
        <input
          className="kpzi-segmented-button__input"
          type="radio"
          name="html-view"
          value="month"
        />
        <span className="kpzi-segmented-button__label">Month</span>
      </label>
    </fieldset>
  ),
};

export const Themes: Story = {
  render: () => (
    <div className="sb-row">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{ padding: 'var(--kpzi-space-6)', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-segmented-button label={`Theme ${theme}`} value="week">
            {options}
          </kpzi-segmented-button>
        </section>
      ))}
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <kpzi-segmented-button label="عرض التقويم" value="week">
        {options}
      </kpzi-segmented-button>
    </div>
  ),
};
