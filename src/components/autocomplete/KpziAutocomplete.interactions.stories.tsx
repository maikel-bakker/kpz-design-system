import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type { KpziAutocomplete } from './kpzi-autocomplete';
import type {} from './jsx';
import { KpziAutocompleteObject } from './kpzi-autocomplete.object';
import { KpziAutocomplete as ReactAutocomplete } from './react';

interface Args {
  onChange: (value: string) => void;
  onInput: (value: string) => void;
}

const OPTIONS = [
  { value: 'canada', label: 'Canada' },
  { value: 'cote-divoire', label: 'Côte d’Ivoire' },
  { value: 'france', label: 'France' },
  { value: 'disabled', label: 'Unavailable country', disabled: true },
];

const MANY_OPTIONS = Array.from({ length: 100 }, (_, index) => ({
  value: `option-${index + 1}`,
  label: `Country ${String(index + 1).padStart(3, '0')}`,
}));

const meta: Meta<Args> = {
  title: 'Components/Autocomplete/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onChange: fn(), onInput: fn() },
};

export default meta;
type Story = StoryObj<Args>;

const render: Story['render'] = ({ onChange, onInput }) => (
  <form onSubmit={(event) => event.preventDefault()}>
    <div style={{ inlineSize: '360px', minBlockSize: '300px' }}>
      <kpzi-autocomplete
        label="Country"
        name="country"
        required
        ref={(host: KpziAutocomplete | null) => {
          if (!host) return;
          const change = (event: Event) =>
            onChange((event as CustomEvent<{ value: string }>).detail.value);
          const input = () => onInput(host.shadowRoot?.querySelector('input')?.value ?? '');
          host.addEventListener('change', change);
          host.addEventListener('input', input);
          return () => {
            host.removeEventListener('change', change);
            host.removeEventListener('input', input);
          };
        }}
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </kpzi-autocomplete>
      <button type="button" className="kpzi-button kpzi-button--primary">
        Continue
      </button>
    </div>
  </form>
);

