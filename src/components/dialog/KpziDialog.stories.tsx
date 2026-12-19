import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button/index';
import type {} from '../button/jsx';
import '../text-field/index';
import type {} from '../text-field/jsx';
import './index';
import type {} from './jsx';
import type { KpziDialog as KpziDialogElement } from './kpzi-dialog';
import { KpziDialog as KpziDialogReact } from './react';

interface DialogArgs {
  headline: string;
  text: string;
  alert: boolean;
  noLightDismiss: boolean;
}

const meta: Meta<DialogArgs> = {
  title: 'Components/Dialog',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-dialog>`: a modal dialog (Material 3 basic dialog) that interrupts the task to ask for a decision or show information the user must act on. Built on the native `<dialog>` and `showModal()`.',
      },
    },
  },
  argTypes: {
    headline: { control: 'text' },
    text: { name: 'slot (content)', control: 'text' },
    alert: { control: 'boolean' },
    noLightDismiss: { name: 'no-light-dismiss', control: 'boolean' },
  },
  args: {
    headline: 'Discard draft?',
    text: 'Your message to Ada has not been sent. If you discard it, the text and attachments are deleted.',
    alert: false,
    noLightDismiss: false,
  },
};

export default meta;
type Story = StoryObj<DialogArgs>;

/**
 * Sets the `form` attribute on a `<kpzi-button>`, so a button in the `actions` slot joins the form
 * in the content. React sets `form` as a property, which is read-only on form-associated elements
 * (as on a native button), so it cannot be passed as a prop.
 */
const joinForm = (id: string) => (element: HTMLElement | null) => {
  element?.setAttribute('form', id);
};

/**
 * A trigger button and a `<kpzi-dialog>` it opens with `show()`. The actions close the dialog with
 * `close(value)`, which becomes its `returnValue`.
 */
function DialogDemo({
  trigger,
  children,
  actions,
  ...attributes
}: {
  trigger: string;
  children: ReactNode;
  actions?: { label: string; value: string; variant?: 'primary' | 'tertiary' }[];
  headline?: string;
  label?: string;
  alert?: boolean;
  noLightDismiss?: boolean;
}) {
  const dialog = useRef<KpziDialogElement>(null);
  const { headline, label, alert, noLightDismiss } = attributes;
  return (
    <>
      <kpzi-button onClick={() => dialog.current?.show()}>{trigger}</kpzi-button>
      <kpzi-dialog
        ref={dialog}
        headline={headline}
        label={label}
        alert={alert || undefined}
        no-light-dismiss={noLightDismiss || undefined}
      >
        {children}
        {actions?.map(({ label: text, value, variant = 'tertiary' }) => (
          <kpzi-button
            key={value}
            slot="actions"
            variant={variant}
            onClick={() => dialog.current?.close(value)}
          >
            {text}
          </kpzi-button>
        ))}
      </kpzi-dialog>
    </>
  );
}

/** The Web Component with every control. Open it with the button. */
export const Playground: Story = {
  render: ({ headline, text, alert, noLightDismiss }) => (
    <DialogDemo
      trigger="Open dialog"
      headline={headline}
      alert={alert}
      noLightDismiss={noLightDismiss}
      actions={[
        { label: 'Keep editing', value: 'cancel' },
        { label: 'Discard', value: 'discard' },
      ]}
    >
      {text}
    </DialogDemo>
  ),
};

/**
 * The M3 basic dialog: a headline that asks the question, supporting text that explains the
 * consequence, and text buttons. The confirming action is last, at the inline end.
 */
export const Basic: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <DialogDemo
      trigger="Reset settings"
      headline="Reset all settings?"
      actions={[
        { label: 'Cancel', value: 'cancel' },
        { label: 'Reset', value: 'reset' },
      ]}
    >
      Notifications, theme and language go back to their defaults. Your files and account are not
      affected.
    </DialogDemo>
  ),
};

const terms = [
  'These terms apply to every workspace you create or join. By continuing, you agree to them on behalf of yourself and, where you act for an organisation, on its behalf.',
  'You keep the rights to everything you upload. You give us permission to store, copy and show it only as needed to run the service for you and the people you share it with.',
  'You are responsible for the people you invite. Remove access when someone leaves your team; invitations that have not been accepted expire after 14 days.',
  'We back up workspaces every day and keep deleted items for 30 days. After that they are removed from our servers and cannot be restored.',
  'We may change these terms. When a change affects you, we tell you at least 30 days in advance by email and in the app. If you do not agree, you can export your data and close your account.',
  'Either of us can end this agreement at any time. When you close your account, we delete your workspaces after 30 days unless the law requires us to keep them longer.',
  'These terms are governed by the law of the country where your account was registered.',
];

/**
 * Long content scrolls inside the content area; the headline and the actions stay in view. The
 * dialog never comes closer than 24px to the edges of the viewport.
 */
export const ScrollableContent: Story = {
  name: 'Scrollable content',
  parameters: { controls: { disable: true } },
  render: () => (
    <DialogDemo
      trigger="Review terms"
      headline="Terms of service"
      actions={[
        { label: 'Decline', value: 'decline' },
        { label: 'Accept', value: 'accept' },
      ]}
    >
      {terms.map((paragraph) => (
        <p key={paragraph.slice(0, 20)}>{paragraph}</p>
      ))}
    </DialogDemo>
  ),
};

/**
 * A confirmation that needs a response: `alert` makes it an `alertdialog`, describes it by its
 * content and turns light dismiss off. Escape still cancels. The headline names the action and the
 * button repeats the verb. KPZI has no destructive button style yet (open decision #4), so the
 * wording carries the weight.
 */
export const AlertConfirmation: Story = {
  name: 'Alert dialog: confirmation',
  parameters: { controls: { disable: true } },
  render: () => (
    <DialogDemo
      trigger="Delete 3 files"
      headline="Delete 3 files permanently?"
      alert
      actions={[
        { label: 'Cancel', value: 'cancel' },
        { label: 'Delete files', value: 'delete' },
      ]}
    >
      The files are removed for everyone in the workspace. You cannot undo this.
    </DialogDemo>
  ),
};

function FormDialogDemo() {
  const dialog = useRef<KpziDialogElement>(null);
  const [result, setResult] = useState('No answer yet');
  return (
    <div className="sb-column" style={{ alignItems: 'flex-start' }}>
      <kpzi-button onClick={() => dialog.current?.show()}>Rename file</kpzi-button>
      <output>{result}</output>
      <KpziDialogReact
        ref={dialog}
        headline="Rename file"
        onClose={(event) => {
          const value = event.currentTarget.returnValue;
          setResult(value === 'rename' ? 'Renamed' : 'Not renamed');
        }}
      >
        <form id="rename-form" method="dialog">
          <kpzi-text-field label="File name" name="file-name" value="Quarterly report" />
        </form>
        <kpzi-button
          slot="actions"
          variant="tertiary"
          onClick={() => dialog.current?.close('cancel')}
        >
          Cancel
        </kpzi-button>
        <kpzi-button
          slot="actions"
          variant="tertiary"
          type="submit"
          value="rename"
          ref={joinForm('rename-form')}
        >
          Rename
        </kpzi-button>
      </KpziDialogReact>
    </div>
  );
}

/**
 * A form inside the dialog with `method="dialog"`: submitting closes the dialog, and the submit
 * button's `value` becomes the `returnValue`. The form is in the content; the buttons in the
 * `actions` slot join it with the `form` attribute.
 */
export const FormInside: Story = {
  name: 'Form with method="dialog"',
  parameters: { controls: { disable: true } },
  render: () => <FormDialogDemo />,
};

/** Without a headline, `label` names the dialog. Prefer a headline. Without actions, the actions row is hidden. */
export const NoHeadline: Story = {
  name: 'Label instead of headline',
  parameters: { controls: { disable: true } },
  render: () => (
    <DialogDemo
      trigger="Show shortcut"
      label="Keyboard shortcut"
      actions={[{ label: 'Got it', value: 'ok' }]}
    >
      Press Ctrl and K anywhere to search your workspace.
    </DialogDemo>
  ),
};

/** A long headline wraps, and actions that do not fit on one line wrap to the next. */
export const LongContent: Story = {
  name: 'Long headline and actions',
  parameters: { controls: { disable: true } },
  render: () => (
    <DialogDemo
      trigger="Leave workspace"
      headline="Leave the Northwind Traders marketing workspace and give up your seat?"
      actions={[
        { label: 'Stay in the workspace', value: 'stay' },
        { label: 'Transfer my files first', value: 'transfer' },
        { label: 'Leave workspace', value: 'leave' },
      ]}
    >
      Your files stay in the workspace and its admins become their owners.
    </DialogDemo>
  ),
};

/** Right-to-left: the headline and text start on the right, and the actions align to the left. */
export const RightToLeft: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" lang="ar">
      <DialogDemo
        trigger="حذف المسودة"
        headline="هل تريد حذف المسودة؟"
        actions={[
          { label: 'إلغاء', value: 'cancel' },
          { label: 'حذف', value: 'discard' },
        ]}
      >
        لم يتم إرسال رسالتك بعد. إذا حذفتها، فستفقد النص والمرفقات.
      </DialogDemo>
    </div>
  ),
};

/**
 * The HTML/CSS layer on a plain native `<dialog>`: no Web Component. Opening a modal takes one
 * call to `showModal()`; the buttons close it through `<form method="dialog">`, and `closedby="any"`
 * adds light dismiss where the browser supports it.
 */
function HtmlDialogDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState('No answer yet');
  return (
    <div className="sb-column" style={{ alignItems: 'flex-start' }}>
      <button
        type="button"
        className="kpzi-button kpzi-button--secondary"
        onClick={() => dialog.current?.showModal()}
      >
        Discard draft (HTML/CSS)
      </button>
      <output>{result}</output>
      <dialog
        ref={dialog}
        className="kpzi-dialog"
        aria-labelledby="html-dialog-headline"
        closedby="any"
        onClose={(event) =>
          setResult(`returnValue: ${event.currentTarget.returnValue || '(none)'}`)
        }
      >
        <h2 className="kpzi-dialog__headline" id="html-dialog-headline">
          Discard draft?
        </h2>
        <div className="kpzi-dialog__content">
          Your message to Ada has not been sent. If you discard it, the text and attachments are
          deleted.
        </div>
        <form className="kpzi-dialog__actions" method="dialog">
          <button className="kpzi-button kpzi-button--tertiary" value="cancel">
            Keep editing
          </button>
          <button className="kpzi-button kpzi-button--tertiary" value="discard">
            Discard
          </button>
        </form>
      </dialog>
    </div>
  );
}

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => <HtmlDialogDemo />,
};

/**
 * Both themes side by side, as static specimens: the HTML/CSS layer on a `<dialog open>` shown in
 * place (not modal, so without the scrim). `data-kpzi-theme` scopes a theme to a section; a
 * `<kpzi-dialog>` opened from a section takes that section's theme.
 */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          aria-label={`${theme === 'light' ? 'Light' : 'Dark'} theme`}
          className="sb-column"
          style={{
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <dialog
            open
            className="kpzi-dialog"
            aria-labelledby={`themes-${theme}-headline`}
            // In place, not in the top layer: the viewport-based maximum height does not apply.
            style={{ position: 'static', maxBlockSize: 'none' }}
          >
            <h2 className="kpzi-dialog__headline" id={`themes-${theme}-headline`}>
              Reset all settings?
            </h2>
            <div className="kpzi-dialog__content">
              Notifications, theme and language go back to their defaults.
            </div>
            <div className="kpzi-dialog__actions">
              <button type="button" className="kpzi-button kpzi-button--tertiary">
                Cancel
              </button>
              <button type="button" className="kpzi-button kpzi-button--tertiary">
                Reset
              </button>
            </div>
          </dialog>
          <DialogDemo
            trigger={`Open in ${theme}`}
            headline={`Reset all settings (${theme})?`}
            actions={[
              { label: 'Cancel', value: 'cancel' },
              { label: 'Reset', value: 'reset' },
            ]}
          >
            Notifications, theme and language go back to their defaults.
          </DialogDemo>
        </section>
      ))}
    </div>
  ),
};

function ReactAdapterDemo() {
  const [open, setOpen] = useState(false);
  const [lastResult, setLastResult] = useState('none');
  return (
    <div className="sb-column" style={{ alignItems: 'flex-start' }}>
      <kpzi-button onClick={() => setOpen(true)}>Archive project</kpzi-button>
      <output>Last result: {lastResult}</output>
      <KpziDialogReact
        open={open}
        headline="Archive project?"
        onClose={(event) => {
          setOpen(false);
          setLastResult(event.currentTarget.returnValue || 'dismissed');
        }}
      >
        The project becomes read-only. You can restore it from the archive at any time.
        <kpzi-button slot="actions" variant="tertiary" onClick={() => setOpen(false)}>
          Cancel
        </kpzi-button>
        <kpzi-button
          slot="actions"
          variant="tertiary"
          onClick={(event) => event.currentTarget.closest('kpzi-dialog')?.close('archive')}
        >
          Archive
        </kpzi-button>
      </KpziDialogReact>
    </div>
  );
}

/**
 * The React adapter, controlled: `open` comes from state, and `onClose` sets it back to false
 * however the dialog closed (Escape, a backdrop click, an action).
 */
export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => <ReactAdapterDemo />,
};
