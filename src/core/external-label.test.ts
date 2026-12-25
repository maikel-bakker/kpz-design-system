import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '../styles/tokens.css';
import '../components/checkbox';
import '../components/autocomplete';
import '../components/checkbox-group';
import '../components/date-picker';
import '../components/date-range-picker';
import '../components/search';
import '../components/segmented-button';
import '../components/select';
import '../components/slider';
import '../components/switch';
import '../components/textarea';
import '../components/time-picker';
import '../components/radio';
import '../components/text-field';
import type { KpziCheckbox } from '../components/checkbox';
import type { KpziTextField } from '../components/text-field';

/** Renders `html` in the page, wide enough that a host has empty space beside its control. */
function render(html: string): HTMLElement {
  const root = document.createElement('div');
  root.style.cssText = 'inline-size: 400px; margin: 40px';
  root.innerHTML = html;
  document.body.append(root);
  return root;
}

const box = () => document.querySelector<KpziCheckbox>('kpzi-checkbox')!;

afterEach(() => document.body.replaceChildren());

describe('ExternalLabel: the name', () => {
  // `getByRole` reads the name as the browser computes it, through the shadow root.
  const named = (role: 'checkbox' | 'textbox', name: string) =>
    expect.element(page.getByRole(role, { name, exact: true })).toBeInTheDocument();

  it('names the control by a label for its id, and follows its text', async () => {
    const root = render('<label for="a">Terms</label><kpzi-checkbox id="a"></kpzi-checkbox>');
    await named('checkbox', 'Terms');
    root.querySelector('label')!.firstChild!.nodeValue = 'New terms';
    await named('checkbox', 'New terms');
  });

  it('adds it to the own label, in slotted text and in an attribute', async () => {
    render(`<label for="a">Billing</label><kpzi-checkbox id="a">Same address</kpzi-checkbox>
      <label for="b">Billing</label><kpzi-text-field id="b" label="Street"></kpzi-text-field>`);
    await named('checkbox', 'Billing Same address');
    await named('textbox', 'Billing Street');
  });

  it('leaves the control out of the text of a label that wraps it', async () => {
    render('<label>Agree <kpzi-checkbox label=""></kpzi-checkbox> <b hidden>no</b></label>');
    await named('checkbox', 'Agree');
  });

  it('lets an explicit `label` on a checkbox win, as aria-label does natively', async () => {
    render('<label for="a">Page</label><kpzi-checkbox id="a" label="Own"></kpzi-checkbox>');
    await named('checkbox', 'Own');
  });

  it('follows an own label that is slotted later', async () => {
    render('<label for="a">Billing</label><kpzi-checkbox id="a"></kpzi-checkbox>');
    await named('checkbox', 'Billing');
    box().append('Same address');
    await named('checkbox', 'Billing Same address');
    box().textContent = '';
    await named('checkbox', 'Billing');
  });

  it('follows labels that are added, retargeted and removed', async () => {
    const root = render('<kpzi-text-field id="a" label="Name"></kpzi-text-field>');
    await named('textbox', 'Name');
    const label = document.createElement('label');
    label.htmlFor = 'a';
    label.textContent = 'Full';
    root.prepend(label);
    await named('textbox', 'Full Name');
    label.htmlFor = 'other';
    await named('textbox', 'Name');
    label.htmlFor = 'a';
    await named('textbox', 'Full Name');
    label.remove();
    await named('textbox', 'Name');
  });

  it('keeps following after the control moves to another root', async () => {
    const root = render('<kpzi-checkbox id="a"></kpzi-checkbox>');
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<label for="a">Inside</label>';
    root.append(host);
    shadow.append(box());
    await named('checkbox', 'Inside');
    shadow.querySelector('label')!.textContent = 'Changed';
    await named('checkbox', 'Changed');
  });
});

