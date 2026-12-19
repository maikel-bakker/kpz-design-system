/**
 * Display blocks for the Foundations pages in Storybook. Everything is read from tokens.json (see
 * `tokens.ts`) and painted with the real CSS custom properties, so a token change shows up here
 * without editing the pages. Light and dark are shown side by side: a `data-kpzi-theme` wrapper
 * forces the theme of its subtree, whatever the toolbar or the OS says. Docs-only.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  CONTRAST_PAIRS,
  MINIMUM,
  contrastOf,
  meetsRequirement,
  type ContrastPair,
  parseBackground,
  stateLayerColor,
} from './contrast';
import { colorIn, referenceOf, resolveValue, token, tokensIn, type TokenEntry } from './tokens';

type Theme = 'light' | 'dark';
const THEMES: Theme[] = ['light', 'dark'];

const mono: CSSProperties = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.8125rem',
};
const scroll: CSSProperties = { overflowX: 'auto' };

type ShadowLayer = Record<'offsetX' | 'offsetY' | 'blur' | 'spread' | 'color', string>;
const isShadow = (value: unknown): value is ShadowLayer[] =>
  Array.isArray(value) && value.every((layer) => typeof layer === 'object' && 'offsetY' in layer);

/**
 * A token value as text: strings and numbers as they are, shadows as a box-shadow list, other
 * composite values as JSON.
 */
function show(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (isShadow(value)) {
    return value
      .map((l) =>
        [
          l.offsetX,
          l.offsetY,
          l.blur,
          l.spread,
          l.color.replace(/^\{color\.semantic\.(.+)\}$/, '$1'),
        ].join(' '),
      )
      .join(', ');
  }
  return JSON.stringify(value);
}

/** Shows the value of a token as written, plus what a reference resolves to. */
function valueLabel(value: unknown, theme: Theme = 'light'): string {
  const ref = referenceOf(value);
  return ref ? `${ref} → ${show(resolveValue(value, theme))}` : show(value);
}

function Swatch({ cssVar, theme, size = 40 }: { cssVar: string; theme: Theme; size?: number }) {
  return (
    <span
      data-kpzi-theme={theme}
      aria-hidden="true"
      style={{
        display: 'inline-block',
        inlineSize: size,
        blockSize: size,
        borderRadius: 'var(--kpzi-radius-md)',
        background: `var(${cssVar})`,
        border: '1px solid var(--kpzi-color-border)',
        verticalAlign: 'middle',
      }}
    />
  );
}

/**
 * Renders its children once per theme, each on that theme's canvas. Use it for specimens that
 * must be checked in both themes.
 */
export function ThemePanels({ children }: { children: (theme: Theme) => ReactNode }) {
  return (
    <div
      className="sb-unstyled"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
        gap: 16,
        margin: '16px 0',
      }}
    >
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          aria-label={`${theme === 'light' ? 'Light' : 'Dark'} theme`}
          style={{
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
            font: 'var(--kpzi-type-body)',
            border: '1px solid var(--kpzi-color-border)',
            borderRadius: 'var(--kpzi-radius-lg)',
            padding: 'var(--kpzi-space-6)',
          }}
        >
          <p
            style={{
              margin: '0 0 var(--kpzi-space-4)',
              font: 'var(--kpzi-type-label)',
              color: 'var(--kpzi-color-text-muted)',
            }}
          >
            {theme === 'light' ? 'Light' : 'Dark'}
          </p>
          {children(theme)}
        </section>
      ))}
    </div>
  );
}

