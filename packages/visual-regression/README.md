# Storybook visual regression

Compares every story with an image you accepted earlier, and shows what changed. Use it in a Storybook tab, on an overview page, and in CI.

- The images are PNG files in your own repository. There is no account and no hosted service.
- Chromium runs in the official Playwright container, so your computer and CI render the same fonts and the same pixels.
- Storybook itself stays on your machine. Any framework that Storybook 11 supports should work, because only the finished page is captured.

The package is new (0.x): options can still change in a minor version.

## Requirements

- Storybook 11.0.7 or newer
- Playwright 1.66 or newer (its browsers are not needed: they come with the container)
- Docker, running, on every machine that makes or compares images

## Install

```bash
npm install --save-dev @kpzi/storybook-visual-regression playwright
```

Register the addon in `.storybook/main.ts`:

```ts
addons: ['@kpzi/storybook-visual-regression'],
```

Add a `visual.config.mjs` to the folder you start Storybook in:

```js
export default {
  storybook: 'storybook-static',
  variants: [
    { name: 'light', colorScheme: 'light' },
    { name: 'dark', colorScheme: 'dark' },
  ],
};
```

Commit the `visual-baselines` folder, and add `visual-results` to `.gitignore`.

The first run downloads the container image, which is large. The first images have no baseline yet: look at them, then accept them.

## The Visual tab

`storybook dev` adds a **Visual** tab next to the other addons:

- **Run** captures the open story in every variant, from the running Storybook, so it checks the code as it is now.
- A changed variant shows its baseline, its current image and their difference. **Actual size** shows them unscaled.
- **Accept** makes the current image of one variant the baseline, and **Accept all** does so for every open variant. Both write to the baseline folder; review and commit the files like any other change.

## The overview page

**Visual regression**, in the testing section at the bottom of the sidebar, lists every story that needs attention. The Visual tab links to it with **All stories**.

- **Run all stories** captures every story from the running Storybook and shows how far it is. Do not edit the stories or their styles meanwhile: each image shows the code at the moment it is made. A run cannot be cancelled from the page.
- **Show images** opens the images of one story in place, with an **Accept** button for each variant. **Open story** goes to the story and its Visual tab.
- **Accept all** makes every listed image the baseline, and deletes the baselines whose story is gone. Undo it with git.

A run in the terminal shows up here too, after opening the page again.

The tab and the page exist only in the dev server: a built Storybook has no server that could run Docker.

## The command

```bash
npx storybook build
npx storybook-visual compare  # capture and compare
npx storybook-visual accept   # make the images of the last run the baselines, and delete those of removed stories
npx storybook-visual report   # write report.html with the images, and print a Markdown summary
```

`compare` exits with 1 when an image is changed, new, broken or without a story, and with 2 when the run could not finish.

| Option                 | Meaning                                                           |
| ---------------------- | ----------------------------------------------------------------- |
| `--config <file>`      | Default: `visual.config.mjs`                                      |
| `--storybook <source>` | URL of a running Storybook, or the folder of a built one          |
| `--id <story id>`      | Only this story                                                   |
| `--results <folder>`   | Where to write the current images, diffs and results              |
| `--platform <name>`    | Container platform, for example `linux/amd64`; see "Known limits" |

## Configuration

Every option of `visual.config.mjs` is optional. Folders are relative to the config file.

| Option          | Default                        | Meaning                                                                                                   |
| --------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `storybook`     | `'storybook-static'`           | URL of a running Storybook, or the folder of a built one. The addon uses its own server.                  |
| `baselineDir`   | `'visual-baselines'`           | Accepted images, to commit                                                                                |
| `resultsDir`    | `'visual-results'`             | Images and results of the last run, not to commit                                                         |
| `stories`       | every story                    | Function that receives an entry of Storybook's `index.json` and returns whether to check it               |
| `variants`      | `[{ name: 'default' }]`        | Ways to render every story: `name`, and optionally `colorScheme` and `globals` (toolbar values)           |
| `viewport`      | `{ width: 1024, height: 640 }` | Size of the page; a taller story is captured in full                                                      |
| `date`          | `'2025-01-15T12:00:00Z'`       | What `new Date()` returns in the stories, in UTC                                                          |
| `threshold`     | `0.01`                         | Colour difference, 0 to 1, above which a pixel counts as changed                                          |
| `maxDiffPixels` | `0`                            | Changed pixels allowed before a story fails                                                               |
| `limits`        | none                           | Function that receives an entry of `index.json` and returns another `threshold` or `maxDiffPixels` for it |
| `workers`       | `4`                            | Stories captured at the same time                                                                         |
| `timeout`       | `30000`                        | Milliseconds one story may take to render                                                                 |
| `image`         | the installed Playwright's     | Container image                                                                                           |
| `platform`      | the machine's own              | Container platform                                                                                        |

For example, to leave out stories with the tag `no-visual`, and to give those with the tag `noisy` some room:

```js
export default {
  stories: ({ tags = [] }) => !tags.includes('no-visual'),
  limits: ({ tags = [] }) => (tags.includes('noisy') ? { maxDiffPixels: 50 } : {}),
};
```

To use another config file, pass its path, relative to the folder Storybook starts in:

```ts
addons: [
  { name: '@kpzi/storybook-visual-regression', options: { configFile: 'config/visual.mjs' } },
],
```

Restart Storybook after changing the config.

Stories also get reduced motion, the `en-US` locale and the UTC time zone, so an image does not depend on the machine or on timing.

## CI

An example for GitHub Actions. Use a runner with the same processor type as the machines that make the baselines: `ubuntu-24.04-arm` for Apple silicon, `ubuntu-latest` for Intel and AMD.

```yaml
visual:
  runs-on: ubuntu-24.04-arm
  steps:
    - uses: actions/checkout@v7
    - uses: actions/setup-node@v7
      with:
        node-version: 24
    - run: npm ci
    - run: npx storybook build
    - run: npx storybook-visual compare
    - if: failure()
      run: npx storybook-visual report >> "$GITHUB_STEP_SUMMARY"
    - if: failure()
      uses: actions/upload-artifact@v7
      with:
        name: visual-results
        path: visual-results
```

## Known limits

- **Make baselines and compare them on the same processor type.** ARM and Intel round some blurred shadows differently, which can show a difference that is not real.
- **Do not run the Intel image on Apple silicon through Rosetta.** In our test its Chromium cut the fractions off numbers, so line heights and opacities were wrong. Use the machine's own platform.
- **A Playwright upgrade changes the browser**, so it may need new baselines.
- A story shows only what it renders on its own, including its play function: a dialog story that starts closed captures its trigger.
- Only Chromium is captured.
- The tab and the page use Storybook APIs that are marked experimental, so a Storybook update can break them.
- Yarn Plug'n'Play is not supported: the container needs Playwright's files in a real folder.

## License

MIT
