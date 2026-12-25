import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import './index';
import type {} from './jsx';
import type { KpziAutocomplete, KpziAutocompleteOption } from './kpzi-autocomplete';

const COUNTRY_NAMES = [
  'Afghanistan',
  'Albania',
  'Algeria',
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'China',
  'Colombia',
  'Côte d’Ivoire',
  'Croatia',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'India',
  'Indonesia',
  'Ireland',
  'Israel',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Norway',
  'Pakistan',
  'Peru',
  'Philippines',
  'Poland',
  'Portugal',
  'Qatar',
  'Romania',
  'Saudi Arabia',
  'Singapore',
  'South Africa',
  'South Korea',
  'Spain',
  'Sweden',
  'Switzerland',
  'Thailand',
  'Türkiye',
  'Ukraine',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'Vietnam',
];

const COUNTRIES: KpziAutocompleteOption[] = Array.from({ length: 250 }, (_, index) => {
  const label = COUNTRY_NAMES[index] ?? `Country ${String(index + 1).padStart(3, '0')}`;
  return { value: label.toLowerCase().replaceAll(' ', '-'), label };
});

const TAGS: KpziAutocompleteOption[] = [
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'design-systems', label: 'Design systems' },
  { value: 'forms', label: 'Forms' },
  { value: 'frontend', label: 'Frontend' },
];

const ASYNC_OPTIONS: KpziAutocompleteOption[] = [
  { value: 'card', label: 'Card' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'chip', label: 'Chip' },
  { value: 'dialog', label: 'Dialog' },
  { value: 'disabled', label: 'Disabled result', disabled: true },
  { value: 'slider', label: 'Slider' },
];

function AsyncOptions() {
  const ref = useRef<KpziAutocomplete>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      clearTimeout(timer);
      host.loading = true;
      const query = host.shadowRoot?.querySelector('input')?.value.trim().toLowerCase() ?? '';
      timer = setTimeout(() => {
        host.options = query
          ? ASYNC_OPTIONS.filter((option) => option.label.toLowerCase().includes(query))
          : ASYNC_OPTIONS;
        host.loading = false;
      }, 250);
    };
    host.addEventListener('input', update);
    return () => {
      clearTimeout(timer);
      host.removeEventListener('input', update);
    };
  }, []);
  return (
    <div style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: '220px' }}>
      <kpzi-autocomplete
        ref={ref}
        label="Search components"
        placeholder="Card, chip…"
        count-text="{count} results"
        no-results-text="No matching components"
        loading-text="Searching"
        show-options-label="Show all components"
      />
    </div>
  );
}

const meta: Meta = {
  title: 'Components/Autocomplete',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A single-value combobox for finding one item in a long list or accepting free text. Strict option selection is the default.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** A strict country choice from 250 options, filtered by KPZI from static option children. */
export const Countries: Story = {
  render: () => (
    <div style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: '240px' }}>
      <kpzi-autocomplete label="Country" placeholder="Type a country" name="country" required>
        {COUNTRIES.map((country) => (
          <option key={country.value} value={country.value}>
            {country.label}
          </option>
        ))}
      </kpzi-autocomplete>
    </div>
  ),
};

/** Free-text mode accepts values that are not among the suggestions. */
export const FreeText: Story = {
  render: () => (
    <div style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: '240px' }}>
      <kpzi-autocomplete
        label="Tags"
        placeholder="Add a tag"
        free-text
        options={TAGS}
        suggestions-label="Suggested tags"
        show-options-label="Show suggested tags"
      />
    </div>
  ),
};

/** App-filtered async suggestions. The listbox announces a settled result count or loading. */
export const Async: Story = { render: () => <AsyncOptions /> };

/** The options toggle opens the full list without changing the query. */
export const Toggle: Story = {
  render: () => (
    <div style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: '240px' }}>
      <kpzi-autocomplete
        label="Country"
        value="netherlands"
        options={COUNTRIES}
        show-options-label="Show all countries"
      />
    </div>
  ),
};

