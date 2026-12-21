import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import { KpziSheetObject } from './kpzi-sheet.object';

const meta: Meta = { title: 'Components/Sheet/Interaction tests', tags: ['!autodocs'] };
export default meta;
type Story = StoryObj;
const openAndClose: Story = {
  render: () => (
    <>
      <button className="kpzi-button kpzi-button--tertiary" id="open">
        Open sheet
      </button>
      <kpzi-sheet headline="Share" label="Share" open={false}>
        <button>Copy link</button>
      </kpzi-sheet>
    </>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const sheet = KpziSheetObject.get(canvasElement, 'Copy link', { user: userEvent });
    const opener = canvasElement.querySelector<HTMLButtonElement>('#open')!;
    await userEvent.click(opener);
    sheet.host.open = true;
    await expect(sheet.isOpen).toBe(true);
    await sheet.pressEscape();
    await waitFor(() => expect(sheet.isOpen).toBe(false));
  },
};
export const OpenCloseLight = inTheme('light', openAndClose);
export const OpenCloseDark = inTheme('dark', openAndClose);
