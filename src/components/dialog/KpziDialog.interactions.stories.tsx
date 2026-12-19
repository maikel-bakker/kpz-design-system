import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import type { Mock } from 'storybook/test';
import { inTheme } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import '../text-field/index';
import type {} from '../text-field/jsx';
import { KpziTextFieldObject } from '../text-field/kpzi-text-field.object';
import './index';
import type {} from './jsx';
import type { KpziDialog as KpziDialogElement } from './kpzi-dialog';
import { KpziDialogObject, deepActiveElement } from './kpzi-dialog.object';
import { KpziDialog as KpziDialogReact } from './react';

/**
 * Interaction tests for `<kpzi-dialog>`. Each behaviour is exported once per theme (`inTheme`). All
 * interaction with the dialog goes through `KpziDialogObject`; buttons through `KpziButtonObject`.
 * Run them with `npm run test-storybook`.
 *
 * Several stories end with the dialog open, so the accessibility checks that run after the play
 * function cover the open dialog in both themes.
 */

interface InteractionArgs {
  onOpen: Mock<() => void>;
  onCancel: Mock<() => void>;
  onClose: Mock<(returnValue: string) => void>;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Dialog/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onOpen: fn(),
    onCancel: fn(),
    onClose: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

/**
 * Sets the `form` attribute on a `<kpzi-button>`, so a button in the `actions` slot joins the form
 * in the content. React sets `form` as a property, which is read-only on form-associated elements
 * (as on a native button), so it cannot be passed as a prop.
 */
const joinForm = (id: string) => (element: HTMLElement | null) => {
  element?.setAttribute('form', id);
};

/** Attaches the spies to the host's own events (the Web Component, not the React adapter). */
const listen = (host: KpziDialogElement, args: InteractionArgs) => {
  host.addEventListener('open', () => args.onOpen());
  host.addEventListener('cancel', () => args.onCancel());
  host.addEventListener('close', () => args.onClose(host.returnValue));
};

function Demo({
  children,
  headline = 'Discard draft?',
  ...attributes
}: {
  children?: ReactNode;
  headline?: string;
  alert?: boolean;
  noLightDismiss?: boolean;
}) {
  const dialog = useRef<KpziDialogElement>(null);
  return (
    <>
      <kpzi-button onClick={() => dialog.current?.show()}>Open dialog</kpzi-button>
      <kpzi-dialog
        ref={dialog}
        headline={headline}
        alert={attributes.alert || undefined}
        no-light-dismiss={attributes.noLightDismiss || undefined}
      >
        {children ?? 'Your message has not been sent. If you discard it, the text is deleted.'}
        <kpzi-button
          slot="actions"
          variant="tertiary"
          onClick={() => dialog.current?.close('cancel')}
        >
          Keep editing
        </kpzi-button>
        <kpzi-button
          slot="actions"
          variant="tertiary"
          onClick={() => dialog.current?.close('discard')}
        >
          Discard
        </kpzi-button>
      </kpzi-dialog>
    </>
  );
}

// ---- Open with the property, name and focus ----

const openWithProperty: Story = {
  render: () => <Demo />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', { user: userEvent });
    listen(dialog.host, args);

    await step('Closed at first: nothing in the top layer', async () => {
      await expect(dialog.isOpen).toBe(false);
      await expect(dialog.hasOpenAttribute).toBe(false);
    });

    await step('open = true opens it as a modal and fires open', async () => {
      dialog.host.open = true;
      await expect(dialog.isOpen).toBe(true);
      await expect(dialog.isModal).toBe(true);
      await expect(args.onOpen).toHaveBeenCalledOnce();
    });

    await step('The headline names the dialog through aria-labelledby', async () => {
      await expect(dialog.role).toBe('dialog');
      await expect(dialog.dialog.getAttribute('aria-labelledby')).toBe(dialog.headlineElement.id);
      await expect(dialog.accessibleName).toBe('Discard draft?');
    });

    await step('Focus moves to the first action, across the shadow boundary', async () => {
      const keepEditing = KpziButtonObject.get(dialog.host, 'Keep editing', { user: userEvent });
      await expect(dialog.containsFocus).toBe(true);
      await expect(keepEditing.isFocused).toBe(true);
    });

    await step('open = false closes it and fires close, not cancel', async () => {
      dialog.host.open = false;
      await dialog.waitForClosed();
      await waitFor(() => expect(args.onClose).toHaveBeenCalledOnce());
      await expect(args.onCancel).not.toHaveBeenCalled();
    });

    await step('Opening again leaves it open for the accessibility checks', async () => {
      dialog.host.open = true;
      await expect(dialog.isOpen).toBe(true);
      await expect(args.onOpen).toHaveBeenCalledTimes(2);
    });
  },
};

