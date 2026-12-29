import React from 'react';
import { AddonPanel } from 'storybook/internal/components';
import { Route } from 'storybook/internal/router';
import { addons, types } from 'storybook/manager-api';
import { ADDON_ID, PAGE_ID, PAGE_URL, PANEL_ID, SIDEBAR_ID } from './events.mjs';
import { OverviewLink, OverviewPage } from './overview';
import { VisualPanel } from './panel';

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Visual',
    render: ({ active }) => (
      <AddonPanel active={active ?? false}>{active ? <VisualPanel /> : <></>}</AddonPanel>
    ),
  });
  addons.add(PAGE_ID, {
    type: types.experimental_PAGE,
    title: 'Visual regression',
    url: PAGE_URL,
    render: () => (
      <Route path={PAGE_URL} startsWith>
        <OverviewPage />
      </Route>
    ),
  });
  addons.add(SIDEBAR_ID, {
    type: types.experimental_TEST_PROVIDER,
    render: () => <OverviewLink />,
  });
});
