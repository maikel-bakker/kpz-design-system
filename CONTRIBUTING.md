# Contributing to Karpouzi (KPZI)

Thanks for helping. KPZI is a code-first design system: the code, tokens, Storybook and docs are the source of truth, and Figma follows later. This page is the short version for people. [AGENTS.md](AGENTS.md) has the full conventions, and the role and skill files under `.agents/` say how each kind of work is done.

## Before you start

- **Bugs:** open a [bug report](https://github.com/maikel-bakker/kpz-design-system/issues/new?template=bug.yml). Say which layer (HTML/CSS, Web Component, React) and which theme.
- **New components:** open a [component proposal](https://github.com/maikel-bakker/kpz-design-system/issues/new?template=component-proposal.yml) before writing code, so purpose, anatomy and API are agreed first.
- **Unsettled design questions:** open a [decision](https://github.com/maikel-bakker/kpz-design-system/issues/new?template=decision.yml) instead of inventing a convention. See "Decisions" in AGENTS.md.

## Set up

You need the Node version in `.nvmrc` (20 or later).

```bash
npm install
npm run storybook
```

`npm install` also downloads Playwright's Chromium, Firefox and WebKit for the browser tests (the tests run in all three) and installs the git hooks.

## How a change is built

Every component has three layers, top down, and each adds to the one above without re-implementing it:

1. **HTML/CSS:** BEM classes on native elements (`.kpzi-<name>`), tokens only, no JavaScript.
2. **Web Component:** `<kpzi-<name>>`, adopts the same stylesheet and adds behaviour only.
3. **React:** a thin adapter generated from the Web Component's prop schema.

Visual changes go in the HTML/CSS layer. Colours come only from semantic tokens, so both themes work without theme-specific CSS.

To start a new component with the full set of files, run:

```bash
npm run new-component -- <name>
```

See "Scaffolding a component" below.

## Light and dark

Both themes are first-class. Review every story in both (Storybook toolbar: **Theme**), run the interaction tests in both, and record contrast for both when tokens change.

## Tests and checks

Run these before you push. The pre-commit hook runs the type check; CI runs everything.

```bash
npm run typecheck
npm run test-unit
npm run test-storybook
npm run check-package
npm run build-storybook
```

Interaction tests go through the component's component object (`kpzi-<name>.object.ts`) and run once per theme. Code in `src/core/` needs unit tests next to it. The details are in `.agents/skills/interaction-testing/SKILL.md`.

## Commits and pull requests

- Branch from `main`: `<type>/<short-description>`, for example `feat/input-component`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/): `feat(button): add destructive variant`. A git hook checks them.
- Open a pull request against `main` and fill in the template's checklist and evidence (screenshots in both themes help). The PR title is a Conventional Commit too: it becomes the squashed commit and the changelog entry.
- A breaking change uses `!` and a `BREAKING CHANGE:` footer that tells users what to change.
- Don't edit `CHANGELOG.md` or the version. Releases are automated with release-please.

## Scaffolding a component

`npm run new-component -- <name>` creates `src/components/<name>/` with:

| File                                  | Layer                                          |
| ------------------------------------- | ---------------------------------------------- |
| `<name>.css`                          | HTML/CSS layer                                 |
| `kpzi-<name>.css.ts`                  | Host-only shadow styles                        |
| `kpzi-<name>.ts`                      | Web Component and prop schema                  |
| `index.ts`                            | Registration and public exports                |
| `jsx.d.ts`                            | JSX attribute types                            |
| `react.tsx`                           | React adapter                                  |
| `kpzi-<name>.object.ts`               | Component object for tests                     |
| `Kpzi<Name>.stories.tsx`              | Specimens, in plain HTML and the Web Component |
| `Kpzi<Name>.interactions.stories.tsx` | Interaction tests, once per theme              |
| `<Name>.mdx`                          | Docs page                                      |
| `Accessibility.mdx`                   | Accessibility record: WCAG mapping, evidence   |

It also adds the stylesheet to `src/styles/components.css`. It prints the remaining manual steps: component tokens in `src/tokens/tokens.json` (then `npm run tokens`), the package entry in `vite.lib.config.ts` and `package.json`, and the export in `src/index.ts` once the contract is stable.

## Code of conduct

Be kind and specific. Critique the work, not the person.

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
