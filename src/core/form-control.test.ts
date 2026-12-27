import { afterEach, describe, expect, it, vi } from 'vitest';
import '../components/button/index';
import {
  FormControlController,
  setFormAttribute,
  submitForm,
  submitImplicitly,
  warnHostAriaLabel,
} from './form-control';
import { KpziElement, defineElement } from './kpzi-element';
import { bool, str } from './props';

const props = {
  checked: bool(),
  disabled: bool(),
  required: bool(),
  name: str(),
  value: str('on'),
  helper: str(),
  error: str(),
};

let tagCounter = 0;
/** A fresh tag per test: custom element registrations cannot be undone. */
const nextTag = () => `kpzi-form-unit-${++tagCounter}`;

/**
 * A minimal checkbox built on the controller, the way a KPZI form control uses it: the host
 * owns the props and the default (reset) state, the controller the form plumbing.
 */
function defineTestCheckbox() {
  class TestCheckbox extends KpziElement({ props }) {
    static formAssociated = true;
    readonly form: FormControlController;
    readonly input: HTMLInputElement;
    readonly helperElement: HTMLDivElement;
    readonly errorElement: HTMLDivElement;
    #defaultChecked: boolean | undefined;

    constructor() {
      super();
      const input = document.createElement('input');
      input.type = 'checkbox';
      const helper = document.createElement('div');
      const error = document.createElement('div');
      this.renderRoot.append(input, helper, error);
      this.input = input;
      this.helperElement = helper;
      this.errorElement = error;
      this.form = new FormControlController(this, {
        internals: this.attachInternals(),
        control: input,
        helper,
        error,
        onControlEvent: () => {
          this.checked = input.checked;
        },
      });
      this.updateAll();
    }

    connectedCallback(): void {
      this.#defaultChecked ??= this.checked;
      this.form.connected();
    }

    formDisabledCallback(disabled: boolean): void {
      this.form.setFormDisabled(disabled);
      this.update();
    }

    formResetCallback(): void {
      this.checked = this.#defaultChecked ?? false;
    }

    protected override update(): void {
      this.input.checked = this.checked;
      this.input.required = this.required;
      this.input.disabled = this.form.isDisabled;
      this.form.setFormValue(this.checked ? this.value : null);
      this.form.sync({ helper: this.helper, error: this.error });
    }
  }
  const tag = nextTag();
  defineElement(tag, TestCheckbox);
  return { tag };
}

type TestCheckbox = HTMLElement & {
  checked: boolean;
  disabled: boolean;
  helper: string;
  error: string;
  form: FormControlController;
  input: HTMLInputElement;
  helperElement: HTMLDivElement;
  errorElement: HTMLDivElement;
};

let submitCount = 0;

/** Renders `html` into a form and returns the form and its first test checkbox. */
function render(html: string) {
  const { tag } = defineTestCheckbox();
  const form = document.createElement('form');
  form.innerHTML = html.replaceAll('test-checkbox', tag);
  document.body.append(form);
  const host = form.querySelector(tag) as TestCheckbox;
  return { form, host };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('submitForm', () => {
  /** A form with one field and a form-associated host that submits it. */
  function setup(name = 'intent') {
    const { form, host } = render('<input name="q" value="a"><test-checkbox></test-checkbox>');
    const tag = `test-submit-${++submitCount}`;
    let internals!: ElementInternals;
    customElements.define(
      tag,
      class extends HTMLElement {
        static formAssociated = true;
        constructor() {
          super();
          internals = this.attachInternals();
        }
      },
    );
    host.remove();
    const button = document.createElement(tag);
    button.setAttribute('name', name);
    form.append(button);
    return { form, submit: () => submitForm(form, internals, { name, value: 'save' }) };
  }

  it('submits with a native submitter that carries the name and value', () => {
    const { form, submit } = setup();
    const entries: [string, FormDataEntryValue][][] = [];
    const onSubmit = vi.fn((event: SubmitEvent) => {
      event.preventDefault();
      entries.push([...new FormData(form)], [...new FormData(form, event.submitter)]);
    });
    form.addEventListener('submit', onSubmit);
    submit();
    const submitter = onSubmit.mock.calls[0][0].submitter as HTMLButtonElement;
    expect(submitter).toBeInstanceOf(HTMLButtonElement);
    expect([submitter.name, submitter.value]).toEqual(['intent', 'save']);
    // Once in both: the host contributes it, the submitter does not add it again.
    const expected = [
      ['q', 'a'],
      ['intent', 'save'],
    ];
    expect(entries).toEqual([expected, expected]);
  });

  it('leaves nothing behind, also when the form is invalid', () => {
    const { form, submit } = setup();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    const before = form.innerHTML;
    submit();
    expect(form.innerHTML).toBe(before);
    expect([...new FormData(form).keys()]).toEqual(['q']);

    form.querySelector('input')!.required = true;
    form.querySelector('input')!.value = '';
    submit();
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(form.querySelector('button')).toBeNull();
    expect([...new FormData(form).keys()]).toEqual(['q']);
  });

  it('adds nothing to the form data without a name', () => {
    const { form, submit } = setup('');
    let keys: string[] = [];
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      keys = [...new FormData(form, event.submitter).keys()];
    });
    submit();
    expect(keys).toEqual(['q']);
  });
});