export const OpenWithPropertyLight = inTheme('light', openWithProperty);
export const OpenWithPropertyDark = inTheme('dark', openWithProperty);

// ---- Open with the method, close with an action, focus returns ----

const openWithMethodAndReturnFocus: Story = {
  render: () => <Demo />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', options);
    const opener = KpziButtonObject.get(canvasElement, 'Open dialog', options);
    listen(dialog.host, args);

    await step('show() from the opener opens the dialog and reflects open', async () => {
      await opener.click();
      await expect(dialog.isModal).toBe(true);
      await expect(dialog.hasOpenAttribute).toBe(true);
      await expect(dialog.containsFocus).toBe(true);
    });

    await step('An action closes it with close(value): returnValue and close', async () => {
      await KpziButtonObject.get(dialog.host, 'Discard', options).click();
      await expect(dialog.isOpen).toBe(false);
      await expect(dialog.hasOpenAttribute).toBe(false);
      await expect(dialog.returnValue).toBe('discard');
      await waitFor(() => expect(args.onClose).toHaveBeenCalledExactlyOnceWith('discard'));
    });

    await step('Focus returns to the opener', async () => {
      await expect(opener.isFocused).toBe(true);
    });

    await step('showModal() opens it too, and returnValue starts empty again', async () => {
      dialog.host.showModal();
      await expect(dialog.isModal).toBe(true);
      await expect(dialog.returnValue).toBe('');
      dialog.host.close();
      await dialog.waitForClosed();
      await waitFor(() => expect(opener.isFocused).toBe(true));
    });

    await step('Reopened straight after close(), it stays open', async () => {
      dialog.host.show();
      dialog.host.close();
      dialog.host.show();
      // Long enough for the first close's native `close` event, which arrives in a task.
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect(dialog.isOpen).toBe(true);
      await expect(dialog.hasOpenAttribute).toBe(true);
      dialog.host.close();
    });
  },
};

export const OpenWithMethodAndReturnFocusLight = inTheme('light', openWithMethodAndReturnFocus);
export const OpenWithMethodAndReturnFocusDark = inTheme('dark', openWithMethodAndReturnFocus);

// ---- Removed while open ----

const removedWhileOpen: Story = {
  render: () => <Demo />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', { user: userEvent });
    listen(dialog.host, args);
    const parent = dialog.host.parentNode!;
    const next = dialog.host.nextSibling;

    await step('Removing an open dialog closes it without a close event', async () => {
      dialog.host.show();
      dialog.host.remove();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect(dialog.isOpen).toBe(false);
      await expect(args.onClose).not.toHaveBeenCalled();
      await expect(dialog.hasOpenAttribute).toBe(true);
    });

    await step('Putting it back opens it again', async () => {
      parent.insertBefore(dialog.host, next);
      await expect(dialog.isModal).toBe(true);
      await expect(args.onOpen).toHaveBeenCalledTimes(2);
    });
  },
};

export const RemovedWhileOpenLight = inTheme('light', removedWhileOpen);
export const RemovedWhileOpenDark = inTheme('dark', removedWhileOpen);

// ---- Escape ----

const escapeCloses: Story = {
  render: () => <Demo />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', options);
    const opener = KpziButtonObject.get(canvasElement, 'Open dialog', options);
    listen(dialog.host, args);

    await step('Escape fires cancel, then closes and fires close', async () => {
      await opener.click();
      await dialog.pressEscape();
      await expect(args.onCancel).toHaveBeenCalledOnce();
      await expect(dialog.isOpen).toBe(false);
      await expect(dialog.hasOpenAttribute).toBe(false);
      await waitFor(() => expect(args.onClose).toHaveBeenCalledExactlyOnceWith(''));
      await expect(args.onCancel).toHaveBeenCalledBefore(args.onClose);
    });

    await step('Focus returns to the opener', async () => {
      await expect(opener.isFocused).toBe(true);
    });
  },
};

