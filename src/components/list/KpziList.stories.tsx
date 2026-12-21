import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../list-item/index';
import type {} from '../list-item/jsx';
import '../switch/index';
import type {} from '../switch/jsx';
import type { KpziListVariant } from './kpzi-list';
import { LIST_VARIANTS } from './kpzi-list.css';

interface ListArgs {
  text: string;
  variant: KpziListVariant;
}

const meta: Meta<ListArgs> = {
  title: 'Components/List',
  parameters: {
    docs: {
      description: {
        // TODO: one or two sentences on what the component is for.
        component:
          '`<kpzi-list>`: a vertical stack of related rows for settings, contacts and files.',
      },
    },
  },
  argTypes: {
    text: { name: 'slot (text)', control: 'text' },
    variant: { control: 'inline-radio', options: [...LIST_VARIANTS] },
  },
  args: {
    text: 'List content',
    variant: 'default',
  },
};

export default meta;
type Story = StoryObj<ListArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ variant }) => (
    <kpzi-list label="Settings" variant={variant}>
      <kpzi-list-item
        headline="Account"
        supporting-text="Name, email and password"
        type="link"
        href="/account"
      />
      <kpzi-list-item headline="Notifications" supporting-text="Email and push" type="button" />
      <kpzi-list-item headline="Wi-Fi" type="static">
        <kpzi-switch slot="trailing" label="Wi-Fi" checked />
      </kpzi-list-item>
    </kpzi-list>
  ),
};

/** The HTML/CSS layer on a plain native element: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <ul className="kpzi-list" aria-label="Settings">
      <li className="kpzi-list-item">
        <a className="kpzi-list-item__action" href="/account">
          <span className="kpzi-list-item__content">
            <span className="kpzi-list-item__headline">Account</span>
            <span className="kpzi-list-item__supporting">Name and email</span>
          </span>
        </a>
      </li>
    </ul>
  ),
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
          <kpzi-list label="Settings">
            <kpzi-list-item headline="Account" type="link" href="/account" />
            <kpzi-list-item headline="Notifications" type="button" />
          </kpzi-list>
          <ul className="kpzi-list" aria-label="Settings">
            <li className="kpzi-list-item">
              <a className="kpzi-list-item__action" href="/account">
                <span className="kpzi-list-item__content">
                  <span className="kpzi-list-item__headline">Account</span>
                </span>
              </a>
            </li>
            <li className="kpzi-list-item">
              <button className="kpzi-list-item__action" type="button">
                <span className="kpzi-list-item__content">
                  <span className="kpzi-list-item__headline">Notifications</span>
                </span>
              </button>
            </li>
          </ul>
        </section>
      ))}
    </div>
  ),
};

// TODO: stories for every variant, size and state, with realistic, long and empty content.
