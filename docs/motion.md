# Motion audit

Shared timing lives in `lib/motion.js`. The default entrance lasts 0.6 seconds, uses `[0.22, 1, 0.36, 1]` easing, and travels 24px. Staggered items are spaced by 0.08 seconds. Desktop pointer effects require a fine pointer, hover support, and a viewport at least 768px wide.

Costs are estimates. Cheap effects use a few transforms or opacity changes. Medium effects track scroll, measure layout, redraw SVG strokes, or composite a larger area. Heavy work renders WebGL or blurs a large backdrop.

GSAP ScrollTrigger tracks the page progress bar, hero scrub, process timeline, and project parallax through `lib/scroll.js`. `components/SmoothScroll.jsx` connects Lenis to the same GSAP clock for desktop wheel scrolling and Back to Top. Narrow screens, touch devices, and reduced-motion users keep native scrolling. Fragment links use the existing CSS offset for the sticky header.

Homepage headings and card entrances use a shared one-time 20% viewport threshold. Card delays are capped at 320 ms. The AI and contact orbs translate vertically inside clipped layers on desktop, and project preview tilt moves a fixed gradient layer with transforms. These pointer and parallax effects are disabled on touch, narrow viewports, and reduced motion.

## Header, navigation, and hero

| Effect and location | Trigger | Cost | Mobile | Reduced motion |
| --- | --- | --- | --- | --- |
| Anchor scrolling, `app/globals.css` | Follow a fragment link | Cheap | Smooth, with an offset equal to the sticky header height | Instant |
| Header slide and fade, `Navbar.jsx` and `globals.css` | Initial render | Cheap | Runs once | Header appears immediately |
| Header glass and border, `Navbar.jsx` | Scroll from 40px to 96px | Medium | Same scroll range | Tint and border respond to scroll |
| Active navigation underline, `Navbar.jsx` | Active homepage section changes | Cheap | Desktop navigation is replaced by the drawer | Indicator changes immediately |
| Scroll-progress bar, `Navbar.jsx` | Scroll position | Cheap | Scales from left | Hidden |
| Drawer entrance and link stagger, `Navbar.jsx` | Open mobile navigation | Medium | Slides down and reveals links in order | Opens immediately |
| Hero title masks, description, and CTA stagger, `HeroSection.jsx` and `globals.css` | Initial render | Cheap | Runs once with content visible in server HTML | Final content appears immediately |
| Hero button magnet, `MagneticButton.jsx` | Move a mouse over a CTA | Cheap | Off for touch and widths below 768px | Off |
| Hero button sheen, `globals.css` | Hover a CTA with a mouse | Cheap | Off for touch and widths below 768px | Off |
| Hero pointer glow, `HeroSection.jsx` | Move a mouse over the hero | Medium | Off for touch and widths below 768px | Off |
| Hero copy rise and fade, background scale, `HeroSection.jsx` | Scroll past the hero | Medium | Off for touch and widths below 768px | Off |
| Three-shot image reel, `HeroSection.jsx` and `globals.css` | Hero is in view | Medium | Runs while the hero is in view | Static opening image |
| WebGL handoff, `HeroSection.jsx` and `HeroCanvas3D.jsx` | WebGL scene becomes ready | Heavy setup, cheap opacity handoff | Renders while the hero is in view when WebGL is supported | Static 2D fallback |
| Logo rotation, `Logo.jsx` and `globals.css` | Hover the logo | Cheap | Off for touch and widths below 768px | Off |

## Homepage sections

