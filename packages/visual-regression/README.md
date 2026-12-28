# Visual regression engine (prototype)

Captures the stories of any Storybook in Chromium inside the official Playwright container, and compares them with accepted images. It is a prototype for [#34](https://github.com/maikel-bakker/kpz-design-system/issues/34): private, unnamed, and without the Storybook tab.

It must not import anything from KPZI. What is specific to a project goes in its `visual.config.mjs`; the options are described in `src/config.mjs`.

From the repository root, with Docker running:

```bash
npm run build-storybook
npm run test-visual    # capture and compare; exits 1 on a changed, new or broken story
npm run accept-visual  # make the images of the last run the baselines
```

`npm run test-visual -- --id <story id>` checks one story, and `--storybook http://localhost:6006` uses a running Storybook.

## Known limits

- **Do not run the Intel image on Apple silicon through Rosetta.** In our test its Chromium cut the fractions off numbers (`parseFloat('1.5')` gave 1), so line heights and opacities were wrong. Use the machine's own platform.
- Whether Apple silicon and Intel runners produce the same images is not yet known.
- A story shows only what it renders on its own: a dialog story that starts closed captures its trigger.