/** Helper and error states, including long content. */
export const HelperAndError: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--kpzi-space-6)',
        inlineSize: '360px',
        maxInlineSize: '100%',
      }}
    >
      <kpzi-autocomplete
        label="Country"
        helper="Choose the country where the account holder is resident."
        options={COUNTRIES}
      />
      <kpzi-autocomplete
        label="Country"
        error="This account is not available in the selected country. Contact support if you think this is a mistake."
        options={COUNTRIES}
      />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <kpzi-autocomplete
      label="Country"
      value="canada"
      options={COUNTRIES}
      disabled
      helper="Country is managed by your organisation."
    />
  ),
};

/** Form-associated required field. Uncommitted strict text is never submitted. */
export const RequiredForm: Story = {
  render: () => (
    <form
      style={{
        display: 'grid',
        gap: 'var(--kpzi-space-4)',
        inlineSize: '360px',
        maxInlineSize: '100%',
      }}
      onSubmit={(event) => event.preventDefault()}
    >
      <kpzi-autocomplete label="Country" name="country" required>
        {COUNTRIES.slice(0, 8).map((country) => (
          <option key={country.value} value={country.value}>
            {country.label}
          </option>
        ))}
      </kpzi-autocomplete>
      <button type="submit" className="kpzi-button kpzi-button--primary">
        Continue
      </button>
    </form>
  ),
};

export const LongLabels: Story = {
  render: () => (
    <div style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: '260px' }}>
      <kpzi-autocomplete
        label="Programme"
        options={[
          {
            value: 'long',
            label: 'A very long programme name that wraps rather than being clipped in the list.',
          },
          {
            value: 'second',
            label: 'A second option with long descriptive text to demonstrate flexible rows.',
          },
        ]}
      />
    </div>
  ),
};

/** RTL Arabic content and an accent-insensitive Latin match for Côte d’Ivoire. */
export const RightToLeft: Story = {
  globals: { kpziDirection: 'rtl' },
  render: () => (
    <div
      lang="ar"
      dir="rtl"
      style={{ inlineSize: '360px', maxInlineSize: '100%', minBlockSize: '240px' }}
    >
      <kpzi-autocomplete
        label="البلد"
        placeholder="ابحث عن بلد"
        options={[
          { value: 'cote-divoire', label: 'كوت ديفوار — Côte d’Ivoire' },
          { value: 'egypt', label: 'مصر — Egypt' },
          { value: 'tunisia', label: 'تونس — Tunisia' },
        ]}
        count-text="{count} اقتراحات"
        no-results-text="لا توجد نتائج"
        loading-text="جارٍ التحميل"
        show-options-label="عرض جميع الخيارات"
      />
    </div>
  ),
};

/** Plain HTML fallback: native input and datalist keep basic completion without JavaScript. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <div className="kpzi-autocomplete" style={{ inlineSize: '360px', maxInlineSize: '100%' }}>
      <label className="kpzi-autocomplete__label" htmlFor="plain-country">
        Country
      </label>
      <div className="kpzi-autocomplete__control">
        <input
          className="kpzi-autocomplete__input"
          id="plain-country"
          name="country"
          list="plain-country-options"
          placeholder="Type a country"
          autoComplete="country-name"
        />
      </div>
      <datalist id="plain-country-options">
        {COUNTRY_NAMES.slice(0, 12).map((country) => (
          <option key={country} value={country} />
        ))}
      </datalist>
      <div className="kpzi-autocomplete__helper">
        Native datalist fallback; interactive filtering requires the Web Component.
      </div>
    </div>
  ),
};

/** Light and dark themes side by side. */
export const Themes: Story = {
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            boxSizing: 'border-box',
            inlineSize: '360px',
            maxInlineSize: '100%',
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <kpzi-autocomplete label="Country" placeholder="Type a country">
            {COUNTRY_NAMES.slice(0, 8).map((country) => (
              <option key={country} value={country.toLowerCase().replaceAll(' ', '-')}>
                {country}
              </option>
            ))}
          </kpzi-autocomplete>
        </section>
      ))}
    </div>
  ),
};