| Effect and location | Trigger | Cost | Mobile | Reduced motion |
| --- | --- | --- | --- | --- |
| Eyebrow fade, masked title rise, and accent rule, `SectionHeading.jsx` | Heading enters the viewport | Cheap | One-time reveal | All content and the rule appear immediately |
| Capability card stagger, `AboutSection.jsx` | Cards enter the viewport | Cheap | Runs once | Cards appear immediately |
| Capability icon stroke draw and vertical rule, `AboutSection.jsx` | Capability enters the viewport | Medium | Runs once | Final icon and rule |
| Timeline progress, `Process.jsx` | Scroll through the step list | Cheap | Vertical fill | Full line shown |
| Timeline dot and card activation, `Process.jsx` and `globals.css` | Step crosses viewport center | Cheap | Same states and lift | Current and completed states update without motion |
| Service card fade and scale, `Services.jsx` | Card enters the viewport | Cheap | Runs once | Cards appear immediately |
| Service spotlight, border highlight, icon lift, and tag stagger, `Services.jsx` and `globals.css` | Hover and move over a service card | Medium | Off for touch and widths below 768px | Motion off |
| Alternating pillar entrances, `TrustSections.jsx` | Why Choose Us card enters view | Cheap | One-time reveal inside the section bounds | Final cards shown |
| Pillar lift and rotating border, `globals.css` | Hover a Why Choose Us card | Cheap | Off for touch and widths below 768px | Off |
| AI network pulses, `AiHighlight.jsx` and `globals.css` | Network SVG enters the viewport | Medium | Runs only while the SVG is visible | Static nodes and lines |
| AI feature reveal and icon pop, `AiHighlight.jsx` | Feature enters view | Cheap | Runs once | Final content shown |
| Project filter indicator, `Projects.jsx` | Select a category | Cheap | Slides inside the chip row | Updates immediately |
| Project row entrances, exits, and reordering, `Projects.jsx` | Row enters view or results change | Medium | Runs on navigation and filtering | Immediate state and order |
| Project preview parallax, `Projects.jsx` | Scroll near a preview | Medium | No scroll tracker for touch or widths below 768px | No tracker or movement |
| Technology tag lift and matching-card highlight, `Projects.jsx` and `globals.css` | Mouse hovers a project tag | Cheap | No hover motion | No hover motion |
| Case-study dialog scale and fade, `Projects.jsx` and `globals.css` | Open or dismiss a dialog | Cheap animation, heavy backdrop blur | Same short animation and native modal behavior | Opens and closes immediately |
| Tech ring entrance, `TechStack.jsx` | Ring enters the viewport | Cheap | One-time reveal | Final ring shown |
| Tech ring rotation, `TechStack.jsx` | Ring in view, drag, or arrow activation | Medium | Continuous in view, with manual controls taking priority | Direct drag and instant arrow steps |
| Contact field underline and label lift, `globals.css` | Focus a form control | Cheap | Works with touch and keyboard | Underline appears immediately and label stays still |
| Sending spinner, `ContactForm.jsx` and `globals.css` | Submit valid inquiry | Cheap | Up to three turns per request | Static sending indicator |
| Success check stroke draw, `ContactForm.jsx` | Formspree reports success | Cheap | Runs once | Completed checkmark shown |
| Error shake, `ContactForm.jsx` | Submission validation or request error | Cheap | Short button shake and existing field focus | No shake |
| Direct contact card lift and icon nudge, `Contact.jsx` and `globals.css` | Hover a contact card | Cheap | Off for touch and widths below 768px | Off |
| Footer column reveal, `Footer.jsx` and `Reveal.jsx` | Column enters view | Cheap | Staggers with the same tokens | Links appear immediately |
| Footer underline, `globals.css` | Hover or keyboard-focus a text link | Cheap | Hover follows device capabilities | Focus underline appears immediately |
| Back-to-top entrance and arrow, `BackToTop.jsx` | Scroll beyond 600px | Cheap | Same threshold | Button appears immediately |
| Back-to-top scroll, `BackToTop.jsx` | Activate the button | Cheap | Smooth scroll | Instant |
| Buttons and project action arrows, `globals.css` | Hover or activate an action | Cheap | Hover motion off for touch and widths below 768px | No animated transition |

## Inner pages and audit changes

### Interaction principles

| Where | Principles applied |
| --- | --- |
| Primary actions and project filters | **Squash and stretch**, **snappy timing**. A pointer press compresses the surface vertically and widens it slightly. It recovers in 180 ms. The selected filter indicator settles in 240 ms and selection remains visible through `aria-pressed` and styling. |
| Project dialog | **Pose to pose**, **staging the focus**, **slow in, slow out**. The backdrop dims the page while the dialog moves through entry, overshoot, and rest poses. Entry takes 240 ms and exit takes 180 ms. Escape and focus return use the existing dialog behavior. |
| Direct contact icons and Back to Top arrow | **Anticipation**, **moving in arcs**, **secondary action**, **follow-through**. The contact icon winds back, follows a short arc and settles while the card lifts. The Back to Top arrow dips, rises, and settles as the button appears. |
| Contact form | **Exaggerated feedback**. The success badge expands and settles in 240 ms as the check draws. Errors use a single 280 ms shake with diminishing travel. Success and error messages remain visible with motion reduced. |

Micro-interaction durations and easing live in `lib/motion.js`. The contact icon arc runs only with a fine pointer and hover support at 768px or wider. Reduced motion removes these effects and preserves their final states.

| Effect and location | Trigger | Cost | Mobile | Reduced motion |
| --- | --- | --- | --- | --- |
| Reusable heading and content Reveal, `app/privacy/page.jsx` and `app/not-found.jsx` | Content enters the viewport | Cheap | Same one-time reveal | Final content appears immediately |

- Removed the route-wide opacity fade. Inner page content now uses Reveal alone. The shared header and footer keep their existing behavior.
- Replaced late Latin font swaps in headings and body copy with preloaded, optional copies of the same local fonts. This addresses the startup text shift previously observed in the header and hero.
- Stopped project preview scroll tracking on touch devices, narrow viewports, and reduced motion. Desktop tracking now attaches only near the viewport.
- The previous Services tilt and continuous canvas motion remain retired. The image reel is the hero's continuous background effect.
- The privacy page has four sections and the 404 page has one content block. Neither crosses the more-than-four-section threshold for a sticky table of contents.

## Verification

- Local browser checks passed at 375px, 768px, and 1440px for keyboard focus, fragment navigation, header offset, reduced-motion final states, and horizontal overflow.
- Homepage startup CLS measured 0 at all three widths. The earlier audit recorded a desktop startup shift of about 0.004 in header and hero text.
- Lighthouse was unavailable in the workspace. No mobile Lighthouse score comparison was recorded.
