export const ADDON_ID = 'storybook-visual-regression';
export const PANEL_ID = `${ADDON_ID}/panel`;

/** Tab to server: send the state of a story. Payload: `{ storyId }`. */
export const REQUEST_STATE = `${ADDON_ID}/request-state`;
/** Tab to server: capture and compare a story. Payload: `{ storyId }`. */
export const RUN = `${ADDON_ID}/run`;
/** Tab to server: accept a story, or one variant of it. Payload: `{ storyId, variant? }`. */
export const ACCEPT = `${ADDON_ID}/accept`;
/** Server to tab: the state of a story. Payload: `StoryState` (see service.mjs). */
export const STATE = `${ADDON_ID}/state`;