const renders: Story = {
  render,
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step('Exposes a named combobox and controlled listbox', async () => {
      await expect(autocomplete.input.getAttribute('role')).toBe('combobox');
      await expect(autocomplete.input.getAttribute('aria-autocomplete')).toBe('list');
      await expect(autocomplete.input.getAttribute('aria-controls')).toBe(autocomplete.listbox.id);
      await expect(autocomplete.input.getAttribute('aria-expanded')).toBe('false');
      await expect(autocomplete.toggle.tabIndex).toBe(-1);
      await expect(autocomplete.liveRegionCount).toBe(1);
    });
    await step('The outlined input uses its component token in this theme', async () => {
      await expect(autocomplete.outlineColor).toBe(
        tokenColor(autocomplete.host, '--kpzi-autocomplete-field-outline'),
      );
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const filteringAndSelection: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step('Static options are filtered accent- and case-insensitively', async () => {
      await autocomplete.type('cote');
      await expect(autocomplete.isExpanded).toBe(true);
      await expect(autocomplete.optionCount).toBe(1);
      await expect(autocomplete.listbox.textContent).toContain('Côte d’Ivoire');
      await expect(autocomplete.value).toBe('');
      await expect(autocomplete.displayedText).toBe('cote');
      await expect(autocomplete.isInvalid).toBe(true);
    });
    await step(
      'Arrow keys move the active descendant without moving focus or committing',
      async () => {
        await autocomplete.press('{ArrowDown}');
        await expect(autocomplete.isFocused).toBe(true);
        await expect(autocomplete.isFocusVisible).toBe(true);
        await expect(autocomplete.activeLabel).toBe('Côte d’Ivoire');
        await expect(autocomplete.activeIsHighlighted).toBe(true);
        await expect(autocomplete.value).toBe('');
        await expect(autocomplete.formValue).toBeNull();
      },
    );
    await step('Enter commits exactly one option and submits its value', async () => {
      await autocomplete.press('{Enter}');
      await expect(autocomplete.isFocused).toBe(true);
      await expect(autocomplete.value).toBe('cote-divoire');
      await expect(autocomplete.displayedText).toBe('Côte d’Ivoire');
      await expect(autocomplete.isExpanded).toBe(false);
      await expect(autocomplete.formValue).toBe('cote-divoire');
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenLastCalledWith('cote-divoire');
      await expect(args.onInput).toHaveBeenCalled();
    });
  },
};

export const FilteringAndSelectionLight = inTheme('light', filteringAndSelection);
export const FilteringAndSelectionDark = inTheme('dark', filteringAndSelection);
export const FilteringAndSelectionRtlLight = inTheme(
  'light',
  inDirection('rtl', filteringAndSelection),
);
export const FilteringAndSelectionRtlDark = inTheme(
  'dark',
  inDirection('rtl', filteringAndSelection),
);

const disabledAndToggle: Story = {
  render,
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step('The button opens all options without taking focus from the input', async () => {
      await autocomplete.openOptions();
      await expect(autocomplete.isExpanded).toBe(true);
      await expect(autocomplete.optionCount).toBe(4);
      await expect(autocomplete.isFocused).toBe(true);
    });
    await step('Arrow navigation skips disabled options and wraps', async () => {
      await autocomplete.press('{ArrowDown}');
      await expect(autocomplete.activeLabel).toBe('Canada');
      await expect(autocomplete.isFocused).toBe(true);
      await autocomplete.press('{ArrowDown}');
      await expect(autocomplete.activeLabel).toBe('Côte d’Ivoire');
      await expect(autocomplete.isFocused).toBe(true);
      await autocomplete.press('{ArrowDown}');
      await expect(autocomplete.activeLabel).toBe('France');
      await expect(autocomplete.isFocused).toBe(true);
      await autocomplete.press('{ArrowDown}');
      await expect(autocomplete.activeLabel).toBe('Canada');
      await expect(autocomplete.disabledLabels).toEqual(['Unavailable country']);
    });
  },
};

export const DisabledAndToggleLight = inTheme('light', disabledAndToggle);
export const DisabledAndToggleDark = inTheme('dark', disabledAndToggle);

const longListBounds: Story = {
  render: () => (
    <div style={{ inlineSize: '360px', minBlockSize: '300px' }}>
      <kpzi-autocomplete label="Country" options={MANY_OPTIONS} />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step(
      'A long list scrolls within half the viewport and stays below its field',
      async () => {
        await autocomplete.openOptions();
        const field = autocomplete.host.shadowRoot!.querySelector('.kpzi-autocomplete')!;
        const fieldRect = field.getBoundingClientRect();
        const listRect = autocomplete.listbox.getBoundingClientRect();
        const viewportHeight = canvasElement.ownerDocument.defaultView!.innerHeight;
        await expect(listRect.height).toBeLessThanOrEqual(viewportHeight / 2 + 1);
        await expect(listRect.bottom).toBeLessThanOrEqual(viewportHeight + 1);
        await expect(listRect.top).toBeGreaterThanOrEqual(fieldRect.bottom - 1);
      },
    );
  },
};

export const LongListBoundsLight = inTheme('light', longListBounds);
export const LongListBoundsDark = inTheme('dark', longListBounds);

const pointerSelection: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step(
      'A pointer choice commits one enabled option and keeps focus in the input',
      async () => {
        await autocomplete.type('fr');
        await autocomplete.choose(0);
        await expect(autocomplete.value).toBe('france');
        await expect(autocomplete.displayedText).toBe('France');
        await expect(autocomplete.isFocused).toBe(true);
        await expect(autocomplete.isExpanded).toBe(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect(args.onChange).toHaveBeenCalledWith('france');
      },
    );
  },
};

export const PointerSelectionLight = inTheme('light', pointerSelection);
export const PointerSelectionDark = inTheme('dark', pointerSelection);

