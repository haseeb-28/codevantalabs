# Repository baseline

Static audit of the CodeVanta Labs marketing site. Priorities reflect launch impact. External destinations, provider settings, and browser behavior were not tested. The audit did not submit inquiries.

## P0 · Capture the production build baseline

- [ ] Run `npm run build` in an environment with Node.js 20.9+ and npm. The command was attempted in this workspace, but PowerShell could not resolve `npm`. WSL was also inaccessible. There was no existing `.next/` output to inspect.
- [ ] Record build warnings and route sizes. All values below are **unmeasured**. For the API and favicon, record response bytes separately from any server bundle size, since neither route loads hydration JavaScript on its own.

| Route | Source | Build warnings or size |
| --- | --- | --- |
| `/` | `app/page.jsx` | Build output and route JS unavailable |
| `POST /api/contact` | `app/api/contact/route.js` | Server artifact and response size unavailable |
| `/icon.png` | `app/icon.png` | Generated response size unavailable |

- [ ] Measure first-paint JS for `/` with a cold-cache production browser trace. Report transfer bytes and decoded bytes, using the timestamp of the browser’s First Paint marker as the cutoff. Record any JS requests still in flight then and distinguish the later hero and WebGL chunks from the initial route scripts. The hero and the WebGL scene use separate dynamic imports, but their timing and sizes cannot be determined from the source.

## P1 · Verify destinations and correct contact expectations

- [ ] Replace the Propex AI demo destination. It points back to the marketing site.
- [ ] Confirm Formspree delivers to `thecodevantalabs@gmail.com`. The form displays that address, but the actual recipient is configured outside the repo. Verify the Facebook profile and other external destinations separately.
- [ ] Resolve the contradictory contact documentation. The current README correctly describes the Formspree submission and separate Resend endpoint. `.env.example:1–2` and `app/api/contact/route.js:57` still imply that the form uses the endpoint and automatically opens a mail client. The homepage does neither. The route returns `delivered: false` and no current caller uses the mailto builder.

### Project live URL inventory

All 15 assignments are in `lib/content.js`. Both card layouts read the value in `components/Projects.jsx:109,136`. The dialog uses it for the live-site link and CTA styling at lines 219–226. Null entries suppress the live link and do not contain placeholder URLs.

| Project | Line | Value or status |
| --- | ---: | --- |
| Propex AI | 142 | `https://codevanta-labs.vercel.app` · self-link, also flagged in `README.md:166` |
| Mobile Repair POS | 165 | `null` |
| Agriguard | 187 | `null` |
| SpendWise AI | 204 | `https://spendwise-ai-mu.vercel.app` · external destination unverified |
| SentimentAI | 226 | `null` |
| Pulse Analytics | 244 | `null` |
| ShopLift | 262 | `null` |
| CareSlot | 280 | `null` |
| InvoiceLens | 298 | `null` |
| HelpDesk Copilot | 316 | `null` |
| PlanBridge | 334 | `null` |
| DineDash | 352 | `null` |
| RouteWatch | 370 | `null` |
| Fitness Tracker | 383 | `null` |
| Random Quote Generator | 399 | `null` |

### Social and contact inventory

| Value | Definition and references | Status |
| --- | --- | --- |
| `https://www.linkedin.com/in/codevanta-labs-755a6a44b` | `lib/site.js:12`, rendered by `components/Footer.jsx:28–32` | External, ownership unverified |
| `https://www.instagram.com/codevantalabs` | `lib/site.js:13`, footer, handle repeated in `README.md:165` | Handle matches |
| `https://www.facebook.com/profile.php?id=61596270297538` | `lib/site.js:14`, footer, verification TODO in `README.md:165` | External, ownership unverified |
| `https://www.tiktok.com/@codevantalabs` | `lib/site.js:15`, footer | External, ownership unverified |
| `thecodevantalabs@gmail.com` | `lib/site.js:7`, email link and visible text in `components/Contact.jsx:25–27`, form note in `components/ContactForm.jsx:173`, unused builder in `lib/contact.js:75`, fallback recipient in `app/api/contact/route.js:55`, `.env.example:6–7`, `README.md:141,148,163` | Literal values match. `CONTACT_TO_EMAIL` can override the Resend recipient. Formspree routing is unverified. |
| `+92 3265889969` and `tel:+923265889969` | `lib/site.js:8–9`, `components/Contact.jsx:34–36` | Display and dialing digits match |
| `https://wa.me/923265889969` | `lib/site.js:10`, `components/Contact.jsx:42–44` | Digits match the phone value. Account unverified. |
| `hello@yourdomain.com` | `.env.example:4`, `README.md:147`. `app/api/contact/route.js:54` reads `CONTACT_FROM_EMAIL`. | Intentional example sender. The template leaves the actual variable empty. |
| `you@company.com` | `components/ContactForm.jsx` email input | Intentional visitor input placeholder |
| `https://formspree.io/f/xqppwlyw` | `components/ContactForm.jsx:57` | Active inquiry endpoint. No recipient is specified in source. |
| Visitor email | Form input, payload and success copy in `components/ContactForm.jsx`. Separately, `app/api/contact/route.js` reads the submitted email and uses it as Resend reply-to. `lib/contact.js` validates and formats it. | User-supplied, so there is no fixed value to compare. |

