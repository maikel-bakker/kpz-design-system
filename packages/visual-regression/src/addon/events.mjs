export const ADDON_ID = 'storybook-visual-regression';
export const PANEL_ID = `${ADDON_ID}/panel`;
export const PAGE_ID = `${ADDON_ID}/page`;
export const SIDEBAR_ID = `${ADDON_ID}/sidebar`;
export const PAGE_URL = '/visual-regression/';

/** Browser to server: send the state of a story. Payload: `{ storyId }`. */
export const REQUEST_STATE = `${ADDON_ID}/request-state`;
/** Browser to server: capture and compare a story. Payload: `{ storyId }`. */
export const RUN = `${ADDON_ID}/run`;
/** Browser to server: accept a story, or one variant of it. Payload: `{ storyId, variant? }`. */
export const ACCEPT = `${ADDON_ID}/accept`;
/** Server to browser: the state of a story. Payload: `StoryState` (see service.mjs). */
export const STATE = `${ADDON_ID}/state`;

/** Browser to server: send the overview of all stories. No payload. */
export const REQUEST_OVERVIEW = `${ADDON_ID}/request-overview`;
/** Browser to server: capture and compare every story. No payload. */
export const RUN_ALL = `${ADDON_ID}/run-all`;
/** Browser to server: accept everything the overview lists. No payload. */
export const ACCEPT_ALL = `${ADDON_ID}/accept-all`;
/** Server to browser: the overview, also after every run and accept. Payload: `Overview`. */
export const OVERVIEW = `${ADDON_ID}/overview`;
/** Server to browser: how far a run of every story is. Payload: `Progress`. */
export const PROGRESS = `${ADDON_ID}/progress`;