export const EscapeClosesLight = inTheme('light', escapeCloses);
export const EscapeClosesDark = inTheme('dark', escapeCloses);

// ---- Escape that belongs to the content ----

const escapeLeftToContent: Story = {
  render: () => (
    <kpzi-dialog headline="Find a file">
      <input type="search" aria-label="File name" />
      <div popover="auto">Recent files</div>
      <kpzi-button slot="actions" variant="tertiary">
        Close
      </kpzi-button>
    </kpzi-dialog>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const dialog = KpziDialogObject.get(canvasElement, 'Find a file', { user: userEvent });
    listen(dialog.host, args);
    const search = within(dialog.host).getByRole('searchbox', { name: 'File name' });
    const popover = dialog.host.querySelector<HTMLElement>('[popover]');
    if (!popover) throw new Error('The story rendered no popover.');
    dialog.host.show();

    await step('Escape in a search field with text is the field’s (it clears)', async () => {
      await userEvent.type(search, 'report');
      await dialog.pressEscape();
      await expect(dialog.isOpen).toBe(true);
      await expect(args.onCancel).not.toHaveBeenCalled();
    });

    await step('Escape with a popover open is the popover’s (it closes first)', async () => {
      await userEvent.clear(search);
      popover.showPopover();
      await dialog.pressEscape();
      await expect(dialog.isOpen).toBe(true);
      await expect(args.onCancel).not.toHaveBeenCalled();
      popover.hidePopover();
    });

    await step('Otherwise Escape cancels the dialog', async () => {
      await dialog.pressEscape();
      await expect(args.onCancel).toHaveBeenCalledOnce();
      await expect(dialog.isOpen).toBe(false);
    });
  },
};

export const EscapeLeftToContentLight = inTheme('light', escapeLeftToContent);
export const EscapeLeftToContentDark = inTheme('dark', escapeLeftToContent);

// ---- cancel.preventDefault() ----

const cancelCanBePrevented: Story = {
  render: () => <Demo />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', options);
    listen(dialog.host, args);
    let keepOpen = true;
    dialog.host.addEventListener('cancel', (event) => {
      if (keepOpen) event.preventDefault();
    });

    await step('preventDefault() on cancel keeps it open after Escape, every time', async () => {
      await KpziButtonObject.get(canvasElement, 'Open dialog', options).click();
      await dialog.pressEscape();
      await dialog.pressEscape();
      await expect(args.onCancel).toHaveBeenCalledTimes(2);
      await expect(dialog.isOpen).toBe(true);
      await expect(dialog.containsFocus).toBe(true);
    });

    await step('and after a backdrop click', async () => {
      await dialog.clickBackdrop();
      await expect(args.onCancel).toHaveBeenCalledTimes(3);
      await expect(dialog.isOpen).toBe(true);
      await expect(args.onClose).not.toHaveBeenCalled();
    });

    await step('Without preventDefault(), Escape closes it', async () => {
      keepOpen = false;
      await dialog.pressEscape();
      await dialog.waitForClosed();
      await waitFor(() => expect(args.onClose).toHaveBeenCalledOnce());
    });
  },
};

export const CancelCanBePreventedLight = inTheme('light', cancelCanBePrevented);
export const CancelCanBePreventedDark = inTheme('dark', cancelCanBePrevented);

// ---- Light dismiss ----

const lightDismiss: Story = {
  render: () => <Demo />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Discard draft?', options);
    const opener = KpziButtonObject.get(canvasElement, 'Open dialog', options);
    listen(dialog.host, args);

    await step('A click inside the dialog does not close it', async () => {
      await opener.click();
      await dialog.clickInside();
      await expect(dialog.isOpen).toBe(true);
      await expect(args.onCancel).not.toHaveBeenCalled();
    });

    await step('A click on the backdrop fires cancel and closes it', async () => {
      await dialog.clickBackdrop();
      await expect(args.onCancel).toHaveBeenCalledOnce();
      await dialog.waitForClosed();
      await waitFor(() => expect(args.onClose).toHaveBeenCalledOnce());
      await expect(opener.isFocused).toBe(true);
    });

    await step(
      'With no-light-dismiss, a backdrop click does nothing; Escape still closes',
      async () => {
        dialog.host.noLightDismiss = true;
        await opener.click();
        await dialog.clickBackdrop();
        await expect(dialog.isOpen).toBe(true);
        await expect(args.onCancel).toHaveBeenCalledOnce();
        await dialog.pressEscape();
        await dialog.waitForClosed();
      },
    );
  },
};

