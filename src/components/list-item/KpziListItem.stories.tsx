import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../list/index';
import type {} from '../list/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import '../switch/index';
import type {} from '../switch/jsx';
import '../../icons/person';
import '../../icons/more-vert';
import type { KpziListItemType } from './kpzi-list-item';
import { LIST_ITEM_TYPES } from './kpzi-list-item.css';

interface ListItemArgs {
  type: KpziListItemType;
  headline: string;
  supportingText: string;
  overline: string;
  href: string;
  disabled: boolean;
}

const meta: Meta<ListItemArgs> = {
  title: 'Components/List item',
  parameters: {
    docs: {
      description: {
        component:
          "`<kpzi-list-item>` is a row in a `<kpzi-list>`. Its headline is the row's one primary target; leading and trailing content sits beside it. See List for usage.",
      },
    },
  },
  argTypes: {
    type: { control: 'inline-radio', options: [...LIST_ITEM_TYPES] },
    headline: { control: 'text' },
    supportingText: { control: 'text' },
    overline: { control: 'text' },
    href: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    type: 'link',
    headline: 'Ana Silva',
    supportingText: 'Design lead',
    overline: '',
    href: '#ana',
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<ListItemArgs>;

/** The Web Component with every control, in a list. */
export const Playground: Story = {
  render: ({ type, headline, supportingText, overline, href, disabled }) => (
    <div style={{ inlineSize: '28rem', maxInlineSize: '100%' }}>
      <kpzi-list label="Contacts">
        <kpzi-list-item
          type={type}
          headline={headline}
          supporting-text={supportingText}
          overline={overline}
          href={href}
          disabled={disabled}
        >
          <kpzi-icon slot="leading" name="person" />
          <kpzi-icon-button slot="trailing" label={`More for ${headline}`}>
            <kpzi-icon name="more-vert" />
          </kpzi-icon-button>
        </kpzi-list-item>
      </kpzi-list>
    </div>
  ),
};

/** The HTML/CSS layer: a link row with a separate trailing action. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <ul
      className="kpzi-list"
      aria-label="Contacts"
      style={{ inlineSize: '28rem', maxInlineSize: '100%' }}
    >
      <li className="kpzi-list-item kpzi-list-item--two-line">
        <span className="kpzi-list-item__leading">
          <kpzi-icon name="person" />
        </span>
        <span className="kpzi-list-item__content">
          <a className="kpzi-list-item__action" href="#ana">
            Ana Silva
          </a>
          <span className="kpzi-list-item__supporting">Design lead</span>
        </span>
        <span className="kpzi-list-item__trailing">
          <button className="kpzi-icon-button" type="button" aria-label="More for Ana Silva">
            <kpzi-icon name="more-vert" />
          </button>
        </span>
      </li>
    </ul>
  ),
};
