import { createRef } from 'react';
import { act } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KpziButton } from '../components/button/react';
import { bool, num, oneOf, str } from './props';
import { createReactAdapter } from './react';

// Lets React know this is a test environment, so act() works without warnings.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const props = {
  variant: oneOf(['primary', 'secondary'] as const, 'secondary'),
  fullWidth: bool(),
  loadingLabel: str('Loading'),
  duration: num(5000),
};

// An unregistered tag: the adapter only maps props to attributes, so no element class is needed.
const TAG = 'kpzi-unit-adapter';
const Adapter = createReactAdapter<HTMLElement, typeof props, 'aria-label'>(
  TAG,
  props,
  'KpziUnitAdapter',
);

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const host = () => container.querySelector(TAG) as HTMLElement;

describe('createReactAdapter()', () => {
  it('sets the display name', () => {
    expect(Adapter.displayName).toBe('KpziUnitAdapter');
  });

  it('maps camelCase schema props to kebab-case attributes', () => {
    act(() => root.render(<Adapter variant="primary" fullWidth loadingLabel="Saving" />));
    expect(host().getAttribute('variant')).toBe('primary');
    expect(host().hasAttribute('full-width')).toBe(true);
    expect(host().getAttribute('loading-label')).toBe('Saving');
    expect(host().hasAttribute('fullWidth')).toBe(false);
    expect(host().hasAttribute('loadingLabel')).toBe(false);
  });

  it('removes attributes for falsy values so the element falls back to its defaults', () => {
    act(() => root.render(<Adapter variant="primary" fullWidth loadingLabel="Saving" />));
    act(() => root.render(<Adapter fullWidth={false} loadingLabel="" />));
    expect(host().hasAttribute('variant')).toBe(false);
    expect(host().hasAttribute('full-width')).toBe(false);
    expect(host().hasAttribute('loading-label')).toBe(false);
  });

  it('keeps the number 0, which is a value of its own', () => {
    act(() => root.render(<Adapter duration={0} />));
    expect(host().getAttribute('duration')).toBe('0');
    act(() => root.render(<Adapter duration={undefined} />));
    expect(host().hasAttribute('duration')).toBe(false);
  });

  it('passes standard HTML attributes and children through', () => {
    act(() =>
      root.render(
        <Adapter id="save" className="x" data-testid="save" style={{ width: '10px' }}>
          Save
        </Adapter>,
      ),
    );
    expect(host().id).toBe('save');
    expect(host().getAttribute('class')).toBe('x');
    expect(host().dataset.testid).toBe('save');
    expect(host().style.width).toBe('10px');
    expect(host().textContent).toBe('Save');
  });

  it('forwards the ref to the host element', () => {
    const ref = createRef<HTMLElement>();
    act(() => root.render(<Adapter ref={ref} />));
    expect(ref.current).toBe(host());
  });

  it('hydrates a server-rendered button without replacing the host', () => {
    act(() => root.unmount());
    const onClick = vi.fn();
    const onRecoverableError = vi.fn();
    const element = (
      <>
        <form id="profile" onSubmit={(event) => event.preventDefault()} />
        <KpziButton variant="primary" fullWidth type="submit" form="profile" onClick={onClick}>
          Save changes
        </KpziButton>
      </>
    );
    container.innerHTML = renderToString(element);
    const originalHost = container.querySelector('kpzi-button');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      act(() => {
        root = hydrateRoot(container, element, { onRecoverableError });
      });
      expect(container.querySelector('kpzi-button')).toBe(originalHost);
      expect(originalHost?.form).toBe(container.querySelector('form'));
      const button = originalHost?.shadowRoot?.querySelector('button');
      expect(button?.classList.contains('kpzi-button--primary')).toBe(true);
      act(() => button?.click());
      expect(onClick).toHaveBeenCalledOnce();
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('attaches event handlers', () => {
    let clicks = 0;
    act(() => root.render(<Adapter onClick={() => clicks++} />));
    act(() => host().click());
    expect(clicks).toBe(1);
  });
});
