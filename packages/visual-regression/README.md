# Visual regression engine (prototype)

Captures the stories of any Storybook in Chromium inside the official Playwright container, and compares them with accepted images. A Storybook tab runs the same check for the open story. It is a prototype for [#34](https://github.com/maikel-bakker/kpz-design-system/issues/34): private, and its name is a placeholder.

It must not import anything from KPZI. What is specific to a project goes in its `visual.config.mjs`; the options are described in `src/config.mjs`.

From the repository root, with Docker running:

```bash
npm run build-storybook
npm run test-visual    # capture and compare; exits 1 on a changed, new or broken story
npm run accept-visual  # make the images of the last run the baselines
```

`npm run test-visual -- --id <story id>` checks one story, and `--storybook http://localhost:6006` uses a running Storybook.

## The Visual tab

`npm run storybook` adds a **Visual** tab next to Controls and Accessibility:

- **Run** captures the open story in every variant, from the running Storybook, so it checks the code as it is now.
- A changed variant shows its baseline, its current image and their difference. **Actual size** shows them unscaled.
- **Accept** makes the current image of one variant the baseline, and **Accept all** does so for every open variant. Both write to the baseline folder; review and commit the files like any other change.

The tab exists only in the dev server: a built Storybook has no server that could run Docker. Register it in `.storybook/main.ts` with the path of the config, relative to the folder Storybook starts in:

```ts
addons: [
  { name: 'storybook-visual-regression-prototype', options: { configFile: 'visual.config.mjs' } },
];
```

Restart Storybook after changing `visual.config.mjs`.

## Known limits

- **Do not run the Intel image on Apple silicon through Rosetta.** In our test its Chromium cut the fractions off numbers (`parseFloat('1.5')` gave 1), so line heights and opacities were wrong. Use the machine's own platform.
- Apple silicon and GitHub's Intel and ARM runners matched on the 80 pilot images. On Intel, 12 of them differ by one colour level, which the default threshold ignores. The other stories have not been compared in CI.
- A story shows only what it renders on its own: a dialog story that starts closed captures its trigger.