describe('FormControlController', () => {
  it('activates the default submit button even when it is outside the form', () => {
    const { form } = render('<test-checkbox></test-checkbox>');
    form.id = 'implicit-submit-form';
    const button = document.createElement('button');
    button.setAttribute('form', form.id);
    document.body.prepend(button);
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    form.addEventListener('submit', onSubmit);

    submitImplicitly(form);
    expect(onSubmit.mock.calls[0]?.[0].submitter).toBe(button);

    button.disabled = true;
    submitImplicitly(form);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('does not take a KPZI button that is a link for the submit button', () => {
    const form = document.createElement('form');
    form.innerHTML = `<input />
      <kpzi-button type="submit" href="#orders">Orders</kpzi-button>
      <button>Save</button>`;
    document.body.append(form);
    const link = vi.fn((event: Event) => event.preventDefault());
    const submit = vi.fn((event: SubmitEvent) => event.preventDefault());
    form.querySelector('kpzi-button')!.addEventListener('click', link);
    form.addEventListener('submit', submit);
    submitImplicitly(form);
    expect(link).not.toHaveBeenCalled();
    expect(submit.mock.lastCall?.[0].submitter).toBe(form.querySelector('button'));
    form.remove();
  });

  it('leaves a form with multiple text inputs alone when it has no submit button', () => {
    const { form } = render('<test-checkbox></test-checkbox><input><input>');
    const submit = vi.spyOn(form, 'requestSubmit');
    submitImplicitly(form);
    expect(submit).not.toHaveBeenCalled();
  });

  it('submits a form without a submit button when at most one field could', () => {
    const { form } = render('<test-checkbox></test-checkbox><input type="checkbox"><textarea>');
    const submit = vi.spyOn(form, 'requestSubmit').mockImplementation(() => {});
    submitImplicitly(form);
    expect(submit).toHaveBeenCalledOnce();
    form.append(document.createElement('kpzi-search'));
    form.append(Object.assign(document.createElement('input'), { type: 'date' }));
    submitImplicitly(form);
    // The unregistered <kpzi-search> is not in form.elements; one date field is.
    expect(submit).toHaveBeenCalledTimes(2);
    form.append(document.createElement('input'));
    submitImplicitly(form);
    expect(submit).toHaveBeenCalledTimes(2);
  });

  it('reflects form IDs and rejects non-string assignments without changing the attribute', () => {
    const host = document.createElement('div');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setFormAttribute(host, 'first');
    expect(host.getAttribute('form')).toBe('first');
    setFormAttribute(host, document.createElement('form'));
    expect(host.getAttribute('form')).toBe('first');
    expect(warn).toHaveBeenCalledOnce();
    setFormAttribute(host, '');
    expect(host.hasAttribute('form')).toBe(false);
    setFormAttribute(host, 'second');
    setFormAttribute(host, null);
    expect(host.hasAttribute('form')).toBe(false);
    setFormAttribute(host, 'third');
    setFormAttribute(host, undefined);
    expect(host.hasAttribute('form')).toBe(false);
  });

  it('submits the value only while the control has one', () => {
    const { form, host } = render('<test-checkbox name="terms" value="yes"></test-checkbox>');
    expect(new FormData(form).has('terms')).toBe(false);

    host.input.click();
    expect(host.checked).toBe(true);
    expect(new FormData(form).get('terms')).toBe('yes');

    host.input.click();
    expect(new FormData(form).has('terms')).toBe(false);
  });

  it('exposes the form owner, labels and validity passthroughs', () => {
    const { form, host } = render('<label>Terms <test-checkbox></test-checkbox></label>');
    expect(host.form.form).toBe(form);
    expect([...host.form.labels].map((l) => l.textContent?.trim())).toEqual(['Terms']);
    expect(host.form.willValidate).toBe(true);
    expect(host.form.validity.valid).toBe(true);
    expect(host.form.checkValidity()).toBe(true);
    expect(host.form.reportValidity()).toBe(true);
  });

  it('lets the host restore its default state on form reset', () => {
    const { form, host } = render('<test-checkbox name="news" checked></test-checkbox>');
    host.input.click();
    expect(new FormData(form).has('news')).toBe(false);

    form.reset();
    expect(host.checked).toBe(true);
    expect(host.input.checked).toBe(true);
    expect(new FormData(form).get('news')).toBe('on');
  });

  it('combines a disabled ancestor fieldset with the disabled attribute', () => {
    const { form, host } = render(
      '<fieldset><test-checkbox name="a" checked required></test-checkbox></fieldset>',
    );
    const fieldset = form.querySelector('fieldset')!;
    expect(host.form.isDisabled).toBe(false);

    fieldset.disabled = true;
    expect(host.form.formDisabled).toBe(true);
    expect(host.form.isDisabled).toBe(true);
    expect(host.input.disabled).toBe(true);
    expect(host.form.willValidate).toBe(false);
    // Disabled controls are not submitted.
    expect(new FormData(form).has('a')).toBe(false);

    fieldset.disabled = false;
    expect(host.form.isDisabled).toBe(false);
    expect(host.input.disabled).toBe(false);

    host.disabled = true;
    expect(host.form.isDisabled).toBe(true);
    expect(host.input.disabled).toBe(true);
  });

  it('mirrors required validity from the inner control, anchored on it', () => {
    const { form, host } = render('<test-checkbox name="terms" required></test-checkbox>');
    expect(host.form.validity.valueMissing).toBe(true);
    expect(host.form.validationMessage).toBe(host.input.validationMessage);
    expect(host.form.validationMessage).not.toBe('');
    expect(host.form.checkValidity()).toBe(false);
    expect(form.checkValidity()).toBe(false);
    // Native constraint errors are not shown or marked invalid by the controller (#80).
    expect(host.input.getAttribute('aria-invalid')).toBe('false');

    host.input.click();
    expect(host.form.validity.valid).toBe(true);
    expect(form.checkValidity()).toBe(true);
  });

  it('treats a disabled required control as valid', () => {
    const { host } = render('<test-checkbox required disabled></test-checkbox>');
    expect(host.form.willValidate).toBe(false);
    expect(host.form.validity.valueMissing).toBe(false);
  });

  it('turns an app-set error into customError, aria-invalid and the description', () => {
    const { host } = render('<test-checkbox helper="We send one email a month."></test-checkbox>');
    expect(host.helperElement.hidden).toBe(false);
    expect(host.helperElement.textContent).toBe('We send one email a month.');
    expect(host.errorElement.hidden).toBe(true);
    expect(host.input.getAttribute('aria-describedby')).toBe(host.helperElement.id);

    host.error = 'Accept the terms to continue.';
    expect(host.form.validity.customError).toBe(true);
    expect(host.form.validationMessage).toBe('Accept the terms to continue.');
    expect(host.input.getAttribute('aria-invalid')).toBe('true');
    expect(host.errorElement.hidden).toBe(false);
    expect(host.errorElement.textContent).toBe('Accept the terms to continue.');
    expect(host.helperElement.hidden).toBe(true);
    expect(host.input.getAttribute('aria-describedby')).toBe(host.errorElement.id);

    host.error = '';
    expect(host.form.validity.valid).toBe(true);
    expect(host.input.getAttribute('aria-invalid')).toBe('false');
    expect(host.input.getAttribute('aria-describedby')).toBe(host.helperElement.id);

    host.helper = '';
    expect(host.helperElement.hidden).toBe(true);
    expect(host.input.hasAttribute('aria-describedby')).toBe(false);
  });

  it('gives each instance its own description ids', () => {
    const { form } = render(
      '<test-checkbox helper="a"></test-checkbox><test-checkbox helper="b"></test-checkbox>',
    );
    const [a, b] = [...form.children] as TestCheckbox[];
    expect(a.helperElement.id).not.toBe(b.helperElement.id);
  });

  it('delivers input and change to host and document listeners exactly once', () => {
    const { host } = render('<test-checkbox></test-checkbox>');
    const seen: string[] = [];
    const onHost = (event: Event) => {
      // Host listeners already see the new state.
      seen.push(`host:${event.type}:${String(host.checked)}`);
      expect(event.target).toBe(host);
    };
    const onDocument = (event: Event) => seen.push(`document:${event.type}`);
    for (const type of ['input', 'change']) {
      host.addEventListener(type, onHost);
      document.addEventListener(type, onDocument);
    }
    try {
      host.input.click();
    } finally {
      for (const type of ['input', 'change']) document.removeEventListener(type, onDocument);
    }
    expect(seen).toEqual([
      'host:input:true',
      'document:input',
      'host:change:true',
      'document:change',
    ]);
  });

  it('warns once per tag about aria-label on the host', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      '<test-checkbox aria-label="Terms"></test-checkbox><test-checkbox aria-label="News"></test-checkbox>',
    );
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain('`label` attribute');

    const plain = document.createElement('div');
    warnHostAriaLabel(plain);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
