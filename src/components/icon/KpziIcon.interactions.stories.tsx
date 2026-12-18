import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';
import { arrowBackIcon } from '../../icons/arrow-back';
import '../../icons/check-circle';
import '../../icons/search';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziIconObject } from './kpzi-icon.object';
import { registerIcon } from './registry';

/**
 * Interaction tests for `<kpzi-icon>`. Each behaviour is exported once per theme (`inTheme`). All
 * queries go through `KpziIconObject`. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Icon/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

// ---- Sizes ----

const sizes: Story = {
  render: () => (
    <div className="sb-row">
      <kpzi-icon name="search" size="sm"></kpzi-icon>
      <kpzi-icon name="check-circle"></kpzi-icon>
      <kpzi-icon name="arrow-back" size="lg"></kpzi-icon>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const sm = await KpziIconObject.find(canvasElement, 'search');
    const md = await KpziIconObject.find(canvasElement, 'check-circle');
    const lg = await KpziIconObject.find(canvasElement, 'arrow-back');
    await step('Draws registered icons', async () => {
      for (const icon of [sm, md, lg]) await expect(icon.isDrawn).toBe(true);
    });
    await step('Sizes come from the icon tokens: 18, 24 (default) and 36px', async () => {
      await expect(sm.renderedSize).toEqual({ width: 18, height: 18 });
      await expect(md.size).toBe('md');
      await expect(md.renderedSize).toEqual({ width: 24, height: 24 });
      await expect(lg.renderedSize).toEqual({ width: 36, height: 36 });
    });
  },
};

export const SizesLight = inTheme('light', sizes);
export const SizesDark = inTheme('dark', sizes);

// ---- Accessible name ----

const accessibleName: Story = {
  render: () => (
    <p style={{ display: 'flex', alignItems: 'center', gap: 'var(--kpzi-space-2)' }}>
      <kpzi-icon name="check-circle" label="Verified"></kpzi-icon>
      <span>
        <kpzi-icon name="search" size="sm"></kpzi-icon> Search results
      </span>
    </p>
  ),
  play: async ({ canvasElement, step }) => {
    const labelled = await KpziIconObject.find(canvasElement, 'check-circle');
    const decorative = await KpziIconObject.find(canvasElement, 'search');
    await step('Without a label, an icon is decorative and hidden', async () => {
      await expect(decorative.isDecorative).toBe(true);
      await expect(decorative.role).toBeNull();
      await expect(decorative.accessibleName).toBe('');
    });
    await step('With a label, an icon is an image with that name', async () => {
      await expect(labelled.isDecorative).toBe(false);
      await expect(labelled.role).toBe('img');
      await expect(labelled.accessibleName).toBe('Verified');
    });
  },
};

export const AccessibleNameLight = inTheme('light', accessibleName);
export const AccessibleNameDark = inTheme('dark', accessibleName);

// ---- Colour ----

const colour: Story = {
  render: () => (
    <p style={{ color: 'var(--kpzi-color-danger)' }}>
      <kpzi-icon name="search"></kpzi-icon>
    </p>
  ),
  play: async ({ canvasElement, step }) => {
    const icon = await KpziIconObject.find(canvasElement, 'search');
    await step('The glyph is filled with currentColor, the text colour around it', async () => {
      await expect(icon.fill).toBe(icon.contextColor);
    });
  },
};

export const ColourLight = inTheme('light', colour);
export const ColourDark = inTheme('dark', colour);

// ---- Right-to-left ----

const rightToLeft: Story = {
  render: () => (
    <div className="sb-column">
      <div dir="ltr">
        <kpzi-icon name="arrow-back"></kpzi-icon>
      </div>
      <div dir="rtl" className="sb-row">
        <kpzi-icon name="arrow-back" label="Back"></kpzi-icon>
        <kpzi-icon name="search"></kpzi-icon>
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const [ltrBack, rtlBack] = KpziIconObject.all(canvasElement).filter(
      (icon) => icon.name === 'arrow-back',
    );
    const rtlSearch = await KpziIconObject.find(canvasElement, 'search');
    await step('Directional icons are marked by the registry', async () => {
      await expect(arrowBackIcon.mirror).toBe(true);
      await expect(rtlBack.isDirectional).toBe(true);
      await expect(rtlSearch.isDirectional).toBe(false);
    });
    await step('Left-to-right, a directional icon is drawn as designed', async () => {
      await expect(ltrBack.isMirrored).toBe(false);
    });
    await step('Right-to-left, a directional icon flips', async () => {
      await expect(rtlBack.isMirrored).toBe(true);
    });
    await step('Right-to-left, other icons do not flip', async () => {
      await expect(rtlSearch.isMirrored).toBe(false);
    });
  },
};

export const RightToLeftLight = inTheme('light', rightToLeft);
export const RightToLeftDark = inTheme('dark', rightToLeft);

// ---- Late registration ----

/** An icon whose name is unique per render, so it is never registered before the test runs. */
function LateIcon() {
  const [name] = useState(() => `late-${crypto.randomUUID()}`);
  return <kpzi-icon name={name} label="Late icon"></kpzi-icon>;
}

const lateRegistration: Story = {
  render: () => <LateIcon />,
  play: async ({ canvasElement, step }) => {
    const icon = await KpziIconObject.find(canvasElement, /^late-/);
    await step('An unregistered name draws nothing', async () => {
      await expect(icon.isDrawn).toBe(false);
    });
    await step('The icon draws once its module registers it', async () => {
      registerIcon(icon.name, { path: arrowBackIcon.path });
      await waitFor(() => expect(icon.isDrawn).toBe(true));
    });
  },
};

export const LateRegistrationLight = inTheme('light', lateRegistration);
export const LateRegistrationDark = inTheme('dark', lateRegistration);