## P1 · Restore predictable keyboard focus and readable controls

- [ ] Preserve focus when the project grid changes. Category and technology filters are native buttons with `aria-pressed` and respond to Tab and Enter/Space. A technology selection can remount a focused flagship tag by switching card types. Clearing a technology filter and choosing “Show all” removes the activated button outright. Set a deliberate focus destination and announce category result changes. The existing polite live region only provides results for the technology filter. See `components/Projects.jsx:40–47,252–315`.
- [ ] Verify dialog initial focus, dismissal and the contact CTA using a keyboard. The named native dialog uses `showModal()`, with a labeled close button and native modal focus containment and Escape behavior. The source relies on the browser for initial focus and return focus. For a long case study, consider focusing its heading on open. When the CTA dismisses the dialog and jumps to Contact, move focus to the destination so keyboard users can continue there. See `components/Projects.jsx:148–188,218–229`.
- [ ] Improve tech-ring access. Its labeled previous/next buttons already provide keyboard access without a drag. Auto-rotation pauses on pointer hover or drag and respects reduced motion, but continues while the controls have keyboard focus. There is no pause control or announcement of the newly frontmost item. All technology names and descriptions are present in the list. See `components/TechStack.jsx:11–24,43–65,75–109`.
- [ ] Increase text contrast where needed. Static sRGB calculations give white against the primary button’s cyan gradient endpoint `#0891b2` about **3.68:1**, below **4.5:1** for normal text. Check actual glyph positions across the gradient, including the flagship badge. Contact links use the same cyan on hover, about **3.68:1** on white and **3.46:1** on canvas. Field placeholder text at 75% opacity composites to approximately `#7f8896` on `#eef2f7`, about **3.17:1**. The standard steel secondary text on the same well background is about **5.31:1**. See `app/globals.css:8–16,190–191,271–272,338–355` and `components/Contact.jsx:25,34`.
- [ ] Preserve focus after inquiry success and mobile-menu dismissal. Form success replaces the focused submit button with a status panel and does not set focus. Escape can close the mobile menu while a link inside it has focus, without returning focus to the toggle. See `components/ContactForm.jsx:73–101` and `components/Navbar.jsx:57–65,107–145`.

## P2 · Improve accessible names, media alternatives, and motion

- [ ] Add project context to repeated “Live site” links so they make sense outside their cards. Case-study buttons already include the project name in visually hidden text. The close and ring icon buttons already have accessible names. See `components/Projects.jsx:15–25,80–87`.
- [ ] Add meaningful media descriptions when project media is supplied. No current image element is missing an `alt` attribute. Logo and fallback emblem images are decorative, illustrated previews have a named image role, and uploaded screenshots get a generic project-title alt. Add a way to describe what a screenshot shows. The optional video markup has no caption track or transcript; add those when a demo includes meaningful audio, and describe any essential visual information. See `components/Logo.jsx:5–13`, `components/FallbackBackground.jsx:101–106`, `components/ProjectPreview.jsx:863–885`, and `components/Projects.jsx:186–190`.
- [ ] Check motion changes while the page is open. Switching on reduced motion after 3D is active does not explicitly reset the hero mode. The process line also runs through a scroll-linked spring without a reduced-motion branch. See `components/Hero.jsx:27–64` and `components/Process.jsx:8–26`.

## P2 · Correct and verify README claims

- [ ] Describe illustrated project previews as the default in `README.md:128`. All current entries use them, and `components/ProjectPreview.jsx:866–873` uses a screenshot whenever `project.image` is set.

- [ ] Qualify the reduced-motion claim in `README.md:159`. The documented headline entrance, ring auto-rotation, emblem float and tilt behavior describes loading with the preference enabled. It does not describe the already-mounted WebGL scene when the OS preference changes. Explicit arrow controls still turn the ring instantly with reduced motion enabled.
- [ ] Verify the claim in `README.md:167` that the emblem came from a promo reel. Source files establish its path and current use, but cannot verify the origin of the asset.
- [ ] Qualify the deployment wording in `README.md:172`. The source supports the documented Node.js build/start commands and requires a server runtime for the POST route. Successful Vercel or Node.js deployment could not be verified without a build. The current Formspree/Resend explanation is accurate and should be retained.

## P3 · Review unused code and dependencies

- [ ] Remove or repurpose unused `buildMailto` in `lib/contact.js:72–75`. No application code calls it. The contact email link is built independently.
- [ ] Decide whether the separate Resend route is supported. There is no in-repo caller, but it is a reachable endpoint and external callers cannot be ruled out. Keep its budget validation and formatting intact if retained. The current homepage shows no budget input and discards budget validation errors before submitting to Formspree.
- [ ] Remove the unused `edit` icon entry in `components/Icon.jsx:50` and leftover radio-input chip selectors and comment in `app/globals.css:204,227–238`. Current chips are native buttons with `aria-pressed`.
- [ ] No unused component files or direct dependencies found in the source import/config audit. Every component is reachable via static or dynamic imports. Next.js, React and React DOM support the framework runtime, while Tailwind, its PostCSS plugin, Fontsource, Framer Motion, Three.js, React Three Fiber and Drei all have source or configuration references. Bundle-level usage and tree shaking remain unmeasured.
