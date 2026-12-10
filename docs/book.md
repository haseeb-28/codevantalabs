# Projects books

The preview and the opt-in library share `components/book/BookStage.jsx`. `buildSpreads.js` decides which projects each mode includes. The grid is rendered on the server. CSS chooses the visible surface on first paint, then React mounts only that surface after hydration.

## Add a project

Add an entry to `portfolioEntries` in `lib/content.js`. Give it a unique `id` and title, select a `kind` of `product`, `client`, or `concept`, and choose `groups` from `projectGroups`. Set `featured: true` on a published product or client project to include it in the preview. `FEATURED_LIMIT` in `lib/bookMotion.js` caps the preview at five projects in portfolio order. If no eligible entries are marked, the same limit applies to the first shipped projects. Draft and hidden entries stay out of both books and the grid.

- Fill the existing title, summary, key points, and stack fields. Add missing technology classifications to `techKinds`.
- Add a screenshot under `public/` and set `image` to its root-relative URL, or set `preview` to an illustration supported by `ProjectPreview`.
- Use `caption` to override the plate caption. Illustrations default to “Sample data.”
- Slugs are derived from titles. Keep project titles unique after slugification.

## Tune the motion

Edit `lib/bookMotion.js`. Keep pose times in ascending order and place `liftHoldUntil` between the lift and mid times. `turnFraction` controls the moving portion of a segment. `scrollSvhPerTurn` controls the distance per turn in both modes. The `library` settings control the FLIP, fade, and riffle.

The library loads when the preview enters view or a browse button receives pointer or keyboard focus. Its Contents, page numbers, category tabs, and technology index are generated from the published project list.

## Navigate the library

- Share a spread with `#project-<slug>` or the text page’s **Copy link to this page** button. A featured link opens its preview spread on compatible desktops. Other project links open the library with a fade. The library updates the hash as you turn, then restores the previous hash on close.
- Use arrow keys or Page Up and Page Down from the stage. Home and End jump to the ends. The bottom scrubber also supports these jumps with its arrow keys, Home, and End.
- Press `/` to focus search or `?` to show its shortcuts card. Enter selects the first match. Shift+Enter selects the preceding match. Escape clears the query first, then closes the library.
- A mouse or pen can peel or drag an outer bottom corner. Fine-pointer drags move one turn per page width. Touch uses the ordinary scroll gestures.
- Bookmark a project from its text page to mark it in Contents on subsequent visits in the same browser. When browser storage is blocked, the bookmark still works during the current visit.

## Known limits

- Below 1024px, with reduced motion, without 3D support, or with JavaScript disabled, the inline surface is the project grid. With scripts off, all projects appear together and category and technology filters use native radios and CSS. Case-study dialogs and deep-link routing require JavaScript. Browsers without CSS `:has()` can still read all static cards.
- If the motion preference changes while the library is open, its pages stack. Reduced-motion close uses a fade. If the inline source is outside the viewport when closing, the library fades and restores the original scroll and focus.
- Short book pages with long content can scroll internally. The book preloads the incoming screenshot when a turn starts, but rapid jumps on slow connections can still reach a screenshot before it loads.
- Safari uses explicit WebKit backface visibility and face depth offsets to keep the paper sides separate. The idle debounce covers browsers without reliable `scrollend`. This verification used Windows Chrome, so Safari rendering and timing remain unverified.

## Quality and sound

- Set the flags in `.env.local`, then restart development or rebuild production. Next.js inlines public flags at build time.

  ```dotenv
  NEXT_PUBLIC_BOOK_QUALITY=auto
  NEXT_PUBLIC_BOOK_CURL=false
  ```

- Quality accepts `auto`, `lite`, or `full`. Auto uses lite for Save-Data, at most 4 GB of reported memory, at most 4 reported logical processors, or a coarse primary pointer. Missing capability data alone does not select lite. The first three measured turns can drop a full session to lite above 20 ms per frame.
- Full mounts the reading light, riffles, ink reveals, the richer leaf poses, folio pulses, and the animated scroll hint. Pointer tilt and specular movement require a fine pointer. Lite uses rigid turns, fixed lighting and book detailing, and a static hint. Reduced motion uses the grid.
- `NEXT_PUBLIC_BOOK_CURL=true` enables the experimental curl in the full tier. The first rolling 30-frame window above 20 ms disables it for the tab session. Curled slices use inert artwork copies and draw any already loaded images from their original elements. Curl is off by default.
- To enable the optional **Sound** control, add the licensed file at `public/sfx/page.mp3` before rebuilding. The preference defaults to off and a gesture is required before a landing can play the clip.

In the opt-in headless Chrome test, curl averaged **53.9 ms across 30 frames** and switched itself off. The three-turn quality sample averaged **79.2 ms across 80 frames** for the opt-in build. Two default-build runs averaged **48.2–48.9 ms across 216 frames** each. All samples switched to lite. Whole-home mobile Lighthouse scored **51 before this change and 64 with the flag enabled**. The mobile run used the fallback layout and did not exercise curl, so it does not measure the cost of turning a curled page.

Run `node --test tests/project-book.test.mjs`, `npm run lint`, and `npm run build` after editing the data or turn timing.

## Whole-book verification

The pre-book reference is commit `8e0d52b`. Lighthouse 12.8.2 audited the whole production home page using the mobile preset.

| Metric | Pre-book | Verified build |
| --- | ---: | ---: |
| Mobile Lighthouse performance | 47 | 67 |
| Initial home-page JavaScript, raw | 1,022,888 B | 1,064,207 B |
| Initial home-page JavaScript, gzip | 333,182 B | 347,746 B |
| Lazy library JavaScript, gzip | — | 5,749 B |

Initial size counts the scripts referenced by the production HTML and gzips each separately. The lazy size is the extra script fetched in Chrome when the preview prefetched the library. The mobile audit exercises the grid, so use the desktop frame sample to assess page turning.

Chrome 158 used hardware graphics on an Intel Core i5-1335U with Iris Xe. At 1440×900, three controlled turns averaged **20.1 ms/frame in full** (49.8 fps, p95 33.4 ms) and **16.7 ms/frame in lite** (60.1 fps, p95 16.9 ms). These are animation-frame intervals from one browser and laptop. The richer poses, changing stack and shadow, folio pulse, and animated scroll hint now mount only in full. Curl stays off by default.

Chrome checks covered desktop exclusivity, the narrow, reduced-motion, and script-disabled grids, category and technology filters, each library dismissal path, deep links, search, both pointer controls, keyboard navigation, and nested case-study focus return. Accessibility checks inspected the browser tree, focus wrapping, inert background, and the live spread announcement.

The paper palette calculated to at least 4.64:1 for regular text and 3.68:1 for large titles against the modeled darkest paper shade. Paper button text calculated to 9.98:1 and its focus outline to 5.92:1. [WCAG 2.2 text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG 2.2 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

## Two-mode refactor measurements

Before the navigation controls were added, the two-mode production home page referenced 1,047,003 bytes of initial JavaScript, or 341,886 bytes when the referenced files were gzipped separately. Its predecessor referenced 1,041,095 bytes, or 338,909 bytes gzipped. Chrome requested one additional library chunk at prefetch time, measuring 6,340 bytes raw and 2,597 bytes gzipped.

The full home page scored 53 before and 53 after in local Lighthouse 12.8.2 mobile audits. The final audit recorded zero cumulative layout shift.
