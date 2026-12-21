import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../list-item/index';
import type {} from '../list-item/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import '../switch/index';
import type {} from '../switch/jsx';
import '../checkbox/index';
import type {} from '../checkbox/jsx';
import '../../icons/person';
import '../../icons/settings';
import '../../icons/home';
import '../../icons/info';
import '../../icons/more-vert';
import '../../icons/chevron-forward';
import type { KpziListLines, KpziListVariant } from './kpzi-list';
import { LIST_LINES, LIST_VARIANTS } from './kpzi-list.css';

interface ListArgs {
  variant: KpziListVariant;
  lines: KpziListLines;
  subheader: string;
}

const meta: Meta<ListArgs> = {
  title: 'Components/List',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-list>` and `<kpzi-list-item>`: a vertical list of related rows, such as settings, contacts or files. Each row has at most one primary target that covers the row, and secondary actions beside it.',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: [...LIST_VARIANTS] },
    lines: { control: 'inline-radio', options: [...LIST_LINES] },
    subheader: { control: 'text' },
  },
  args: { variant: 'divided', lines: '1', subheader: 'Settings' },
};

export default meta;
type Story = StoryObj<ListArgs>;

const frame = { inlineSize: '28rem', maxInlineSize: '100%' } as const;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ variant, lines, subheader }) => (
    <div style={frame}>
      <kpzi-list variant={variant} lines={lines} subheader={subheader}>
        <kpzi-list-item
          type="link"
          href="#account"
          headline="Account"
          supporting-text="Name, email and password"
        >
          <kpzi-icon slot="leading" name="person" />
          <kpzi-icon slot="trailing" name="chevron-forward" />
        </kpzi-list-item>
        <kpzi-list-item type="button" headline="Check for updates" supporting-text="Version 4.2">
          <kpzi-icon slot="leading" name="info" />
        </kpzi-list-item>
        <kpzi-list-item headline="Wi-Fi" supporting-text="Home network">
          <kpzi-icon slot="leading" name="home" />
          <kpzi-switch slot="trailing" label="Wi-Fi" checked />
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};

/** The HTML/CSS layer on plain native elements: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <ul className="kpzi-list kpzi-list--divided" aria-label="Settings">
        <li className="kpzi-list-item">
          <span className="kpzi-list-item__leading">
            <kpzi-icon name="person" />
          </span>
          <span className="kpzi-list-item__content">
            <a className="kpzi-list-item__action" href="#account">
              Account
            </a>
            <span className="kpzi-list-item__supporting">Name, email and password</span>
          </span>
        </li>
        <li className="kpzi-list-item">
          <span className="kpzi-list-item__leading">
            <kpzi-icon name="info" />
          </span>
          <span className="kpzi-list-item__content">
            <button className="kpzi-list-item__action" type="button">
              Check for updates
            </button>
          </span>
          <span className="kpzi-list-item__trailing">
            <button className="kpzi-icon-button" type="button" aria-label="More for updates">
              <kpzi-icon name="more-vert" />
            </button>
          </span>
        </li>
        <li className="kpzi-list-item">
          <span className="kpzi-list-item__leading">
            <kpzi-icon name="home" />
          </span>
          <span className="kpzi-list-item__content">
            <label className="kpzi-list-item__action" htmlFor="list-html-wifi">
              Wi-Fi
            </label>
          </span>
          <span className="kpzi-list-item__trailing">
            <span className="kpzi-switch">
              <input
                id="list-html-wifi"
                className="kpzi-switch__input"
                type="checkbox"
                role="switch"
                defaultChecked
              />
            </span>
          </span>
        </li>
      </ul>
    </div>
  ),
};

/** One-, two- and three-line rows: each list sets a minimum, and rows grow with their content. */
export const Lines: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={frame}>
      <kpzi-list label="One-line" variant="divided">
        <kpzi-list-item type="link" href="#a" headline="Inbox">
          <kpzi-icon slot="leading" name="home" />
          <span slot="trailing">24</span>
        </kpzi-list-item>
        <kpzi-list-item type="link" href="#b" headline="Settings">
          <kpzi-icon slot="leading" name="settings" />
        </kpzi-list-item>
      </kpzi-list>
      <kpzi-list label="Two-line" lines="2" variant="divided">
        <kpzi-list-item type="link" href="#c" headline="Ana Silva" supporting-text="Design lead">
          <kpzi-icon slot="leading" name="person" />
        </kpzi-list-item>
        <kpzi-list-item type="link" href="#d" headline="Kenji Mori" supporting-text="Engineer">
          <kpzi-icon slot="leading" name="person" />
        </kpzi-list-item>
      </kpzi-list>
      <kpzi-list label="Three-line" lines="3" variant="divided">
        <kpzi-list-item
          type="link"
          href="#e"
          overline="PDF · 2.4 MB"
          headline="Quarterly report"
          supporting-text="Revenue, costs and the plan for next quarter, shared by Ana"
        >
          <kpzi-icon-button slot="trailing" label="More for Quarterly report">
            <kpzi-icon name="more-vert" />
          </kpzi-icon-button>
        </kpzi-list-item>
        <kpzi-list-item
          type="link"
          href="#f"
          overline="Sheet · 310 kB"
          headline="Budget"
          supporting-text="Updated yesterday"
        >
          <kpzi-icon-button slot="trailing" label="More for Budget">
            <kpzi-icon name="more-vert" />
          </kpzi-icon-button>
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};

/** Control rows: the whole row toggles its switch or checkbox. */
export const Controls: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={frame}>
      <kpzi-list subheader="Connections" variant="divided">
        <kpzi-list-item headline="Wi-Fi" supporting-text="Home network">
          <kpzi-switch slot="trailing" label="Wi-Fi" checked />
        </kpzi-list-item>
        <kpzi-list-item headline="Bluetooth">
          <kpzi-switch slot="trailing" label="Bluetooth" />
        </kpzi-list-item>
      </kpzi-list>
      <kpzi-list subheader="Notify me about">
        <kpzi-list-item headline="Comments">
          <kpzi-checkbox slot="leading" label="Comments" checked />
        </kpzi-list-item>
        <kpzi-list-item headline="Mentions">
          <kpzi-checkbox slot="leading" label="Mentions" />
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};

/** Disabled rows of each kind. */
export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <kpzi-list label="Disabled rows" variant="divided">
        <kpzi-list-item
          type="link"
          href="#a"
          headline="Billing"
          supporting-text="Admins only"
          disabled
        >
          <kpzi-icon slot="leading" name="settings" />
        </kpzi-list-item>
        <kpzi-list-item type="button" headline="Sync now" supporting-text="Offline" disabled>
          <kpzi-icon slot="leading" name="info" />
        </kpzi-list-item>
        <kpzi-list-item headline="Location" supporting-text="Managed by your organisation" disabled>
          <kpzi-switch slot="trailing" label="Location" disabled />
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};

/** Long text wraps; nothing is clipped. */
export const LongText: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ inlineSize: '18rem', maxInlineSize: '100%' }}>
      <kpzi-list label="Long text" variant="divided">
        <kpzi-list-item
          type="link"
          href="#a"
          headline="A headline long enough to wrap onto a second line"
          supporting-text="Supporting text that also wraps when the list is narrow, without clipping"
        >
          <kpzi-icon slot="leading" name="info" />
          <kpzi-icon-button slot="trailing" label="More">
            <kpzi-icon name="more-vert" />
          </kpzi-icon-button>
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};

/** Both themes side by side. `data-kpzi-theme` scopes a theme to a section. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: (args) => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          style={{
            flex: 1,
            padding: 'var(--kpzi-space-4)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          {Playground.render?.(args, {} as never)}
        </section>
      ))}
    </div>
  ),
};

/** Right-to-left: leading and trailing swap sides and the chevron mirrors. */
export const RightToLeft: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" lang="ar" style={frame}>
      <kpzi-list subheader="الإعدادات" variant="divided">
        <kpzi-list-item
          type="link"
          href="#account"
          headline="الحساب"
          supporting-text="الاسم والبريد الإلكتروني"
        >
          <kpzi-icon slot="leading" name="person" />
          <kpzi-icon slot="trailing" name="chevron-forward" />
        </kpzi-list-item>
        <kpzi-list-item headline="الواي فاي">
          <kpzi-icon slot="leading" name="home" />
          <kpzi-switch slot="trailing" label="الواي فاي" checked />
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};
