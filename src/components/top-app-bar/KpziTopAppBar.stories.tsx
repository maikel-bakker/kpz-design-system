import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziTopAppBarVariant } from './kpzi-top-app-bar';
import { TOP_APP_BAR_VARIANTS } from './kpzi-top-app-bar.css';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import '../../icons/menu';
import '../../icons/arrow-back';
import '../../icons/search';
import '../../icons/more-vert';

interface TopAppBarArgs {
  text: string;
  variant: KpziTopAppBarVariant;
}

const meta: Meta<TopAppBarArgs> = {
  title: 'Components/Top app bar',
  parameters: {
    docs: {
      description: {
        // TODO: one or two sentences on what the component is for.
        component:
          '`<kpzi-top-app-bar>` frames an app screen with navigation, a heading and actions.',
      },
    },
  },
  argTypes: {
    text: { name: 'slot (text)', control: 'text' },
    variant: { control: 'inline-radio', options: [...TOP_APP_BAR_VARIANTS] },
  },
  args: {
    text: 'Top app bar content',
    variant: 'small',
  },
};

export default meta;
type Story = StoryObj<TopAppBarArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ text, variant }) => (
    <kpzi-top-app-bar variant={variant}>
      <kpzi-icon-button slot="navigation" label="Open navigation">
        <kpzi-icon name="menu" />
      </kpzi-icon-button>
      {text}
      <span slot="actions" className="sb-row">
        <kpzi-icon-button label="Search">
          <kpzi-icon name="search" />
        </kpzi-icon-button>
        <kpzi-icon-button label="More">
          <kpzi-icon name="more-vert" />
        </kpzi-icon-button>
      </span>
    </kpzi-top-app-bar>
  ),
};

/** The HTML/CSS layer on a plain native element: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <header className="kpzi-top-app-bar">
      <div className="kpzi-top-app-bar__navigation">
        <button className="kpzi-icon-button" aria-label="Open navigation">
          ☰
        </button>
      </div>
      <h1 className="kpzi-top-app-bar__title">Inbox</h1>
      <div className="kpzi-top-app-bar__actions">
        <button className="kpzi-icon-button" aria-label="Search">
          ⌕
        </button>
      </div>
    </header>
  ),
};

/** Both themes side by side. `data-kpzi-theme` scopes a theme to a section. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: ({ text }) => (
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
          <kpzi-top-app-bar variant="center-aligned">{text}</kpzi-top-app-bar>
          <header className="kpzi-top-app-bar">
            <h1 className="kpzi-top-app-bar__title">{text}</h1>
          </header>
        </section>
      ))}
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--kpzi-space-6)' }}>
      <kpzi-top-app-bar variant="small">
        <kpzi-icon-button slot="navigation" label="Back">
          <kpzi-icon name="arrow-back" />
        </kpzi-icon-button>
        Small title
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="center-aligned" scrolled>
        Centre-aligned title
      </kpzi-top-app-bar>
      <kpzi-top-app-bar>
        Very long page title that truncates rather than pushing actions away
      </kpzi-top-app-bar>
    </div>
  ),
};