export const LightDismissLight = inTheme('light', lightDismiss);
export const LightDismissDark = inTheme('dark', lightDismiss);

// ---- Alert dialog ----

const alertDialog: Story = {
  render: () => (
    <Demo headline="Delete 3 files permanently?" alert>
      The files are removed for everyone in the workspace. You cannot undo this.
    </Demo>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Delete 3 files permanently?', options);
    listen(dialog.host, args);

    await step('alert: role alertdialog, described by its content', async () => {
      await expect(dialog.role).toBe('alertdialog');
      await expect(dialog.description).toBe(
        'The files are removed for everyone in the workspace. You cannot undo this.',
      );
    });

    await step('No light dismiss: a backdrop click keeps it open, without cancel', async () => {
      await KpziButtonObject.get(canvasElement, 'Open dialog', options).click();
      await dialog.clickBackdrop();
      await expect(dialog.isOpen).toBe(true);
      await expect(args.onCancel).not.toHaveBeenCalled();
    });

    await step('Escape still cancels', async () => {
      await dialog.pressEscape();
      await expect(args.onCancel).toHaveBeenCalledOnce();
      await dialog.waitForClosed();
    });

    await step('Left open for the accessibility checks', async () => {
      dialog.host.show();
      await expect(dialog.isModal).toBe(true);
    });
  },
};

export const AlertDialogLight = inTheme('light', alertDialog);
export const AlertDialogDark = inTheme('dark', alertDialog);

// ---- Initial focus: autofocus ----

const autofocusWins: Story = {
  render: () => (
    <kpzi-dialog headline="Rename file">
      <kpzi-text-field label="File name" value="Quarterly report" autoFocus />
      <kpzi-button slot="actions" variant="tertiary">
        Cancel
      </kpzi-button>
      <kpzi-button slot="actions" variant="tertiary">
        Rename
      </kpzi-button>
    </kpzi-dialog>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Rename file', options);

    await step('The element with autofocus gets focus when the dialog opens', async () => {
      dialog.host.show();
      const field = KpziTextFieldObject.get(dialog.host, 'File name', options);
      await expect(field.isInputFocused).toBe(true);
      await expect(deepActiveElement()).toBe(field.input);
    });
  },
};

export const AutofocusWinsLight = inTheme('light', autofocusWins);
export const AutofocusWinsDark = inTheme('dark', autofocusWins);

// ---- Form with method="dialog" ----

const formMethodDialog: Story = {
  render: () => (
    <kpzi-dialog headline="Rename file">
      <form id="interaction-rename" method="dialog">
        <kpzi-text-field label="File name" name="file-name" value="Quarterly report" />
      </form>
      <kpzi-button
        slot="actions"
        variant="tertiary"
        type="submit"
        value="cancel"
        ref={joinForm('interaction-rename')}
      >
        Cancel
      </kpzi-button>
      <kpzi-button
        slot="actions"
        variant="tertiary"
        type="submit"
        value="rename"
        ref={joinForm('interaction-rename')}
      >
        Rename
      </kpzi-button>
    </kpzi-dialog>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Rename file', options);
    listen(dialog.host, args);
    dialog.host.show();

    await step('Submitting the form closes the dialog with the submitter value', async () => {
      const field = KpziTextFieldObject.get(dialog.host, 'File name', options);
      await field.clear();
      await field.type('Annual report');
      await KpziButtonObject.get(dialog.host, 'Rename', options).click();
      await dialog.waitForClosed();
      await expect(dialog.returnValue).toBe('rename');
      await expect(dialog.hasOpenAttribute).toBe(false);
      await waitFor(() => expect(args.onClose).toHaveBeenCalledExactlyOnceWith('rename'));
      await expect(args.onCancel).not.toHaveBeenCalled();
    });

    await step('Reopened, returnValue is empty; another button gives its own value', async () => {
      dialog.host.show();
      await expect(dialog.returnValue).toBe('');
      await KpziButtonObject.get(dialog.host, 'Cancel', options).click();
      await dialog.waitForClosed();
      await expect(dialog.returnValue).toBe('cancel');
      await waitFor(() => expect(args.onClose).toHaveBeenLastCalledWith('cancel'));
    });

    await step('A submit listener that calls preventDefault() keeps it open', async () => {
      const form = canvasElement.querySelector('form')!;
      const block = (event: Event) => event.preventDefault();
      form.addEventListener('submit', block);
      dialog.host.show();
      await KpziButtonObject.get(dialog.host, 'Rename', options).click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect(dialog.isOpen).toBe(true);
      form.removeEventListener('submit', block);
    });
  },
};

