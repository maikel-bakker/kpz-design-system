/**
 * Rendered-output helpers: what the browser actually drew, so "the CSS didn't apply" fails a test
 * (`.agents/skills/interaction-testing/SKILL.md`, "Rendered output"). Attribute and class checks
 * pass even when every rule of a stylesheet is dropped; a computed colour or a box does not.
 */

/**
 * Resolves a CSS custom property (a KPZI token such as `--kpzi-button-primary-background`) to the
 * colour the browser computes for it in `context`'s theme, independently of the component: a
 * probe element next to the outermost KPZI ancestor of `context` (so it inherits the same
 * `data-kpzi-theme` and `color-scheme`, without disturbing a component's slotted children) takes
 * `color: var(<token>)` and is removed again. Compare it with a component object's computed-style
 * getter: `expect(button.containerColor).toBe(tokenColor(button.host, '--kpzi-…'))`.
 */
export function tokenColor(context: Element, token: `--${string}`): string {
  let anchor = context;
  while (anchor.parentElement?.localName.startsWith('kpzi-')) anchor = anchor.parentElement;
  const probe = anchor.ownerDocument.createElement('span');
  probe.style.color = `var(${token})`;
  anchor.after(probe);
  try {
    const style = getComputedStyle(probe);
    if (style.getPropertyValue(token).trim() === '') {
      throw new Error(`${token} is not defined here. Is tokens.css loaded, and the name right?`);
    }
    return style.color;
  } finally {
    probe.remove();
  }
}
