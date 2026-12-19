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

/** The two text directions KPZI supports. */
export type KpziDirection = 'ltr' | 'rtl';

/**
 * Pins a story to one text direction through the `kpziDirection` global (see
 * `.storybook/preview.ts`, which sets `dir` on `<html>`) and prefixes its play function with a
 * step that checks the canvas really lays out in that direction. Use it for components whose
 * behaviour depends on direction (arrow keys in radio groups, tabs, menus, sliders), and combine
 * it with `inTheme`, so every direction-dependent behaviour runs in both themes:
 *
 * ```ts
 * export const ArrowKeysRtlLight = inTheme('light', inDirection('rtl', arrowKeys));
 * export const ArrowKeysRtlDark = inTheme('dark', inDirection('rtl', arrowKeys));
 * ```
 */
export function inDirection<TArgs extends Args>(
  direction: KpziDirection,
  story: StoryObj<TArgs>,
): StoryObj<TArgs> {
  const annotations = story as StoryAnnotations<ReactRenderer, TArgs>;
  const directed: StoryAnnotations<ReactRenderer, TArgs> = {
    ...annotations,
    globals: { ...annotations.globals, kpziDirection: direction },
    play: async (context) => {
      await context.step(
        `Lays out ${direction === 'rtl' ? 'right-to-left' : 'left-to-right'}`,
        async () => {
          await expect(getComputedStyle(context.canvasElement).direction).toBe(direction);
        },
      );
      await annotations.play?.(context);
    },
  };
  return directed as StoryObj<TArgs>;
}