export const FormMethodDialogLight = inTheme('light', formMethodDialog);
export const FormMethodDialogDark = inTheme('dark', formMethodDialog);

// ---- Label instead of headline ----

const labelNamesDialog: Story = {
  render: () => (
    <kpzi-dialog label="Keyboard shortcut">
      Press Ctrl and K anywhere to search your workspace.
    </kpzi-dialog>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const dialog = KpziDialogObject.get(canvasElement, 'Keyboard shortcut', { user: userEvent });

    await step('Without a headline, label is the name and the headline is hidden', async () => {
      await expect(dialog.dialog.getAttribute('aria-label')).toBe('Keyboard shortcut');
      await expect(dialog.dialog.hasAttribute('aria-labelledby')).toBe(false);
      await expect(dialog.headlineElement.hidden).toBe(true);
    });

    await step('With nothing focusable inside, the dialog itself takes focus', async () => {
      dialog.host.show();
      await expect(dialog.focusedElement).toBe(dialog.dialog);
      await expect(dialog.containsFocus).toBe(true);
    });

    await step('Without actions, the empty actions row takes no space', async () => {
      await expect(dialog.actionsShown).toBe(false);
    });

    await step('A headline set later replaces the label as the name', async () => {
      dialog.host.headline = 'Search shortcut';
      await expect(dialog.accessibleName).toBe('Search shortcut');
      await expect(dialog.dialog.hasAttribute('aria-label')).toBe(false);
    });
  },
};

export const LabelNamesDialogLight = inTheme('light', labelNamesDialog);
export const LabelNamesDialogDark = inTheme('dark', labelNamesDialog);

// ---- Scrollable content ----

const longText = Array.from(
  { length: 12 },
  (_, i) =>
    `Clause ${i + 1}. We back up workspaces every day and keep deleted items for 30 days. After that they are removed from our servers and cannot be restored.`,
);

const scrollableContent: Story = {
  render: () => (
    <kpzi-dialog headline="Terms of service">
      {longText.map((text) => (
        <p key={text}>{text}</p>
      ))}
      <kpzi-button slot="actions" variant="tertiary">
        Accept
      </kpzi-button>
    </kpzi-dialog>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const dialog = KpziDialogObject.get(canvasElement, 'Terms of service', { user: userEvent });
    dialog.host.show();

    await step(
      'With nothing focusable in it, the scrolling content takes focus first',
      async () => {
        await expect(dialog.focusedElement).toBe(dialog.contentElement);
        await expect(dialog.contentElement.tabIndex).toBe(0);
      },
    );

    await step('Tall content scrolls inside; the dialog stays inside the viewport', async () => {
      await expect(dialog.contentScrolls).toBe(true);
      const box = dialog.dialog.getBoundingClientRect();
      await expect(box.top).toBeGreaterThanOrEqual(0);
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
      await expect(box.width).toBeLessThanOrEqual(560);
    });

    await step('The headline and the actions stay in view', async () => {
      const box = dialog.dialog.getBoundingClientRect();
      const accept = KpziButtonObject.get(dialog.host, 'Accept').host.getBoundingClientRect();
      await expect(dialog.headlineElement.getBoundingClientRect().top).toBeGreaterThan(box.top);
      await expect(accept.bottom).toBeLessThan(box.bottom);
    });
  },
};

