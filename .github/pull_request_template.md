<!--
Title: a Conventional Commit, for example `feat(button): add destructive variant`.
It becomes the squashed commit on main. See "Commits" in .agents/skills/contributing-and-release/SKILL.md.
-->

## What and why

<!-- What changes, and why. Link the issue: `Closes #N` (for a decision issue, see "Decisions" in AGENTS.md). -->

## Checklist

Tick what applies; strike through (`~~ ~~`) what doesn't and say why.

- [ ] Visual changes are in the HTML/CSS layer, using component or semantic tokens only
- [ ] Reviewed in Storybook in **both** the light and the dark theme, and right-to-left (toolbar: Direction)
- [ ] Component object and interaction tests updated; they pass in both themes (`npm run test-storybook`)
- [ ] Unit tests for changes to `src/core/` or utils (`npm run test-unit`)
- [ ] Docs updated from the implementation (purpose, usage, API, accessibility, contrast in both themes)
- [ ] Accessibility checked: keyboard, focus, names, announcements; axe passes in both themes, and any per-story axe exception has its reason and a linked issue on the line above (`npm run lint` checks it)
- [ ] Open questions filed as `decision` issues, not invented as conventions
- [ ] Title written for the changelog (release-please builds it from commits; don't edit `CHANGELOG.md`); a breaking change has `!` and a `BREAKING CHANGE:` footer with migration steps
- [ ] New public files are in the package (`vite.lib.config.ts` entry and `package.json` "exports"; `npm run check-package` passes)

## Screenshots / video

<!--
Add these whenever the change is visible: a new or changed component, variant, state, token, theme or Storybook page.
- Screenshots: before and after, in both the light and the dark theme.
- Video or GIF: for behaviour a still can't show (keyboard navigation, focus movement, animation, loading states).
Drag files into this box to upload them. Delete this section if nothing visible changes (tooling, tests, docs text, deps).
-->

## Evidence

<!-- Test output, command results, or the Storybook stories to look at. -->
