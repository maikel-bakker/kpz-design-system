import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import '../../icons/more-vert';
import type { KpziListItemVariant } from './kpzi-list-item';
import { LIST_ITEM_VARIANTS } from './kpzi-list-item.css';

interface ListItemArgs {
  text: string;
  variant: KpziListItemVariant;
}

const meta: Meta<ListItemArgs> = {
  title: 'Components/List item',
  parameters: {
    docs: {
      description: {
        // TODO: one or two sentences on what the component is for.
        component:
          '`<kpzi-list-item>`: a structured row with native primary and secondary targets.',
      },
    },
  },
  argTypes: {
    text: { name: 'slot (text)', control: 'text' },
    variant: { control: 'inline-radio', options: [...LIST_ITEM_VARIANTS] },
  },
  args: {
    text: 'List item content',
    variant: 'default',
  },
};

export default meta;
type Story = StoryObj<ListItemArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ variant }) => (
    <ul className="kpzi-list">
      <kpzi-list-item
        variant={variant}
        headline="Account"
        supporting-text="Name, email and password"
        type="link"
        href="/account"
      >
        <span slot="leading" aria-hidden="true">
          ●
        </span>
        <kpzi-icon-button slot="trailing" label="More actions">
          <kpzi-icon name="more-vert" />
        </kpzi-icon-button>
      </kpzi-list-item>
    </ul>
  ),
};

/** The HTML/CSS layer on a plain native element: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <ul className="kpzi-list">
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
          <ul className="kpzi-list">
            <kpzi-list-item headline={text} type="button" />
          </ul>
          <ul className="kpzi-list">
            <li className="kpzi-list-item">
              <button className="kpzi-list-item__action" type="button">
                <span className="kpzi-list-item__content">
                  <span className="kpzi-list-item__headline">{text}</span>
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