/** Every semantic colour: swatches in both themes, the custom property, values and purpose. */
export function SemanticColors() {
  const colors = tokensIn('color.semantic').filter((t) => t.path !== 'color.semantic.transparent');
  return (
    <div style={scroll}>
      <table>
        <thead>
          <tr>
            <th>Light</th>
            <th>Dark</th>
            <th>Token</th>
            <th>Values (light / dark)</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          {colors.map((t) => (
            <tr key={t.path}>
              <td>
                <Swatch cssVar={t.cssVar} theme="light" />
              </td>
              <td>
                <Swatch cssVar={t.cssVar} theme="dark" />
              </td>
              <td>
                <code>{t.cssVar}</code>
              </td>
              <td style={mono}>
                {colorIn(t.path, 'light')} / {colorIn(t.path, 'dark')}
              </td>
              <td>{t.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Palette primitives. Shown for reference: components never consume them. */
export function Palette() {
  const primitives = tokensIn('color.primitive').filter((t) => t.value !== 'transparent');
  return (
    <div
      className="sb-unstyled"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))',
        gap: 12,
        margin: '16px 0',
      }}
    >
      {primitives.map((t) => (
        <figure key={t.path} style={{ margin: 0 }}>
          <span
            aria-hidden="true"
            style={{
              display: 'block',
              blockSize: 48,
              borderRadius: 8,
              background: `var(${t.cssVar})`,
              border: '1px solid var(--kpzi-color-border)',
            }}
          />
          <figcaption style={{ ...mono, marginBlockStart: 4 }}>
            {t.path.replace('color.primitive.', '')}
            <br />
            {show(t.value)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function ContrastCell({ pair, theme }: { pair: ContrastPair; theme: Theme }) {
  const ratio = contrastOf(pair, theme);
  const minimum = MINIMUM[pair.requirement];
  const verdict =
    pair.requirement === 'exempt'
      ? 'Exempt'
      : meetsRequirement(pair, theme)
        ? 'Pass'
        : `Below ${minimum}:1`;
  const fg = token(`color.semantic.${pair.fg}`).cssVar;
  const { surface, state } = parseBackground(pair.bg);
  const under = `var(${token(`color.semantic.${surface}`).cssVar})`;
  // A state layer over a surface, mixed the same way the button's HTML/CSS layer does it.
  const background = state
    ? `color-mix(in sRGB, var(${token(`color.semantic.${stateLayerColor(surface)}`).cssVar}) calc(var(${token(`state-layer.${state}`).cssVar}) * 100%), ${under})`
    : under;
  return (
    <td>
      <span
        data-kpzi-theme={theme}
        aria-hidden="true"
        style={{
          display: 'inline-grid',
          placeItems: 'center',
          inlineSize: 40,
          blockSize: 28,
          marginInlineEnd: 8,
          borderRadius: 'var(--kpzi-radius-sm)',
          background,
          color: `var(${fg})`,
          border:
            pair.requirement === 'non-text'
              ? `3px solid var(${fg})`
              : '1px solid var(--kpzi-color-border)',
          font: 'var(--kpzi-type-label)',
        }}
      >
        {pair.requirement === 'non-text' ? '' : 'Aa'}
      </span>
      <span style={mono}>{ratio.toFixed(2)}:1</span> {verdict}
    </td>
  );
}

/** The contrast record for both themes, computed from tokens.json. */
export function ContrastRecord() {
  return (
    <div style={scroll}>
      <table>
        <thead>
          <tr>
            <th>Foreground on background</th>
            <th>Minimum</th>
            <th>Light</th>
            <th>Dark</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {CONTRAST_PAIRS.map((pair) => (
            <tr key={`${pair.fg}/${pair.bg}/${pair.requirement}`}>
              <td>
                <code>{pair.fg}</code> on <code>{pair.bg}</code>
              </td>
              <td>
                {pair.requirement === 'exempt'
                  ? 'Exempt'
                  : `${MINIMUM[pair.requirement]}:1 (${pair.requirement})`}
              </td>
              <ContrastCell pair={pair} theme="light" />
              <ContrastCell pair={pair} theme="dark" />
              <td>{pair.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A generic token table: custom property, value as written (and resolved), description. */
export function TokenTable({ prefix, exclude = [] }: { prefix: string; exclude?: string[] }) {
  const rows: TokenEntry[] = tokensIn(prefix).filter(
    (t) => !exclude.some((e) => t.path.startsWith(e)),
  );
  return (
    <div style={scroll}>
      <table>
        <thead>
          <tr>
            <th>Token</th>
            <th>Value</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.path}>
              <td>
                <code>{t.cssVar}</code>
              </td>
              <td style={mono}>{valueLabel(t.value)}</td>
              <td>{t.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The spacing scale as bars, with names and values. */
export function SpacingScale() {
  return (
    <div className="sb-unstyled" style={{ display: 'grid', gap: 8, margin: '16px 0' }}>
      {tokensIn('space').map((t) => (
        <div
          key={t.path}
          style={{
            display: 'grid',
            gridTemplateColumns: '11rem 4rem 1fr',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <code style={mono}>{t.cssVar}</code>
          <span style={mono}>{show(t.value)}</span>
          <span
            aria-hidden="true"
            style={{
              display: 'block',
              inlineSize: `var(${t.cssVar})`,
              blockSize: 16,
              background: 'var(--kpzi-color-action)',
              borderRadius: 2,
            }}
          />
        </div>
      ))}
    </div>
  );
}

/** The radius scale on sample shapes, in both themes. */
export function RadiusScale() {
  return (
    <ThemePanels>
      {() => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--kpzi-space-4)' }}>
          {tokensIn('radius').map((t) => (
            <figure key={t.path} style={{ margin: 0, textAlign: 'center' }}>
              <span
                aria-hidden="true"
                style={{
                  display: 'block',
                  inlineSize: 72,
                  blockSize: 48,
                  borderRadius: `var(${t.cssVar})`,
                  background: 'var(--kpzi-color-surface-raised)',
                  border: '1px solid var(--kpzi-color-border-strong)',
                }}
              />
              <figcaption
                style={{
                  ...mono,
                  marginBlockStart: 'var(--kpzi-space-2)',
                  color: 'var(--kpzi-color-text-muted)',
                }}
              >
                {t.path.replace('radius.', '')} · {show(t.value)}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </ThemePanels>
  );
}

const SAMPLE: Record<string, string> = {
  display: '€12,480',
  'heading-xl': 'Invoices',
  'heading-lg': 'Payment details',
  'heading-md': 'Billing address',
  'heading-sm': 'Recent activity',
  title: 'Invoice 1042',
  body: 'Invoices are sent on the first working day of the month. You can change the date in Billing settings.',
  'body-sm': 'Due in 3 days. Reminders go to the billing contact.',
  label: 'Save changes',
  'label-sm': 'Overdue',
  caption: 'Last edited 18 December 2026',
  code: 'npm run tokens',
};

/** A specimen for every typography role, with its parts. */
export function TypeRoles() {
  return (
    <div style={scroll}>
      <table>
        <thead>
          <tr>
            <th>Role</th>
            <th>Specimen</th>
            <th>Size / weight / line height</th>
          </tr>
        </thead>
        <tbody>
          {tokensIn('type').map((t) => {
            const role = t.path.replace('type.', '');
            const parts = t.value as Record<string, string>;
            return (
              <tr key={t.path}>
                <td>
                  <code>{t.cssVar}</code>
                  {t.description ? <div>{t.description}</div> : null}
                </td>
                <td>
                  <span
                    style={{ font: `var(${t.cssVar})`, display: 'block', maxInlineSize: '40ch' }}
                  >
                    {SAMPLE[role] ?? 'The quick brown fox'}
                  </span>
                </td>
                <td style={mono}>
                  {show(resolveValue(parts.fontSize))} / {show(resolveValue(parts.fontWeight))} /{' '}
                  {show(resolveValue(parts.lineHeight))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** The focus ring as components draw it, in both themes. */
export function FocusRingSample() {
  return (
    <ThemePanels>
      {() => (
        <span
          style={{
            display: 'inline-block',
            padding: 'var(--kpzi-space-2) var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-pill)',
            background: 'var(--kpzi-color-surface-raised)',
            outline: 'var(--kpzi-focus-ring-width) solid var(--kpzi-focus-ring-color)',
            outlineOffset: 'var(--kpzi-focus-ring-offset)',
            font: 'var(--kpzi-type-label)',
          }}
        >
          Focused control
        </span>
      )}
    </ThemePanels>
  );
}

/** Elevation levels 0 to 5 on the canvas, in both themes, each on the surface it is used with. */
export function ElevationScale() {
  const levels = [
    { level: 0, surface: 'surface', note: 'flat' },
    ...tokensIn('elevation').map((t) => {
      const level = Number(t.path.replace('elevation.', ''));
      return { level, surface: level >= 2 ? 'surface-overlay' : 'surface-raised', note: '' };
    }),
  ];
  return (
    <ThemePanels>
      {() => (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(5.5rem, 1fr))',
            gap: 'var(--kpzi-space-6)',
          }}
        >
          {levels.map(({ level, surface, note }) => (
            <figure key={level} style={{ margin: 0, textAlign: 'center' }}>
              <span
                aria-hidden="true"
                style={{
                  display: 'block',
                  blockSize: 56,
                  borderRadius: 'var(--kpzi-radius-lg)',
                  background: `var(--kpzi-color-${surface})`,
                  boxShadow: level ? `var(--kpzi-elevation-${level})` : 'none',
                  border: level
                    ? 'var(--kpzi-border-width-thin) solid var(--kpzi-color-transparent)'
                    : 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
                }}
              />
              <figcaption
                style={{
                  ...mono,
                  marginBlockStart: 'var(--kpzi-space-2)',
                  color: 'var(--kpzi-color-text-muted)',
                }}
              >
                {level === 0 ? 'level 0 · ' + note : `elevation-${level}`}
                <br />
                {surface}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </ThemePanels>
  );
}

const MENU_ITEMS = ['Rename', 'Duplicate', 'Move to folder'];

/**
 * A card in flow and a menu over a scrim, in both themes: the scrim, surface-overlay with
 * elevation-2 and its transparent border. A faux viewport, so the specimen stays in the page.
 */
export function OverlaySample() {
  return (
    <ThemePanels>
      {() => (
        <div
          style={{
            position: 'relative',
            blockSize: 220,
            borderRadius: 'var(--kpzi-radius-lg)',
            overflow: 'hidden',
            background: 'var(--kpzi-color-canvas)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              insetBlockStart: 'var(--kpzi-space-4)',
              insetInlineStart: 'var(--kpzi-space-4)',
              inlineSize: '11rem',
              padding: 'var(--kpzi-space-4)',
              borderRadius: 'var(--kpzi-radius-lg)',
              background: 'var(--kpzi-color-surface-raised)',
              boxShadow: 'var(--kpzi-elevation-1)',
              border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-transparent)',
            }}
          >
            <div style={{ font: 'var(--kpzi-type-title)' }}>Invoice 1042</div>
            <div
              style={{ font: 'var(--kpzi-type-body-sm)', color: 'var(--kpzi-color-text-muted)' }}
            >
              Card · surface-raised · elevation-1
            </div>
          </div>
          <div
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, background: 'var(--kpzi-color-scrim)' }}
          />
          <ul
            aria-label="Menu specimen"
            style={{
              position: 'absolute',
              insetBlockStart: 'var(--kpzi-space-12)',
              insetInlineStart: '10rem',
              inlineSize: '12rem',
              margin: 0,
              padding: 'var(--kpzi-space-2) 0',
              listStyle: 'none',
              borderRadius: 'var(--kpzi-radius-md)',
              background: 'var(--kpzi-color-surface-overlay)',
              color: 'var(--kpzi-color-text)',
              boxShadow: 'var(--kpzi-elevation-2)',
              border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-transparent)',
              font: 'var(--kpzi-type-body-sm)',
            }}
          >
            {MENU_ITEMS.map((item) => (
              <li key={item} style={{ padding: 'var(--kpzi-space-2) var(--kpzi-space-4)' }}>
                {item}
              </li>
            ))}
            <li
              style={{
                padding: 'var(--kpzi-space-2) var(--kpzi-space-4)',
                color: 'var(--kpzi-color-danger)',
              }}
            >
              Delete
            </li>
          </ul>
        </div>
      )}
    </ThemePanels>
  );
}

/**
 * The page grid of every window size class in both themes, each drawn to scale at the width where
 * its class starts (compact at 360px): margins and gutters keep their proportion to the window, so
 * twelve columns still fit in a narrow panel.
 */
export function GridClasses() {
  const classes = ['compact', 'medium', 'expanded', 'large', 'extra-large'];
  return (
    <ThemePanels>
      {() => (
        <div style={{ display: 'grid', gap: 'var(--kpzi-space-4)' }}>
          {classes.map((name) => {
            const columns = Number(token(`grid.${name}.columns`).value);
            const starts = name === 'compact' ? '0' : show(token(`breakpoint.${name}`).value);
            const width = name === 'compact' ? 360 : parseFloat(starts);
            // A length at the class's starting width, scaled to the specimen's own width.
            const scaled = (part: 'margin' | 'gutter') =>
              `calc(${parseFloat(show(resolveValue(token(`grid.${name}.${part}`).value)))} / ${width} * 100cqi)`;
            return (
              <div key={name} style={{ containerType: 'inline-size' }}>
                <p style={{ margin: '0 0 var(--kpzi-space-1)', font: 'var(--kpzi-type-label-sm)' }}>
                  {name} · from {starts} · {columns} columns
                </p>
                <div
                  aria-hidden="true"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    columnGap: scaled('gutter'),
                    paddingInline: scaled('margin'),
                    blockSize: 'var(--kpzi-space-8)',
                    background: 'var(--kpzi-color-surface-raised)',
                    border: '1px solid var(--kpzi-color-border)',
                    borderRadius: 'var(--kpzi-radius-sm)',
                  }}
                >
                  {Array.from({ length: columns }, (_, i) => (
                    <span
                      key={i}
                      style={{
                        background: 'color-mix(in sRGB, var(--kpzi-color-action) 24%, transparent)',
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ThemePanels>
  );
}

/** The live page grid: reads the current class's custom properties, so it follows the window. */
export function LiveGrid() {
  return (
    <ThemePanels>
      {() => (
        <div
          aria-hidden="true"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(var(--kpzi-grid-columns), minmax(0, 1fr))',
            // Twelve columns are drawn; the ones beyond the current count wrap into hidden rows.
            gridTemplateRows: '100%',
            gridAutoRows: 0,
            overflow: 'hidden',
            columnGap: 'var(--kpzi-grid-gutter)',
            paddingInline: 'var(--kpzi-grid-margin)',
            blockSize: 'var(--kpzi-space-12)',
            background: 'var(--kpzi-color-surface-raised)',
            border: '1px solid var(--kpzi-color-border)',
            borderRadius: 'var(--kpzi-radius-sm)',
          }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              style={{
                background: 'color-mix(in sRGB, var(--kpzi-color-action) 24%, transparent)',
              }}
            />
          ))}
        </div>
      )}
    </ThemePanels>
  );
}

/**
 * Every easing token drawn as its curve (time across, progress up), in both themes. The curves
 * are read from tokens.json, so the drawing follows the tokens.
 */
export function EasingCurves() {
  const curves = tokensIn('motion.easing');
  const size = 96;
  const pad = 8;
  return (
    <ThemePanels>
      {() => (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(7.5rem, 1fr))',
            gap: 'var(--kpzi-space-4)',
          }}
        >
          {curves.map((t) => {
            const [x1, y1, x2, y2] = t.value as number[];
            const px = (x: number) => pad + x * size;
            const py = (y: number) => pad + (1 - y) * size;
            const name = t.path.replace('motion.easing.', '');
            return (
              <figure key={t.path} style={{ margin: 0 }}>
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${size + pad * 2} ${size + pad * 2}`}
                  style={{ inlineSize: '100%', maxInlineSize: '8rem', display: 'block' }}
                >
                  <rect
                    x={pad}
                    y={pad}
                    width={size}
                    height={size}
                    fill="none"
                    stroke="var(--kpzi-color-border)"
                  />
                  <path
                    d={`M ${px(0)} ${py(0)} C ${px(x1)} ${py(y1)}, ${px(x2)} ${py(y2)}, ${px(1)} ${py(1)}`}
                    fill="none"
                    stroke="var(--kpzi-color-action)"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                </svg>
                <figcaption
                  style={{
                    ...mono,
                    marginBlockStart: 'var(--kpzi-space-1)',
                    color: 'var(--kpzi-color-text-muted)',
                  }}
                >
                  {name}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
    </ThemePanels>
  );
}