export const ScrollableContentLight = inTheme('light', scrollableContent);
export const ScrollableContentDark = inTheme('dark', scrollableContent);

// ---- HTML/CSS layer parity ----

const htmlCssParity: Story = {
  render: () => (
    <>
      <dialog className="kpzi-dialog" aria-labelledby="parity-headline">
        <h2 className="kpzi-dialog__headline" id="parity-headline">
          Reset all settings?
        </h2>
        <div className="kpzi-dialog__content">Theme and language go back to their defaults.</div>
        <form className="kpzi-dialog__actions" method="dialog">
          <button className="kpzi-button kpzi-button--tertiary" value="cancel">
            Cancel
          </button>
          <button className="kpzi-button kpzi-button--tertiary" value="reset">
            Reset
          </button>
        </form>
      </dialog>
      <kpzi-dialog headline="Reset all settings?">
        Theme and language go back to their defaults.
        <kpzi-button slot="actions" variant="tertiary">
          Cancel
        </kpzi-button>
        <kpzi-button slot="actions" variant="tertiary">
          Reset
        </kpzi-button>
      </kpzi-dialog>
    </>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const html = canvasElement.querySelector<HTMLDialogElement>('dialog.kpzi-dialog')!;
    const dialog = KpziDialogObject.get(canvasElement, 'Reset all settings?', { user: userEvent });
    const properties = [
      'background-color',
      'color',
      'border-radius',
      'box-shadow',
      'padding-block-start',
      'padding-inline-start',
      'font-size',
      'row-gap',
      'min-inline-size',
      'max-inline-size',
    ];
    const read = (element: Element) =>
      properties.map((property) => getComputedStyle(element).getPropertyValue(property));

    await step('The plain <dialog> closes through <form method="dialog">', async () => {
      html.showModal();
      await expect(html.matches(':modal')).toBe(true);
      await userEvent.click(html.querySelector('button[value="reset"]')!);
      await expect(html.open).toBe(false);
      await expect(html.returnValue).toBe('reset');
    });

    await step('Both layers render the same container styles when open', async () => {
      html.showModal();
      const plain = read(html);
      html.close();
      dialog.host.show();
      await waitFor(() => expect(read(dialog.dialog)).toEqual(plain));
    });
  },
};

export const HtmlCssParityLight = inTheme('light', htmlCssParity);
export const HtmlCssParityDark = inTheme('dark', htmlCssParity);

// ---- React adapter: controlled open ----

function ControlledDemo({ onClose }: { onClose: (returnValue: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <kpzi-button onClick={() => setOpen(true)}>Archive project</kpzi-button>
      <output>{open ? 'State: open' : 'State: closed'}</output>
      <KpziDialogReact
        open={open}
        headline="Archive project?"
        onClose={(event) => {
          setOpen(false);
          onClose(event.currentTarget.returnValue);
        }}
      >
        The project becomes read-only.
        <kpzi-button slot="actions" variant="tertiary" onClick={() => setOpen(false)}>
          Cancel
        </kpzi-button>
      </KpziDialogReact>
    </>
  );
}

const reactControlled: Story = {
  render: ({ onClose }) => <ControlledDemo onClose={onClose} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const dialog = KpziDialogObject.get(canvasElement, 'Archive project?', options);
    const opener = KpziButtonObject.get(canvasElement, 'Archive project', options);
    const state = canvasElement.querySelector('output')!;

    await step('open={true} from state opens the dialog', async () => {
      await opener.click();
      await expect(dialog.isModal).toBe(true);
      await expect(state.textContent).toBe('State: open');
    });

    await step('Escape closes it and onClose sets the state back', async () => {
      await dialog.pressEscape();
      await dialog.waitForClosed();
      await waitFor(() => expect(state.textContent).toBe('State: closed'));
      await expect(args.onClose).toHaveBeenCalledOnce();
    });

    await step('It opens again, and open={false} from an action closes it', async () => {
      await opener.click();
      await expect(dialog.isModal).toBe(true);
      await KpziButtonObject.get(dialog.host, 'Cancel', options).click();
      await dialog.waitForClosed();
      await waitFor(() => expect(args.onClose).toHaveBeenCalledTimes(2));
      await expect(opener.isFocused).toBe(true);
    });
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
