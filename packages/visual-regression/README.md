# Visual regression engine (prototype)

Captures the stories of any Storybook in Chromium inside the official Playwright container, and compares them with accepted images. In Storybook, a tab runs the same check for the open story, and a page lists every story that changed. It is a prototype for [#34](https://github.com/maikel-bakker/kpz-design-system/issues/34): private, and its name is a placeholder.

It must not import anything from KPZI. What is specific to a project goes in its `visual.config.mjs`; the options are described in `src/config.mjs`.

From the repository root, with Docker running:

```bash
npm run build-storybook
npm run test-visual    # capture and compare
npm run accept-visual  # make the images of the last run the baselines, and delete those of removed stories
npx storybook-visual report  # write report.html with the images, and print a Markdown summary
```

`compare` exits with 1 when an image is changed, new, broken or without a story, and with 2 when the run could not finish.

`npm run test-visual -- --id <story id>` checks one story, and `--storybook http://localhost:6006` uses a running Storybook.

Stories see a fixed date (`date` in the config) and reduced motion, so an image does not depend on the day or on timing.

## The Visual tab

`npm run storybook` adds a **Visual** tab next to Controls and Accessibility:

- **Run** captures the open story in every variant, from the running Storybook, so it checks the code as it is now.
- A changed variant shows its baseline, its current image and their difference. **Actual size** shows them unscaled.
- **Accept** makes the current image of one variant the baseline, and **Accept all** does so for every open variant. Both write to the baseline folder; review and commit the files like any other change.

## The overview page

**Visual regression**, in the testing section at the bottom of the sidebar, lists every story that needs attention. The Visual tab links to it with **All stories**.

- **Run all stories** captures every story from the running Storybook and shows how far it is. That takes a few minutes. Do not edit the stories or their styles meanwhile: each image shows the code at the moment it is made.
- **Show images** opens the images of one story in place, with an **Accept** button for each variant. **Open story** goes to the story and its Visual tab.
- **Accept all** makes every listed image the baseline, and deletes the baselines whose story is gone. Undo it with git.

A run in the terminal shows up here too, after opening the page again.

## Setup

The tab and the page exist only in the dev server: a built Storybook has no server that could run Docker. Register the addon in `.storybook/main.ts` with the path of the config, relative to the folder Storybook starts in:

```ts
addons: [
  { name: 'storybook-visual-regression-prototype', options: { configFile: 'visual.config.mjs' } },
];
```

Restart Storybook after changing `visual.config.mjs`.

## Known limits

- **Do not run the Intel image on Apple silicon through Rosetta.** In our test its Chromium cut the fractions off numbers (`parseFloat('1.5')` gave 1), so line heights and opacities were wrong. Use the machine's own platform.
- **Make baselines and compare them on the same processor type.** Between Apple silicon and Intel, 5 of KPZI's 734 images differed: blurred shadows on a dark background are rounded up to 4 colour levels differently. CI therefore runs on an ARM runner, and on an Intel machine those few stories can show a difference that is not real.
- A story shows only what it renders on its own: a dialog story that starts closed captures its trigger.