const strictFormRender: Story['render'] = ({ onChange, onInput }) => (
  <form>
    <div style={{ inlineSize: '360px' }}>
      <kpzi-autocomplete
        label="Country"
        name="country"
        value="canada"
        ref={(host: KpziAutocomplete | null) => {
          if (!host) return;
          host.options = OPTIONS;
          const change = (event: Event) =>
            onChange((event as CustomEvent<{ value: string }>).detail.value);
          const input = () => onInput(host.shadowRoot?.querySelector('input')?.value ?? '');
          host.addEventListener('change', change);
          host.addEventListener('input', input);
          return () => {
            host.removeEventListener('change', change);
            host.removeEventListener('input', input);
          };
        }}
      />
      <button type="button" className="kpzi-button kpzi-button--primary">
        Next
      </button>
      <button type="reset" className="kpzi-button kpzi-button--secondary">
        Reset
      </button>
    </div>
  </form>
);

const strictPendingText: Story = {
  render: strictFormRender,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step(
      'Blur keeps uncommitted text visible and invalid without submitting a value',
      async () => {
        autocomplete.input.value = '';
        await autocomplete.type('missing');
        await userEvent.click(canvasElement.querySelector('button')!);
        await expect(autocomplete.isFocused).toBe(false);
        await expect(autocomplete.value).toBe('canada');
        await expect(autocomplete.displayedText).toBe('missing');
        await expect(autocomplete.isInvalid).toBe(true);
        await expect(autocomplete.host.checkValidity()).toBe(false);
        await expect(autocomplete.host.validationMessage).toBe('Choose an option from the list.');
        await expect(autocomplete.formValue).toBeNull();
        await expect(args.onChange).not.toHaveBeenCalled();
      },
    );
    await step(
      'Form reset clears pending text and restores the default committed value',
      async () => {
        await userEvent.click(canvasElement.querySelector('button[type="reset"]')!);
        await expect(autocomplete.value).toBe('canada');
        await expect(autocomplete.displayedText).toBe('Canada');
        await expect(autocomplete.isInvalid).toBe(false);
        await expect(autocomplete.host.checkValidity()).toBe(true);
        await expect(autocomplete.formValue).toBe('canada');
      },
    );
  },
};

export const StrictPendingTextLight = inTheme('light', strictPendingText);
export const StrictPendingTextDark = inTheme('dark', strictPendingText);

const escapeRestores: Story = {
  render: strictFormRender,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step(
      'Escape explicitly restores the committed option without emitting change',
      async () => {
        autocomplete.input.value = '';
        await autocomplete.type('unknown');
        await expect(autocomplete.isInvalid).toBe(true);
        await autocomplete.press('{Escape}');
        await expect(autocomplete.isFocused).toBe(true);
        await expect(autocomplete.value).toBe('canada');
        await expect(autocomplete.displayedText).toBe('Canada');
        await expect(autocomplete.isExpanded).toBe(false);
        await expect(args.onChange).not.toHaveBeenCalled();
      },
    );
  },
};

export const EscapeRestoresLight = inTheme('light', escapeRestores);
export const EscapeRestoresDark = inTheme('dark', escapeRestores);

function ReactStrictForm() {
  const [revision, setRevision] = useState(0);
  return (
    <form data-revision={revision}>
      <div style={{ inlineSize: '360px' }}>
        <ReactAutocomplete
          label="Country"
          name="country"
          value="canada"
          required
          options={OPTIONS}
        />
        <button
          type="button"
          className="kpzi-button kpzi-button--primary"
          onClick={() => setRevision((value) => value + 1)}
        >
          Re-render
        </button>
        <button type="reset" className="kpzi-button kpzi-button--secondary">
          Reset
        </button>
      </div>
    </form>
  );
}

