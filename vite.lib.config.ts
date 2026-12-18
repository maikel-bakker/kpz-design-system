import { defineConfig } from 'vite';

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
    minify: false,
    target: 'es2022',
    lib: {
      formats: ['es'],
      entry: {
        index: 'src/index.ts',
        button: 'src/components/button/index.ts',
        'button-react': 'src/components/button/react.tsx',
      },
    },
    rollupOptions: {
      // React is a peer dependency of the adapters only; never bundle it.
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: { chunkFileNames: 'chunks/[name]-[hash].js' },
    },
  },
});
