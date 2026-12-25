# Data table contract

Part of [Iteration 10](https://github.com/maikel-bakker/kpz-design-system/issues/249). The table decision is tracked in [#250](https://github.com/maikel-bakker/kpz-design-system/issues/250), and the component work is tracked in [#252](https://github.com/maikel-bakker/kpz-design-system/issues/252).

## Markup and ownership

- Use data tables for records people compare across columns. The application renders a native `<table>` with a caption, scoped header cells and a stable key for each row. The HTML/CSS layer provides the table styling. The Web Component enhances the application's markup with sorting controls, selection, status announcements and overflow handling. This preserves native table navigation and the normal Tab order of links, buttons and checkboxes. [WAI-ARIA Table Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/)
- The application owns data, ordering, paging and link destinations. It can render the table on the server and replace rows when a request completes. The component emits requests for sort, selection and page changes. React uses the Web Component through the standard adapter.
- Use one density initially. Use a list for small sets of records with only a few facts or a card collection for browse-first content. An editable grid and virtualised rows need separate keyboard and assistive-technology contracts.

## Sorting and row actions

- Place a native button in each sortable column header. The application supplies the applied column and direction. Put `aria-sort` on that header alone and announce the new order after the application applies it. Keep focus on the sort button during the update. [WAI-ARIA Sortable Table Example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)
- Put the primary link in the identifying cell. Use a named menu button for additional row actions. The row itself has no click action.
- A checkbox activates row selection. Name each checkbox using the row label, such as “Select order 1042”. The header checkbox changes the enabled rows on the current page and indicates a mixed state when only some are selected. Keep selection keyed by record so reordering does not change the selected records. The application may retain selections on other pages. The header checkbox and its name reflect the current page, and the bulk-action count reflects the selection supplied by the application.

## Overflow, paging and states

- Scroll the table inside its own region. Give the scroll region a name and a Tab stop when its contents overflow. Keep the first column pinned to the inline start and the header visible in the scrolling view. Verify that pinned cells do not obscure focused controls. Align numeric values to the inline end.
- Use a separate `kpzi-pagination` in the table footer. The application supplies result count, page size and current page. The component reports requests and exposes a named navigation region, the visible range, previous and next controls, and a page-size control. Keep the footer, bulk actions and other surrounding content outside the horizontal scroll area so they reflow at 320 CSS px. [WCAG 2.2 Reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
- Show localisable text for loading, empty results and errors. Mark the results busy during updates. Expose sorting, selected count and page updates through polite announcements after the new state is available.

## Acceptance evidence

- Demonstrate the same native table in the HTML/CSS layer and the Web Component, with realistic records in light, dark, LTR and RTL.
- Verify keyboard sorting, selection with disabled rows, mixed state, retained selections across paging, keyboard access to overflowing content, and focus visibility around pinned cells.
- Verify request and response behavior with an app-owned data source. The sort announcement, page range and selected count must describe the applied state.
- Review native table navigation and announcements with assistive technology. Check pagination reflow and narrow scroll access, including RTL.

## Resolved decisions

- **2026-12-23** Keep a native app-rendered table and a separate paginator. The application owns sorted and paged data, and the table enhances the visible records. [#250](https://github.com/maikel-bakker/kpz-design-system/issues/250)
