import type { Meta, StoryObj } from '@storybook/react-vite';
import { KPZI_ICONS } from '../../icons/catalog';
import '../../icons/home';
import '../../icons/person';
import '../../icons/settings';
import '../button';
import { KPZI_ICON_VIEW_BOX } from '../icon/registry';
import './index';
import type {} from './jsx';

const meta: Meta = {
  title: 'Components/Segmented button',
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj;

const views = (
  <>
    <kpzi-segment value="day">Day</kpzi-segment>
    <kpzi-segment value="week">Week</kpzi-segment>
    <kpzi-segment value="month">Month</kpzi-segment>
  </>
);

/** Single-select: one choice, arrows move and select. */
export const Playground: Story = {
  render: () => (
    <kpzi-segmented-button label="Calendar view" name="view" value="week">
      {views}
    </kpzi-segmented-button>
  ),
};

/** Multi-select: zero, one or several choices; each segment toggles. */
export const Multiple: Story = {
  render: () => (
    <kpzi-segmented-button label="Filters" name="filter" multiple value="open assigned">
      <kpzi-segment value="open">Open</kpzi-segment>
      <kpzi-segment value="assigned">Assigned</kpzi-segment>
      <kpzi-segment value="closed">Closed</kpzi-segment>
    </kpzi-segmented-button>
  ),
};

/** Leading icons; the check replaces the icon of the selected segment. */
export const Icons: Story = {
  render: () => (
    <kpzi-segmented-button label="Section" name="section" value="home">
      <kpzi-segment value="home" icon="home">
        Home
      </kpzi-segment>
      <kpzi-segment value="profile" icon="person">
        Profile
      </kpzi-segment>
      <kpzi-segment value="settings" icon="settings">
        Settings
      </kpzi-segment>
    </kpzi-segmented-button>
  ),
};

export const States: Story = {
  render: () => (
    <div className="sb-column">
      <kpzi-segmented-button label="Disabled group" value="week" disabled>
        {views}
      </kpzi-segmented-button>
      <kpzi-segmented-button label="Disabled option" value="day">
        <kpzi-segment value="day">Day</kpzi-segment>
        <kpzi-segment value="week" disabled>
          Week
        </kpzi-segment>
        <kpzi-segment value="month">Month</kpzi-segment>
      </kpzi-segmented-button>
      <kpzi-segmented-button label="Hidden legend" label-hidden value="day">
        {views}
      </kpzi-segmented-button>
    </div>
  ),
};

/** Long labels truncate; equal widths are kept. Prefer short labels. */
export const LongLabels: Story = {
  render: () => (
    <div style={{ inlineSize: '320px' }}>
      <kpzi-segmented-button label="Delivery" value="standard">
        <kpzi-segment value="standard">Standard delivery</kpzi-segment>
        <kpzi-segment value="express">Express delivery</kpzi-segment>
        <kpzi-segment value="pickup">Pick up in store</kpzi-segment>
      </kpzi-segmented-button>
    </div>
  ),
};

export const InAForm: Story = {
  render: () => (
    <form className="sb-column" onSubmit={(event) => event.preventDefault()}>
      <kpzi-segmented-button label="Size" name="size" required>
        <kpzi-segment value="s">Small</kpzi-segment>
        <kpzi-segment value="m">Medium</kpzi-segment>
        <kpzi-segment value="l">Large</kpzi-segment>
      </kpzi-segmented-button>
      <div style={{ display: 'flex', gap: '8px' }}>
        <kpzi-button type="submit" variant="primary">
          Save
        </kpzi-button>
        <kpzi-button type="reset">Reset</kpzi-button>
      </div>
    </form>
  ),
};

function PlainCheck() {
  return (
    <svg
      className="kpzi-icon kpzi-icon--sm kpzi-segmented-button__check"
      viewBox={KPZI_ICON_VIEW_BOX}
      aria-hidden="true"
      focusable="false"
    >
      <path d={KPZI_ICONS.check.path} />
    </svg>
  );
}

/** The plain layer: native radios in a fieldset. No JavaScript. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <fieldset className="kpzi-segmented-button">
      <legend className="kpzi-segmented-button__legend">Calendar view</legend>
      <div className="kpzi-segmented-button__segments">
        {['Day', 'Week', 'Month'].map((label, index) => (
          <label key={label} className="kpzi-segmented-button__segment">
            <input
              className="kpzi-segmented-button__input"
              type="radio"
              name="html-view"
              value={label.toLowerCase()}
              defaultChecked={index === 1}
            />
            <PlainCheck />
            <span className="kpzi-segmented-button__label">{label}</span>
          </label>
        ))}
      </div>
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
          <kpzi-segmented-button label="Calendar view" value="week">
            {views}
          </kpzi-segmented-button>
          <kpzi-segmented-button label="Filters" multiple value="open closed">
            <kpzi-segment value="open">Open</kpzi-segment>
            <kpzi-segment value="assigned">Assigned</kpzi-segment>
            <kpzi-segment value="closed">Closed</kpzi-segment>
          </kpzi-segmented-button>
          <kpzi-segmented-button label="Disabled" value="day">
            <kpzi-segment value="day">Day</kpzi-segment>
            <kpzi-segment value="week" disabled>
              Week
            </kpzi-segment>
            <kpzi-segment value="month">Month</kpzi-segment>
          </kpzi-segmented-button>
        </section>
      ))}
    </div>
  ),
};

/** Arabic, right-to-left: the order flips and so do Left and Right. */
export const RightToLeft: Story = {
  globals: { kpziDirection: 'rtl' },
  render: () => (
    <div lang="ar" dir="rtl">
      <kpzi-segmented-button label="عرض التقويم" value="week">
        <kpzi-segment value="day">يوم</kpzi-segment>
        <kpzi-segment value="week">أسبوع</kpzi-segment>
        <kpzi-segment value="month">شهر</kpzi-segment>
      </kpzi-segmented-button>
    </div>
  ),
};