describe('ExternalLabel: the click', () => {
  it('toggles a checkbox once, with one click, input and change on the host', async () => {
    render('<label for="a">Terms</label><kpzi-checkbox id="a"></kpzi-checkbox>');
    const events: string[] = [];
    for (const type of ['click', 'input', 'change'])
      box().addEventListener(type, () => events.push(type));
    await userEvent.click(page.getByText('Terms'));
    expect(box().checked).toBe(true);
    expect(events).toEqual(['click', 'input', 'change']);
  });

  it('toggles once when the label wraps the checkbox, on its text and on the box', async () => {
    render('<label><i>Agree</i> <kpzi-checkbox>Yes</kpzi-checkbox></label>');
    await userEvent.click(page.getByText('Agree'));
    expect(box().checked).toBe(true);
    await userEvent.click(page.getByRole('checkbox'));
    expect(box().checked).toBe(false);
    // The slotted text: the host is wider than its row, so aim at the text itself.
    const text = box().shadowRoot!.querySelector('[part="label"]')!.getBoundingClientRect();
    const host = box().getBoundingClientRect();
    await userEvent.click(box(), {
      position: { x: text.left - host.left + 4, y: text.top - host.top + text.height / 2 },
    });
    expect(box().checked).toBe(true);
  });

  it('does nothing on the empty space beside the checkbox', async () => {
    render('<kpzi-checkbox>Yes</kpzi-checkbox>');
    const { width, height } = box().getBoundingClientRect();
    await userEvent.click(box(), { position: { x: width - 5, y: height / 2 } });
    expect(box().checked).toBe(false);
  });

  it('does nothing on a disabled checkbox', async () => {
    render('<label for="a">Terms</label><kpzi-checkbox id="a" disabled></kpzi-checkbox>');
    await userEvent.click(page.getByText('Terms'));
    expect(box().checked).toBe(false);
  });

  it('selects one radio of a group', async () => {
    render(`<kpzi-radio-group label="Size"><label for="m">Medium</label>
      <kpzi-radio id="s" value="s">S</kpzi-radio><kpzi-radio id="m" value="m">M</kpzi-radio>
      </kpzi-radio-group>`);
    await userEvent.click(page.getByText('Medium'));
    expect(document.querySelector('kpzi-radio-group')).toHaveProperty('value', 'm');
  });

  it('focuses a text field, and the host still gets the click', async () => {
    render('<label for="a">Name</label><kpzi-text-field id="a"></kpzi-text-field>');
    const field = document.querySelector<KpziTextField>('kpzi-text-field')!;
    const onClick = vi.fn();
    field.addEventListener('click', onClick);
    await userEvent.click(page.getByText('Name'));
    expect(document.activeElement).toBe(field);
    expect(field.shadowRoot!.activeElement?.localName).toBe('input');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('toggles a switch, on and off', async () => {
    render('<label for="a">Wi-Fi</label><kpzi-switch id="a"></kpzi-switch>');
    const toggle = document.querySelector('kpzi-switch');
    await userEvent.click(page.getByText('Wi-Fi'));
    expect(toggle).toHaveProperty('checked', true);
    await userEvent.click(page.getByText('Wi-Fi'));
    expect(toggle).toHaveProperty('checked', false);
  });

  it.each([
    ['kpzi-textarea', ''],
    ['kpzi-select', '<option value="nl">Netherlands</option>'],
    ['kpzi-slider', ''],
    ['kpzi-search', ''],
    ['kpzi-autocomplete', '<option value="ams">Amsterdam</option>'],
    ['kpzi-date-picker', ''],
    ['kpzi-date-range-picker', ''],
    ['kpzi-time-picker', ''],
    ['kpzi-checkbox-group', '<kpzi-checkbox>Events</kpzi-checkbox>'],
    ['kpzi-radio-group', '<kpzi-radio value="s">Small</kpzi-radio>'],
    ['kpzi-segmented-button', '<kpzi-segment value="day">Day</kpzi-segment>'],
  ])('moves focus into <%s>', async (tag, content) => {
    render(`<label for="a">Outside</label><${tag} id="a">${content}</${tag}>`);
    await userEvent.click(page.getByText('Outside', { exact: true }));
    const host = document.querySelector(tag)!;
    expect(host.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.shadowRoot?.activeElement).toBeTruthy();
  });
});
