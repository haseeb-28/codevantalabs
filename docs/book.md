# Selected Work book

## Add a featured project

Edit the project entry in `lib/content.js`. Set `featured: true` on a published `product` or `client` entry. The book uses portfolio order and adds one spread per featured entry. The cover adds its own scroll segment.

- Supply the project's title, summary, key points, and stack in the existing fields. Add any missing technology classifications to `techKinds`.
- To show a screenshot, place it under `public/` and set `image` to its root-relative URL. Otherwise, set `preview` to a supported illustration in `components/ProjectPreview.jsx`.
- Set `caption` to override the plate caption. Illustrations default to “Sample data.” Screenshots have no default caption.

The case-study button opens the Projects dialog. The grid and filters use the same portfolio data independently of the featured selection.

## Tune the motion

Edit `lib/bookMotion.js`. `bookPoses` sets the normalized timing and values for the rest, lift, mid, overshoot, and settle poses. Keep the pose times in ascending order and place `liftHoldUntil` between the lift and mid times.

- `turnFraction` controls how much of a scroll segment turns the leaf. The rest of the segment is a reading pause. `scrollSvhPerTurn` sets the scroll distance.
- `bezier` eases each leaf's normalized progress. `arc` adds depth and rise after the lift.
- `cover.slideAt` and `cover.slideX` control when the closed book moves into the open spread position. `cover.boardAt` and `cover.liningAt` time the board and paper lining reveals.
- `reveal`, `lighting`, `ribbon`, and `stack` tune the supporting effects. `snap` controls the settle duration and scroll idle fallback.

Run `node --test tests/project-book.test.mjs`, `npm run lint`, and `npm run build` after changing the timing.

## Verification

Lighthouse 12.8.2 audited the full home page on a local production build with the default mobile preset.

| Build | Mobile performance |
| --- | ---: |
| Before the hardcover | 53 |
| Hardcover with the 1024px cutoff, two runs | 49, 47 |
| Hardcover with the 1280px cutoff | 53 |

The 47-point run crossed the five-point regression threshold. Keep the desktop cutoff at 1280px. The mobile layout was stacked in all three builds, so the score variation does not isolate the effect of the cutoff.

Chrome verification covered the stack at 1024px, the cover and open book at 1280px and 1440px, Tab and arrow navigation, accessibility-tree reading order, reduced motion, and the no-JavaScript layout.

## Limits

- The stacked layout appears below 1280px, with reduced motion, without CSS 3D support, or with JavaScript disabled. The case-study dialog requires JavaScript.
- Desktop keyboard use starts by tabbing to the book. The left and right arrows move between the cover and spreads. Tab reaches the current spread's controls and the skip link. The polite live region announces the project once it is readable.
- The book preloads the incoming screenshot at the start of a turn when an entry has an `image`. The current featured projects use illustrations, so they have no screenshot to preload. A fast jump on a slow connection can reach a newly added screenshot before its download completes.
- Very short desktop viewports can require scrolling inside a text page. The page body remains keyboard-focusable.
