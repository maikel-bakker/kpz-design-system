import type { Meta, StoryObj } from '@storybook/react-vite';
import { KPZI_ICONS, type KpziIconName } from '../../icons/catalog';
import './index';
import type {} from './jsx';
import type { KpziIconSize } from './kpzi-icon';
import { ICON_SIZES } from './kpzi-icon.css';
import { KPZI_ICON_VIEW_BOX } from './registry';

interface IconArgs {
  name: KpziIconName;
  size: KpziIconSize;
  label: string;
}

const ICON_NAMES = Object.keys(KPZI_ICONS) as KpziIconName[];

const meta: Meta<IconArgs> = {
  title: 'Components/Icon',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-icon>`: one icon from the KPZI set (Material Symbols Rounded) at a token size, coloured by the text around it.',
      },
    },
  },
  // Icons have no colour of their own, so each story paints the theme's canvas and text colour.
  // Docs pages follow the OS theme while the toolbar Theme forces stories; without this, a light
  // story on a dark docs page would draw dark icons on dark.
  decorators: [
    (Story) => (
      <div
        style={{
          padding: 'var(--kpzi-space-4)',
          borderRadius: 'var(--kpzi-radius-md)',
          background: 'var(--kpzi-color-canvas)',
          color: 'var(--kpzi-color-text)',
        }}
      >
        <Story />
      </div>
    ),
  ],
  argTypes: {
    name: { control: 'select', options: ICON_NAMES },
    size: { control: 'inline-radio', options: [...ICON_SIZES] },
    label: { control: 'text' },
  },
  args: {
    name: 'search',
    size: 'md',
    label: '',
  },
};

export default meta;
type Story = StoryObj<IconArgs>;

/** The Web Component with every control. Leave `label` empty for a decorative icon. */
export const Playground: Story = {
  render: ({ name, size, label }) => (
    <kpzi-icon name={name} size={size} label={label || undefined}></kpzi-icon>
  ),
};

/** A pasted SVG with the `.kpzi-icon` class: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <svg
          key={size}
          className={`kpzi-icon kpzi-icon--${size}`}
          viewBox={KPZI_ICON_VIEW_BOX}
          aria-hidden="true"
          focusable="false"
        >
          <path d={KPZI_ICONS.search.path} />
        </svg>
      ))}
      <svg
        className="kpzi-icon kpzi-icon--mirror"
        viewBox={KPZI_ICON_VIEW_BOX}
        aria-hidden="true"
        focusable="false"
      >
        <path d={KPZI_ICONS['arrow-back'].path} />
      </svg>
    </div>
  ),
};

/** `sm` 18px inside controls, `md` 24px standalone (default), `lg` 36px for emphasis. */
export const Sizes: Story = {
  parameters: { controls: { include: ['name'] } },
  render: ({ name }) => (
    <div className="sb-row" style={{ alignItems: 'end' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="sb-column" style={{ alignItems: 'center' }}>
          <kpzi-icon name={name} size={size}></kpzi-icon>
          <code>{size}</code>
        </div>
      ))}
    </div>
  ),
};

/** Every icon in the KPZI set. Directional icons (marked ↔) flip right-to-left. */
export const IconSet: Story = {
  name: 'Icon set',
  parameters: { controls: { include: ['size'] }, layout: 'padded' },
  render: ({ size }) => (
    <ul
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))',
        gap: 'var(--kpzi-space-4)',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      }}
    >
      {ICON_NAMES.map((name) => (
        <li key={name} className="sb-column" style={{ alignItems: 'center' }}>
          <kpzi-icon name={name} size={size}></kpzi-icon>
          <code>
            {name}
            {KPZI_ICONS[name].mirror ? ' ↔' : ''}
          </code>
        </li>
      ))}
    </ul>
  ),
};

/** Icons take the text colour around them (`currentColor`), so they follow every role. */
export const Colour: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {(
        [
          ['text', 'search', 'Default text'],
          ['text-muted', 'info', 'Muted text'],
          ['action', 'open-in-new', 'Action'],
          ['danger', 'error', 'Danger'],
          ['success', 'check-circle', 'Success'],
        ] as const
      ).map(([role, name, text]) => (
        <p
          key={role}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--kpzi-space-2)',
            margin: 0,
            color: `var(--kpzi-color-${role})`,
          }}
        >
          <kpzi-icon name={name}></kpzi-icon>
          {text}
        </p>
      ))}
    </div>
  ),
};

/** Directional icons flip right-to-left; other icons keep their drawing. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column">
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} className="sb-row">
          <code>{dir}</code>
          <kpzi-icon name="arrow-back"></kpzi-icon>
          <kpzi-icon name="arrow-forward"></kpzi-icon>
          <kpzi-icon name="chevron-backward"></kpzi-icon>
          <kpzi-icon name="send"></kpzi-icon>
          <kpzi-icon name="search"></kpzi-icon>
          <kpzi-icon name="help"></kpzi-icon>
        </div>
      ))}
    </div>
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
          className="sb-row"
          style={{
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <kpzi-icon name="home"></kpzi-icon>
          <kpzi-icon name="settings"></kpzi-icon>
          <kpzi-icon name="favorite"></kpzi-icon>
          <span style={{ color: 'var(--kpzi-color-danger)' }}>
            <kpzi-icon name="warning" label="Warning"></kpzi-icon>
          </span>
          <svg
            className="kpzi-icon"
            viewBox={KPZI_ICON_VIEW_BOX}
            aria-hidden="true"
            focusable="false"
          >
            <path d={KPZI_ICONS.person.path} />
          </svg>
        </section>
      ))}
    </div>
  ),
};

/** The outlined icons that have a filled (fill 1) form, beside it, in both themes. */
const FILLED_PAIRS = ICON_NAMES.filter((name) =>
  ICON_NAMES.includes(`${name}-filled` as KpziIconName),
);

/**
 * Outlined and filled pairs in both themes. The filled form (`<name>-filled`) is only for a
 * selected or toggled state: the component swaps to it when the item is selected.
 */
export const Filled: Story = {
  name: 'Filled icons',
  parameters: { controls: { include: ['size'] }, layout: 'padded' },
  render: ({ size }) => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          aria-label={`${theme} theme`}
          style={{
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <table style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th
                  scope="col"
                  style={{ paddingInlineEnd: 'var(--kpzi-space-4)', textAlign: 'start' }}
                >
                  Outlined (default)
                </th>
                <th scope="col" style={{ textAlign: 'start' }}>
                  Filled (selected)
                </th>
              </tr>
            </thead>
            <tbody>
              {FILLED_PAIRS.map((name) => (
                <tr key={name}>
                  <td
                    style={{
                      paddingBlock: 'var(--kpzi-space-2)',
                      paddingInlineEnd: 'var(--kpzi-space-4)',
                    }}
                  >
                    <span className="sb-row">
                      <kpzi-icon name={name} size={size}></kpzi-icon>
                      <code>{name}</code>
                    </span>
                  </td>
                  <td style={{ paddingBlock: 'var(--kpzi-space-2)' }}>
                    <span className="sb-row">
                      <kpzi-icon name={`${name}-filled` as KpziIconName} size={size}></kpzi-icon>
                      <code>{name}-filled</code>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  ),
};
