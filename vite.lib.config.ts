import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { browserTargets } from './scripts/browser-targets.mjs';

/** One entry per icon (`@kpzi/design-system/icons/<name>`), so apps ship only the icons they import. */
const iconEntries = Object.fromEntries(
  Object.keys(
    (JSON.parse(readFileSync('src/icons/icons.json', 'utf8')) as { icons: Record<string, unknown> })
      .icons,
  ).map((name) => [`icons/${name}`, `src/icons/${name}.ts`]),
);

/**
 * Library build for the npm package (`npm run build`). Kept apart from `vite.config.ts`, which
 * Storybook would pick up. Each entry matches a subpath in `package.json` "exports".
 * CSS files and type declarations are produced by `scripts/build-assets.mjs` and `tsconfig.build.json`.
 */
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    // JS stays readable (apps minify their own bundles), but the component CSS is inlined into
    // the JS as strings, which an app's minifier cannot shrink, so it is minified here.
    minify: false,
    cssMinify: 'esbuild',
    // The browser support policy (package.json "browserslist": Baseline widely available), so
    // syntax those browsers support ships as written. Also the CSS target (`build.cssTarget`).
    target: browserTargets(),
    lib: {
      formats: ['es'],
      entry: {
        index: 'src/index.ts',
        button: 'src/components/button/index.ts',
        'button-react': 'src/components/button/react.tsx',
        'split-button': 'src/components/split-button/index.ts',
        'split-button-react': 'src/components/split-button/react.tsx',
        'button-group': 'src/components/button-group/index.ts',
        'button-group-react': 'src/components/button-group/react.tsx',
        checkbox: 'src/components/checkbox/index.ts',
        'checkbox-react': 'src/components/checkbox/react.tsx',
        'checkbox-group': 'src/components/checkbox-group/index.ts',
        'checkbox-group-react': 'src/components/checkbox-group/react.tsx',
        radio: 'src/components/radio/index.ts',
        'radio-react': 'src/components/radio/react.tsx',
        switch: 'src/components/switch/index.ts',
        'switch-react': 'src/components/switch/react.tsx',
        icon: 'src/components/icon/index.ts',
        'icon-react': 'src/components/icon/react.tsx',
        'icon-button': 'src/components/icon-button/index.ts',
        'icon-button-react': 'src/components/icon-button/react.tsx',
        'text-field': 'src/components/text-field/index.ts',
        'text-field-react': 'src/components/text-field/react.tsx',
        select: 'src/components/select/index.ts',
        'select-react': 'src/components/select/react.tsx',
        textarea: 'src/components/textarea/index.ts',
        'textarea-react': 'src/components/textarea/react.tsx',
        dialog: 'src/components/dialog/index.ts',
        'dialog-react': 'src/components/dialog/react.tsx',
        sheet: 'src/components/sheet/index.ts',
        'sheet-react': 'src/components/sheet/react.tsx',
        progress: 'src/components/progress/index.ts',
        'progress-react': 'src/components/progress/react.tsx',
        slider: 'src/components/slider/index.ts',
        'slider-react': 'src/components/slider/react.tsx',
        menu: 'src/components/menu/index.ts',
        'menu-react': 'src/components/menu/react.tsx',
        snackbar: 'src/components/snackbar/index.ts',
        'snackbar-react': 'src/components/snackbar/react.tsx',
        tabs: 'src/components/tabs/index.ts',
        'tabs-react': 'src/components/tabs/react.tsx',
        chip: 'src/components/chip/index.ts',
        'chip-react': 'src/components/chip/react.tsx',
        list: 'src/components/list/index.ts',
        'list-react': 'src/components/list/react.tsx',
        'list-item': 'src/components/list-item/index.ts',
        'list-item-react': 'src/components/list-item/react.tsx',
        badge: 'src/components/badge/index.ts',
        'badge-react': 'src/components/badge/react.tsx',
        popover: 'src/components/popover/index.ts',
        'popover-react': 'src/components/popover/react.tsx',
        tooltip: 'src/components/tooltip/index.ts',
        'tooltip-react': 'src/components/tooltip/react.tsx',
        navigation: 'src/components/navigation/index.ts',
        'navigation-react': 'src/components/navigation/react.tsx',
        'navigation-drawer': 'src/components/navigation-drawer/index.ts',
        'navigation-drawer-react': 'src/components/navigation-drawer/react.tsx',
        card: 'src/components/card/index.ts',
        'card-react': 'src/components/card/react.tsx',
        'segmented-button': 'src/components/segmented-button/index.ts',
        'segmented-button-react': 'src/components/segmented-button/react.tsx',
        search: 'src/components/search/index.ts',
        'search-react': 'src/components/search/react.tsx',
        autocomplete: 'src/components/autocomplete/index.ts',
        'autocomplete-react': 'src/components/autocomplete/react.tsx',
        carousel: 'src/components/carousel/index.ts',
        'carousel-react': 'src/components/carousel/react.tsx',
        'date-picker': 'src/components/date-picker/index.ts',
        'date-picker-react': 'src/components/date-picker/react.tsx',
        'time-picker': 'src/components/time-picker/index.ts',
        'time-picker-react': 'src/components/time-picker/react.tsx',
        'date-range-picker': 'src/components/date-range-picker/index.ts',
        'date-range-picker-react': 'src/components/date-range-picker/react.tsx',
        'top-app-bar': 'src/components/top-app-bar/index.ts',
        'top-app-bar-react': 'src/components/top-app-bar/react.tsx',
        fab: 'src/components/fab/index.ts',
        'fab-react': 'src/components/fab/react.tsx',
        'fab-menu': 'src/components/fab-menu/index.ts',
        'fab-menu-react': 'src/components/fab-menu/react.tsx',
        toolbar: 'src/components/toolbar/index.ts',
        'toolbar-react': 'src/components/toolbar/react.tsx',
        ...iconEntries,
      },
    },
    rollupOptions: {
      // React is a peer dependency of the adapters only; never bundle it.
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: { chunkFileNames: 'chunks/[name]-[hash].js' },
    },
  },
});