const reactPendingText: Story = {
  render: () => <ReactStrictForm />,
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step(
      'React retains the pending query across blur and an unrelated re-render',
      async () => {
        autocomplete.input.value = '';
        await autocomplete.type('missing');
        await userEvent.click(canvasElement.querySelector('button[type="button"]')!);
        await expect(autocomplete.displayedText).toBe('missing');
        await expect(autocomplete.value).toBe('canada');
        await expect(autocomplete.isInvalid).toBe(true);
        await expect(autocomplete.host.checkValidity()).toBe(false);
        await expect(autocomplete.formValue).toBeNull();
      },
    );
    await step('React form reset restores its initial committed value', async () => {
      await userEvent.click(canvasElement.querySelector('button[type="reset"]')!);
      await expect(autocomplete.displayedText).toBe('Canada');
      await expect(autocomplete.value).toBe('canada');
      await expect(autocomplete.isInvalid).toBe(false);
      await expect(autocomplete.formValue).toBe('canada');
    });
  },
};

export const ReactPendingTextLight = inTheme('light', reactPendingText);
export const ReactPendingTextDark = inTheme('dark', reactPendingText);

const freeText: Story = {
  render: ({ onChange, onInput }) => (
    <form>
      <div style={{ inlineSize: '360px' }}>
        <kpzi-autocomplete
          label="Tag"
          name="tag"
          free-text
          options={[{ value: 'design', label: 'Design' }]}
          ref={(host: KpziAutocomplete | null) => {
            if (!host) return;
            const change = (event: Event) =>
              onChange((event as CustomEvent<{ value: string }>).detail.value);
            const input = () => onInput(host.shadowRoot?.querySelector('input')?.value ?? '');
            host.addEventListener('change', change);
            host.addEventListener('input', input);
            return () => {
              host.removeEventListener('change', change);
              host.removeEventListener('input', input);
            };
          }}
        />
        <button type="button" className="kpzi-button kpzi-button--primary">
          Next
        </button>
      </div>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Tag', {
      user: userEvent,
    });
    await step('Free text updates the value and form entry as the user types', async () => {
      await autocomplete.type('new-tag');
      await expect(autocomplete.value).toBe('new-tag');
      await expect(autocomplete.formValue).toBe('new-tag');
      await expect(autocomplete.isInvalid).toBe(false);
      await expect(autocomplete.isFocused).toBe(true);
    });
    await step('A free-text edit fires one change when committed on blur', async () => {
      await userEvent.click(canvasElement.querySelector('button')!);
      await expect(autocomplete.isFocused).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenCalledWith('new-tag');
      await expect(autocomplete.value).toBe('new-tag');
    });
  },
};

export const FreeTextLight = inTheme('light', freeText);
export const FreeTextDark = inTheme('dark', freeText);

const asyncResults: Story = {
  render,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step('Typing with pending results keeps focus and shows the loading state', async () => {
      await autocomplete.type('fra');
      autocomplete.host.loading = true;
      autocomplete.supply([]);
      await expect(autocomplete.isFocused).toBe(true);
      await expect(autocomplete.isExpanded).toBe(true);
      await expect(autocomplete.isBusy).toBe(true);
      await expect(autocomplete.listbox.textContent).toContain('Loading');
    });
    await step(
      'Asynchronously replaced options reset the active descendant and update count',
      async () => {
        autocomplete.supply([
          { value: 'france', label: 'France' },
          { value: 'fr', label: 'French Guiana' },
        ]);
        autocomplete.host.loading = false;
        await expect(autocomplete.isBusy).toBe(false);
        await expect(autocomplete.optionCount).toBe(2);
        await expect(autocomplete.activeDescendant).toBe('');
        await waitFor(() => expect(autocomplete.announcement).toBe('2 suggestions'), {
          timeout: 1000,
        });
        await expect(autocomplete.liveRegionCount).toBe(1);
        await expect(args.onInput).toHaveBeenCalled();
      },
    );
    await step('No results are presented in the listbox and announced once', async () => {
      await autocomplete.clear();
      await autocomplete.type('zz');
      autocomplete.supply([]);
      await waitFor(() => expect(autocomplete.announcement).toBe('No results'), {
        timeout: 1000,
      });
      await expect(autocomplete.noResultsVisible).toBe(true);
      await expect(autocomplete.isExpanded).toBe(true);
      await expect(autocomplete.liveRegionCount).toBe(1);
    });
  },
};

