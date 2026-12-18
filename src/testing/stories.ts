import type { Args, ReactRenderer, StoryObj } from '@storybook/react-vite';
import type { StoryAnnotations } from 'storybook/internal/types';
import { expect } from 'storybook/test';
import { resolvedTheme, type KpziTheme } from './kpzi-component-object';

/**
 * Pins a story to one KPZI theme through the `kpziTheme` global (see `.storybook/preview.ts`) and
 * prefixes its play function with a step that checks the canvas really renders in that theme.
 * Export each interaction story twice, so every behaviour runs in both themes:
 *
 * ```ts
 * export const ClickLight = inTheme('light', click);
 * export const ClickDark = inTheme('dark', click);
 * ```
 */
export function inTheme<TArgs extends Args>(
  theme: KpziTheme,
  story: StoryObj<TArgs>,
): StoryObj<TArgs> {
  const annotations = story as StoryAnnotations<ReactRenderer, TArgs>;
  const themed: StoryAnnotations<ReactRenderer, TArgs> = {
    ...annotations,
    globals: { ...annotations.globals, kpziTheme: theme },
    play: async (context) => {
      await context.step(`Renders in the ${theme} theme`, async () => {
        await expect(resolvedTheme(context.canvasElement)).toBe(theme);
      });
      await annotations.play?.(context);
    },
  };
  return themed as StoryObj<TArgs>;
}
