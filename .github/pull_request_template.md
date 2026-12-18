<!--
Title: a Conventional Commit, for example `feat(button): add destructive variant`.
It becomes the squashed commit on main. See "Commits" in AGENTS.md.
-->

## What and why

<!-- What changes, and why. Link the issue: `Closes #N` (for a decision issue, see "Decisions" in AGENTS.md). -->

## Checklist

Tick what applies; strike through (`~~ ~~`) what doesn't and say why.

- [ ] Visual changes are in the HTML/CSS layer, using component or semantic tokens only
- [ ] Reviewed in Storybook in **both** the light and the dark theme
- [ ] Component object and interaction tests updated; they pass in both themes (`npm run test-storybook`)
- [ ] Unit tests for changes to `src/core/` or utils (`npm run test-unit`)
- [ ] Docs updated from the implementation (purpose, usage, API, accessibility, contrast in both themes)
- [ ] Accessibility checked: keyboard, focus, names, announcements, a11y addon findings in both themes
- [ ] Open questions filed as `decision` issues, not invented as conventions
- [ ] `CHANGELOG.md` updated; breaking changes marked `!` with a migration note

## Evidence

<!-- Test output, screenshots (light and dark), or the Storybook stories to look at. -->