export const AsyncResultsLight = inTheme('light', asyncResults);
export const AsyncResultsDark = inTheme('dark', asyncResults);
export const AsyncResultsRtlLight = inTheme('light', inDirection('rtl', asyncResults));
export const AsyncResultsRtlDark = inTheme('dark', inDirection('rtl', asyncResults));

const forms: Story = {
  render: () => (
    <form>
      <kpzi-autocomplete label="Country" name="country" value="canada" options={OPTIONS} required />
      <button type="reset" className="kpzi-button kpzi-button--secondary">
        Reset
      </button>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step('The selected value is submitted as a form entry', async () => {
      await expect(autocomplete.formValue).toBe('canada');
      await expect(autocomplete.host.checkValidity()).toBe(true);
    });
    await step('Replacing app options refreshes the form entry and validity', async () => {
      autocomplete.supply([]);
      await expect(autocomplete.value).toBe('canada');
      await expect(autocomplete.formValue).toBeNull();
      await expect(autocomplete.host.checkValidity()).toBe(false);

      autocomplete.supply(OPTIONS);
      await expect(autocomplete.displayedText).toBe('Canada');
      await expect(autocomplete.formValue).toBe('canada');
      await expect(autocomplete.host.checkValidity()).toBe(true);
    });
    await step('Form reset restores the initial selected option', async () => {
      await userEvent.click(canvasElement.querySelector('button[type="reset"]')!);
      await expect(autocomplete.value).toBe('canada');
      await expect(autocomplete.displayedText).toBe('Canada');
      await expect(autocomplete.isFocused).toBe(false);
    });
  },
};

export const FormsLight = inTheme('light', forms);
export const FormsDark = inTheme('dark', forms);

const announcements: Story = {
  render,
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await autocomplete.type('c');
    autocomplete.supply(OPTIONS.slice(0, 3));
    await step('Only the settled count is announced from one polite region', async () => {
      await waitFor(() => expect(autocomplete.announcement).toBe('3 suggestions'), {
        timeout: 1000,
      });
      await expect(autocomplete.liveRegionCount).toBe(1);
    });
    await step('Closing clears the announcement without moving focus', async () => {
      await autocomplete.press('{Escape}');
      await expect(autocomplete.isFocused).toBe(true);
      await expect(autocomplete.announcement).toBe('');
      await expect(autocomplete.isExpanded).toBe(false);
    });
  },
};

export const AnnouncementsLight = inTheme('light', announcements);
export const AnnouncementsDark = inTheme('dark', announcements);

const rtlGeometry: Story = {
  render,
  play: async ({ canvasElement, userEvent, step }) => {
    const autocomplete = await KpziAutocompleteObject.find(canvasElement, 'Country', {
      user: userEvent,
    });
    await step(
      'The canvas and listbox follow RTL while vertical arrow keys stay vertical',
      async () => {
        await expect(getComputedStyle(canvasElement).direction).toBe('rtl');
        await autocomplete.openOptions();
        await expect(autocomplete.isFocused).toBe(true);
        await expect(Math.abs(autocomplete.listboxInlineStartOffset)).toBeLessThan(2);
        await autocomplete.press('{ArrowDown}');
        await expect(autocomplete.isFocused).toBe(true);
        await expect(autocomplete.activeLabel).toBe('Canada');
        await autocomplete.press('{ArrowUp}');
        await expect(autocomplete.isFocused).toBe(true);
        await expect(autocomplete.activeLabel).toBe('France');
      },
    );
  },
};

export const RtlGeometryLight = inTheme('light', inDirection('rtl', rtlGeometry));
export const RtlGeometryDark = inTheme('dark', inDirection('rtl', rtlGeometry));
