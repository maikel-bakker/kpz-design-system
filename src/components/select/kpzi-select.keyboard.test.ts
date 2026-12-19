import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import './index';
import type { KpziSelect } from './kpzi-select';
import { KpziSelectObject } from './kpzi-select.object';

/**
 * Keyboard selection in `<kpzi-select>`.
 *
 * This is component behaviour, which KPZI tests in interaction stories. It lives here because a
 * native select only reacts to trusted key events: user-event's synthetic keys (the play
 * function's `userEvent`) do not change a select, and user-event has no select keyboard support.
 * Vitest's browser `userEvent` sends real key presses through Playwright, which only exists in
 * the Vitest runner, not in the Storybook UI. Queries still go through the component object.
 *
 * Type-ahead is tested because it behaves the same on every desktop platform; arrow keys open the
 * picker on macOS and change the selection elsewhere, so they stay a manual check.
 */
describe('<kpzi-select> keyboard', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  const render = (): { country: KpziSelectObject; changes: string[]; inputs: string[] } => {
    document.body.innerHTML = `
      <kpzi-select label="Country" name="country">
        <option value="">Choose a country</option>
        <option value="be">Belgium</option>
        <option value="gr">Greece</option>
        <option value="nl">Netherlands</option>
        <option value="no">Norway</option>
      </kpzi-select>`;
    const host = document.querySelector<KpziSelect>('kpzi-select')!;
    const changes: string[] = [];
    const inputs: string[] = [];
    host.addEventListener('change', () => changes.push(host.value));
    host.addEventListener('input', () => inputs.push(host.value));
    return { country: KpziSelectObject.of(host), changes, inputs };
  };

  it('selects by typing the start of an option, firing input and change once', async () => {
    const { country, changes, inputs } = render();
    await country.focus();
    await userEvent.keyboard('g');
    expect(country.value).toBe('gr');
    expect(country.host.value).toBe('gr');
    expect(changes).toEqual(['gr']);
    expect(inputs).toEqual(['gr']);
  });

  it('matches several typed characters', async () => {
    const { country } = render();
    await country.focus();
    await userEvent.keyboard('no');
    expect(country.selectedText).toBe('Norway');
  });

  it('does not react while disabled', async () => {
    const { country, changes } = render();
    country.host.disabled = true;
    await country.focus();
    await userEvent.keyboard('g');
    expect(country.value).toBe('');
    expect(changes).toEqual([]);
  });
});
