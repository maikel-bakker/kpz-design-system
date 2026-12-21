import type { Meta, StoryObj } from '@storybook/react-vite';
import '../icon/index';
import type {} from '../icon/jsx';
import '../../icons/favorite';
import './index';
import type {} from './jsx';
interface BadgeArgs {
  value: number | null;
  max: number;
  label: string;
}

const meta: Meta<BadgeArgs> = {
  title: 'Components/Badge',
  parameters: {
    docs: {
      description: {
        component: '`<kpzi-badge>` marks a destination with a small dot or capped count.',
      },
    },
  },
  argTypes: {
    value: { control: 'number', description: 'Null renders the dot.' },
    max: { control: 'number' },
    label: { control: 'text' },
  },
  args: {
    value: null,
    max: 999,
    label: '',
  },
};

export default meta;
type Story = StoryObj<BadgeArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ value, max, label }) => <kpzi-badge value={value} max={max} label={label} />,
};

/** The HTML/CSS layer on a plain native element: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => <span className="kpzi-badge">3</span>,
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
          <button className="kpzi-icon-button" type="button" aria-label="Saved items, 3 new">
            <span className="kpzi-badge-anchor">
              <kpzi-icon name="favorite" />
              <kpzi-badge value={3} />
            </span>
          </button>
          <span className="kpzi-badge" aria-hidden="true">
            3
          </span>
        </section>
      ))}
    </div>
  ),
};

export const Examples: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ justifyItems: 'start' }}>
      <span className="kpzi-badge kpzi-badge--dot" aria-hidden="true" />
      <span className="kpzi-badge">1</span>
      <span className="kpzi-badge">42</span>
      <span className="kpzi-badge">999+</span>
      <button className="kpzi-icon-button" type="button" aria-label="Saved items, 3 new">
        <span className="kpzi-badge-anchor">
          <kpzi-icon name="favorite" />
          <span className="kpzi-badge" aria-hidden="true">
            3
          </span>
        </span>
      </button>
    </div>
  ),
};

export const RightToLeft: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl">
      <button className="kpzi-icon-button" type="button" aria-label="العناصر المحفوظة، 3 جديدة">
        <span className="kpzi-badge-anchor">
          <kpzi-icon name="favorite" />
          <span className="kpzi-badge" aria-hidden="true">
            3
          </span>
        </span>
      </button>
    </div>
  ),
};
