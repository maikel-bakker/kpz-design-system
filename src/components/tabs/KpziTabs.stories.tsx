import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziTabsActivation, KpziTabsVariant } from './kpzi-tabs';

interface TabsArgs {
  value: string;
  variant: KpziTabsVariant;
  scrollable: boolean;
  activation: KpziTabsActivation;
  label: string;
}

const meta: Meta<TabsArgs> = {
  title: 'Components/Tabs',
  parameters: {
    docs: { description: { component: 'Tabs switch between related views in the same context.' } },
    // axe cannot resolve the tablist parent across a shadow root and slotted tab hosts.
    // The light-DOM contract still exposes role="tab" and aria-controls on each host.
    a11y: { config: { rules: [{ id: 'aria-required-parent', enabled: false }] } },
  },
  argTypes: {
    value: { control: 'text' },
    variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
    scrollable: { control: 'boolean' },
    activation: { control: 'inline-radio', options: ['automatic', 'manual'] },
    label: { control: 'text' },
  },
  args: {
    value: 'overview',
    variant: 'primary',
    scrollable: false,
    activation: 'automatic',
    label: 'Project sections',
  },
};
export default meta;
type Story = StoryObj<TabsArgs>;

const Panels = () => (
  <>
    <kpzi-tab value="overview">Overview</kpzi-tab>
    <kpzi-tab value="activity">Activity</kpzi-tab>
    <kpzi-tab value="files">Files</kpzi-tab>
    <kpzi-tab-panel value="overview">
      <h3>Overview</h3>
      <p>Project health is looking good.</p>
    </kpzi-tab-panel>
    <kpzi-tab-panel value="activity">
      <h3>Activity</h3>
      <p>Three updates were made today.</p>
    </kpzi-tab-panel>
    <kpzi-tab-panel value="files">
      <h3>Files</h3>
      <p>Eight files are shared with your team.</p>
    </kpzi-tab-panel>
  </>
);

export const Playground: Story = {
  render: ({ value, variant, scrollable, activation, label }) => (
    <kpzi-tabs
      value={value}
      variant={variant}
      scrollable={scrollable}
      activation={activation}
      label={label}
    >
      <Panels />
    </kpzi-tabs>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="kpzi-tabs">
      <div className="kpzi-tabs__list" role="tablist" aria-label="Project sections">
        <button
          className="kpzi-tabs__tab"
          role="tab"
          id="html-t1"
          aria-selected="true"
          aria-controls="html-p1"
        >
          Overview
        </button>
        <button
          className="kpzi-tabs__tab"
          role="tab"
          id="html-t2"
          aria-selected="false"
          aria-controls="html-p2"
          tabIndex={-1}
        >
          Activity
        </button>
      </div>
      <section
        className="kpzi-tabs__panel"
        role="tabpanel"
        id="html-p1"
        aria-labelledby="html-t1"
        tabIndex={0}
      >
        Project health is looking good.
      </section>
      <section
        className="kpzi-tabs__panel"
        role="tabpanel"
        id="html-p2"
        aria-labelledby="html-t2"
        tabIndex={0}
        hidden
      >
        Three updates were made today.
      </section>
    </div>
  ),
};

export const VariantsAndStates: Story = {
  name: 'Variants and states',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      <kpzi-tabs label="Primary tabs">
        <Panels />
      </kpzi-tabs>
      <kpzi-tabs variant="secondary" label="Secondary tabs">
        <Panels />
      </kpzi-tabs>
      <kpzi-tabs scrollable label="Many sections">
        <kpzi-tab value="one">Overview</kpzi-tab>
        <kpzi-tab value="two">Activity updates</kpzi-tab>
        <kpzi-tab value="three" disabled>
          Archived
        </kpzi-tab>
        <kpzi-tab value="four">Files and links</kpzi-tab>
        <kpzi-tab-panel value="one">Overview</kpzi-tab-panel>
        <kpzi-tab-panel value="two">Activity</kpzi-tab-panel>
        <kpzi-tab-panel value="three">Archived</kpzi-tab-panel>
        <kpzi-tab-panel value="four">Files</kpzi-tab-panel>
      </kpzi-tabs>
    </div>
  ),
};

export const ThemesAndRtl: Story = {
  name: 'Light, dark and RTL',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{ padding: 'var(--kpzi-space-4)', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-tabs label={theme + ' sections'}>
            <Panels />
          </kpzi-tabs>
        </section>
      ))}
      <section dir="rtl">
        <kpzi-tabs label="أقسام المشروع">
          <Panels />
        </kpzi-tabs>
      </section>
    </div>
  ),
};
