import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import { KPZI_ICONS, type KpziIconName } from '../../icons/catalog';
import { KPZI_ICON_VIEW_BOX } from '../icon/registry';
import '../button';
import './index';
import type {} from './jsx';
import type { KpziSearch, KpziSearchSuggestion, KpziSearchView } from './kpzi-search';

const COMPONENTS: KpziSearchSuggestion[] = [
  { value: 'badge', label: 'Badge' },
  { value: 'bottom-sheet', label: 'Bottom sheet', disabled: true },
  { value: 'button', label: 'Button' },
  { value: 'card', label: 'Card' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'chip', label: 'Chip' },
  { value: 'radio', label: 'Radio' },
  { value: 'slider', label: 'Slider' },
  { value: 'snackbar', label: 'Snackbar' },
  { value: 'text-field', label: 'Text field' },
  { value: 'tooltip', label: 'Tooltip' },
];

const ARABIC: KpziSearchSuggestion[] = [
  { value: 'button', label: 'زر' },
  { value: 'badge', label: 'شارة' },
  { value: 'card', label: 'بطاقة' },
];

/**
 * Wires `suggestions` the way an app does: on each `input`, "fetch" after a short delay and set
 * the results that match the query.
 */
function useSuggestions(source: readonly KpziSearchSuggestion[], open = false) {
  const ref = useRef<KpziSearch>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onInput = () => {
      clearTimeout(timer);
      const query = host.value.trim().toLowerCase();
      timer = setTimeout(() => {
        host.suggestions = query
          ? source.filter((item) => item.label.toLowerCase().includes(query))
          : [];
      }, 150);
    };
    host.addEventListener('input', onInput);
    if (open) {
      // A specimen of the open list: focus the input and supply results for the shown query.
      host.focus();
      host.suggestions = source.filter((item) =>
        item.label.toLowerCase().includes(host.value.toLowerCase()),
      );
    }
    return () => {
      clearTimeout(timer);
      host.removeEventListener('input', onInput);
    };
  }, [source, open]);
  return ref;
}

function Search(props: {
  label: string;
  placeholder?: string;
  value?: string;
  source?: readonly KpziSearchSuggestion[];
  open?: boolean;
  countText?: string;
  noResultsText?: string;
  clearLabel?: string;
  view?: KpziSearchView;
}) {
  const { source = COMPONENTS, open, countText, noResultsText, clearLabel, ...rest } = props;
  const ref = useSuggestions(source, open);
  return (
    <div style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: open ? '240px' : 0 }}>
      <kpzi-search
        ref={ref}
        {...rest}
        {...(countText ? { 'count-text': countText } : {})}
        {...(noResultsText ? { 'no-results-text': noResultsText } : {})}
        {...(clearLabel ? { 'clear-label': clearLabel } : {})}
      />
    </div>
  );
}

function PlainIcon({ name }: { name: KpziIconName }) {
  return (
    <svg className="kpzi-icon" viewBox={KPZI_ICON_VIEW_BOX} aria-hidden="true" focusable="false">
      <path d={KPZI_ICONS[name].path} />
    </svg>
  );
}

const meta: Meta = { title: 'Components/Search', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

/** Type to get suggestions; they arrive after a simulated 150ms fetch. */
export const Playground: Story = {
  render: () => <Search label="Search components" placeholder="Button, card…" />,
};

/** The list open on a query, with a disabled suggestion. */
export const WithSuggestions: Story = {
  render: () => <Search label="Search components" value="b" open />,
};

export const Empty: Story = {
  render: () => <Search label="Search the documentation" placeholder="Search the documentation" />,
};

export const LongQuery: Story = {
  render: () => (
    <Search
      label="Search the documentation"
      value="How do I build an accessible component with suggestions?"
    />
  ),
};

export const Disabled: Story = {
  render: () => (
    <kpzi-search label="Search components" placeholder="Search components" value="card" disabled />
  ),
};

/** A form-associated search: the query submits as `q`. */
export const InAForm: Story = {
  render: () => (
    <form action="/search" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <Search label="Search components" placeholder="Button, card…" />
      <kpzi-button type="submit">Search</kpzi-button>
    </form>
  ),
};

/** The plain layer: a search form that submits normally, with no clear button or suggestions. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <form role="search" action="/search" aria-label="Components" style={{ inlineSize: '360px' }}>
      <label className="kpzi-search">
        <span className="kpzi-search__icon" aria-hidden="true">
          <PlainIcon name="search" />
        </span>
        <input
          className="kpzi-search__input"
          type="search"
          name="q"
          aria-label="Search components"
          placeholder="Button, card…"
        />
      </label>
    </form>
  ),
};

export const Themes: Story = {
  render: () => (
    <div className="sb-row">
      {(['light', 'dark'] as const).map((theme) => (
        <section key={theme} data-kpzi-theme={theme} className="sb-column">
          <Search label="Search components" placeholder="Button, card…" />
          <Search label="Search the documentation" value="tooltip" />
          <kpzi-search label="Search components" value="card" disabled />
        </section>
      ))}
    </div>
  ),
};

/** Arabic, right-to-left, with localised clear label and announcements. */
export const RightToLeft: Story = {
  globals: { kpziDirection: 'rtl' },
  render: () => (
    <div lang="ar" dir="rtl">
      <Search
        label="بحث المكونات"
        placeholder="ابحث عن مكوّن"
        value="ب"
        source={ARABIC}
        open
        clearLabel="مسح البحث"
        countText="{count} اقتراحات"
        noResultsText="لا توجد اقتراحات"
      />
    </div>
  ),
};

/** The compact-window modal view with app-owned results below the suggestions. */
export const FullScreen: Story = {
  render: () => (
    <div style={{ minBlockSize: '300px' }}>
      <Search label="Search components" placeholder="Button, card…" view="full-screen" />
    </div>
  ),
};

/** The open modal state for visual review in both themes. */
export const FullScreenOpen: Story = {
  render: () => (
    <div style={{ minBlockSize: '300px' }}>
      <kpzi-search label="Search components" placeholder="Button, card…" view="full-screen" open />
    </div>
  ),
};
