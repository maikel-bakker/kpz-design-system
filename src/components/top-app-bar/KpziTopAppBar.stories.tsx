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
import '../../icons/favorite';
import '../../icons/home';
import '../../icons/person';
import '../../icons/settings';
import '../../icons/home-filled';
import '../../icons/person-filled';
import '../../icons/settings-filled';
import '../menu/index';
import type {} from '../menu/jsx';
import '../navigation/index';
import type {} from '../navigation/jsx';

interface TopAppBarArgs {
  text: string;
  variant: KpziTopAppBarVariant;
}

const meta: Meta<TopAppBarArgs> = {
  title: 'Components/Top app bar',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-top-app-bar>` is the bar at the top of an app screen: a menu or back control, the screen title as a real heading, and up to three actions plus an overflow menu.',
      },
    },
  },
  argTypes: {
    text: { name: 'slot (text)', control: 'text' },
    variant: { control: 'inline-radio', options: [...TOP_APP_BAR_VARIANTS] },
  },
  args: {
    text: 'Inbox',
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
      <kpzi-top-app-bar variant="medium">Medium title on its expanded second row</kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large">
        Large title with enough room for a second line when the page title is longer
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large" collapsed>
        Large title collapsed into the app-bar row
      </kpzi-top-app-bar>
    </div>
  ),
};

/** Medium and large variants keep one heading and move it between expanded and collapsed rows. */
export const MediumAndLarge: Story = {
  name: 'Medium and large (expanded and collapsed)',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ inlineSize: 'min(100%, 560px)' }}>
      <kpzi-top-app-bar variant="medium">
        <Navigation kind="back" />
        Settings
        <Overflow />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large">
        <Navigation kind="menu" />
        Notifications and activity from your workspace
        <Overflow />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large" collapsed scrolled>
        <Navigation kind="menu" />
        Notifications and activity from your workspace
        <Overflow />
      </kpzi-top-app-bar>
      <header className="kpzi-top-app-bar kpzi-top-app-bar--large">
        <div className="kpzi-top-app-bar__navigation">
          <button aria-label="Back">←</button>
        </div>
        <h1 className="kpzi-top-app-bar__title">Plain HTML/CSS large title</h1>
        <div className="kpzi-top-app-bar__actions">
          <button aria-label="More">⋮</button>
        </div>
      </header>
    </div>
  ),
};

const Navigation = ({ kind }: { kind: 'menu' | 'back' }) =>
  kind === 'menu' ? (
    <kpzi-icon-button slot="navigation" label="Open navigation">
      <kpzi-icon name="menu" />
    </kpzi-icon-button>
  ) : (
    <kpzi-icon-button slot="navigation" label="Back">
      <kpzi-icon name="arrow-back" />
    </kpzi-icon-button>
  );

const Overflow = () => (
  <kpzi-menu slot="actions">
    <kpzi-icon-button slot="trigger" label="More options">
      <kpzi-icon name="more-vert" />
    </kpzi-icon-button>
    <kpzi-menu-item>Mark all as read</kpzi-menu-item>
    <kpzi-menu-item>Settings</kpzi-menu-item>
  </kpzi-menu>
);

/** Menu or back navigation, and none, one or three actions with an overflow menu. */
export const NavigationAndActions: Story = {
  name: 'Navigation and actions',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ inlineSize: 'min(100%, 600px)' }}>
      <kpzi-top-app-bar>
        <Navigation kind="menu" />
        Inbox
      </kpzi-top-app-bar>
      <kpzi-top-app-bar>
        <Navigation kind="back" />
        Message
        <kpzi-icon-button slot="actions" label="Add to favourites">
          <kpzi-icon name="favorite" />
        </kpzi-icon-button>
      </kpzi-top-app-bar>
      <kpzi-top-app-bar>
        <Navigation kind="menu" />
        Inbox
        <kpzi-icon-button slot="actions" label="Search">
          <kpzi-icon name="search" />
        </kpzi-icon-button>
        <kpzi-icon-button slot="actions" label="Add to favourites">
          <kpzi-icon name="favorite" />
        </kpzi-icon-button>
        <Overflow />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="center-aligned">
        <Navigation kind="back" />
        Photos
        <Overflow />
      </kpzi-top-app-bar>
    </div>
  ),
};

/** Long titles stay on one line and end in an ellipsis; they never cover the buttons. */
export const LongTitle: Story = {
  name: 'Long title',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ inlineSize: 360 }}>
      <kpzi-top-app-bar>
        <Navigation kind="back" />
        Benachrichtigungseinstellungen für Gruppenunterhaltungen
        <Overflow />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="center-aligned">
        <Navigation kind="back" />
        Benachrichtigungseinstellungen für Gruppenunterhaltungen
        <kpzi-icon-button slot="actions" label="Search">
          <kpzi-icon name="search" />
        </kpzi-icon-button>
        <Overflow />
      </kpzi-top-app-bar>
    </div>
  ),
};

/** Medium keeps a long title to one line; large allows two lines and ellipsizes the remainder. */
export const LongTitleMediumLarge: Story = {
  name: 'Long title (medium and large)',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ inlineSize: 360 }}>
      <kpzi-top-app-bar variant="medium">
        <Navigation kind="back" />
        Quarterly financial reporting overview for the northern region
        <Overflow />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large">
        <Navigation kind="menu" />
        Notifications and activity from your workspace across all teams
        <Overflow />
      </kpzi-top-app-bar>
      <kpzi-top-app-bar variant="large" collapsed>
        <Navigation kind="menu" />
        Notifications and activity from your workspace across all teams
        <Overflow />
      </kpzi-top-app-bar>
    </div>
  ),
};

/** `scroll-target` observes the content: scroll the list and the bar raises; back at the top it flattens. */
export const ScrolledObserved: Story = {
  name: 'Scrolled (observed)',
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateRows: 'auto 1fr',
        blockSize: 360,
        inlineSize: 480,
        maxInlineSize: '100%',
        border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
      }}
    >
      <kpzi-top-app-bar scroll-target="sb-top-app-bar-messages">
        <Navigation kind="menu" />
        Messages
        <Overflow />
      </kpzi-top-app-bar>
      <div
        id="sb-top-app-bar-messages"
        tabIndex={0}
        role="region"
        aria-label="Messages"
        style={{ overflow: 'auto', background: 'var(--kpzi-color-surface)' }}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <p key={i} style={{ margin: 0, padding: 'var(--kpzi-space-3) var(--kpzi-space-4)' }}>
            Message {i + 1}
          </p>
        ))}
      </div>
    </div>
  ),
};

/** A screen frame: the app bar as the page banner, the navigation rail beside the content. */
export const WithNavigationRail: Story = {
  name: 'With the navigation rail',
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr',
        gridTemplateRows: 'auto 1fr',
        blockSize: 420,
        background: 'var(--kpzi-color-surface)',
        color: 'var(--kpzi-color-text)',
      }}
    >
      <kpzi-navigation layout="rail" label="Main" value="home" style={{ gridRow: '1 / 3' }}>
        <kpzi-navigation-item value="home" href="#home" label="Home" icon="home" />
        <kpzi-navigation-item value="people" href="#people" label="People" icon="person" />
        <kpzi-navigation-item value="settings" href="#settings" label="Settings" icon="settings" />
      </kpzi-navigation>
      <kpzi-top-app-bar landmark scroll-target="sb-top-app-bar-home">
        Home
        <kpzi-icon-button slot="actions" label="Search">
          <kpzi-icon name="search" />
        </kpzi-icon-button>
        <Overflow />
      </kpzi-top-app-bar>
      <main
        id="sb-top-app-bar-home"
        tabIndex={0}
        style={{ overflow: 'auto', padding: 'var(--kpzi-space-4)' }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ marginBlock: '0 var(--kpzi-space-4)' }}>
            Update {i + 1}: the team shipped another improvement this week.
          </p>
        ))}
      </main>
    </div>
  ),
};
