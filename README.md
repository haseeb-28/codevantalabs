# CodeVanta Labs website

The public website for CodeVanta Labs, a software development company. It presents the company’s services, project case studies, technology stack, and four-step development process. Prospective clients can submit an inquiry or contact the company by email, phone, or WhatsApp.

## Services

- Custom software and full-stack web development
- Mobile app development
- AI and machine learning
- Data analytics and business intelligence
- Digital marketing

## Technology stack

- JavaScript, JSX, and CSS
- Next.js 16 App Router and React 19
- Tailwind CSS v4 and PostCSS
- Framer Motion for interface animations
- Three.js, React Three Fiber, and Drei for the WebGL hero, with a 2D canvas fallback
- Fontsource for self-hosted fonts

## Run it

Requires Node.js 20.9 or newer and npm. Clone or download the repository and run these commands from the project root:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The site starts without environment variables.

To build and serve the production site:

```bash
npm run build
npm start
```

Run `npm run lint` to check the application source with ESLint and Next.js Core Web Vitals rules.

## What's where

```text
.
├── app/
│   ├── api/
│   │   └── contact/
│   │       └── route.js
│   ├── globals.css
│   ├── icon.png
│   ├── layout.js
│   └── page.js
├── components/
│   ├── AboutSection.jsx
│   ├── AiHighlight.jsx
│   ├── Contact.jsx
│   ├── ContactForm.jsx
│   ├── Footer.jsx
│   ├── hero/
│   │   ├── HeroCanvas2D.jsx
│   │   ├── HeroCanvas3D.jsx
│   │   └── HeroSection.jsx
│   ├── motion/
│   │   ├── MagneticButton.jsx
│   │   ├── MotionProvider.jsx
│   │   └── Navbar.jsx
│   ├── Icon.jsx
│   ├── Logo.jsx
│   ├── Process.jsx
│   ├── ProjectPreview.jsx
│   ├── Projects.jsx
│   ├── SectionHeading.jsx
│   ├── Services.jsx
│   ├── TechStack.jsx
│   ├── TiltCard.jsx
│   └── TrustSections.jsx
├── lib/
│   ├── contact.js
│   ├── content.js
│   ├── site.js
│   └── webgl.js
├── public/
│   └── logo-emblem.webp
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package-lock.json
├── package.json
├── postcss.config.mjs
└── README.md
```

- `app/` contains the homepage, shared layout, global styles, favicon, and optional inquiry API.
- `components/` contains the homepage sections, shared UI, and hero scenes.
- `lib/` contains site settings, page content, inquiry helpers, and WebGL detection.
- `public/` serves static assets, including the logo emblem.

| File | Role |
| --- | --- |
| `app/layout.js` | Sets the site's fonts, metadata, and theme colour. |
| `app/page.js` | Orders the homepage sections. |
| `app/globals.css` | Defines Tailwind theme tokens and styles for buttons, fields, and panels. |
| `app/icon.png` | Provides the favicon generated from the logo. |
| `app/api/contact/route.js` | Handles optional server-side delivery through Resend. |
| `components/motion/Navbar.jsx` | Renders the contact bar, sticky navigation, and mobile menu. |
| `components/AboutSection.jsx` | Presents the company overview, capabilities, and delivery process. |
| `components/AiHighlight.jsx` | Presents the AI, analytics, and application offerings. |
| `components/TrustSections.jsx` | Renders the client strip, delivery pillars, review links, and testimonials. |
| `components/hero/HeroSection.jsx` | Renders the headline and calls to action and switches between the 3D scene and 2D fallback. |
| `components/hero/HeroCanvas3D.jsx` | Renders a pointer-reactive wireframe icosahedron and particle field. |
| `components/hero/HeroCanvas2D.jsx` | Draws the matching constellation in 2D, with a static frame for reduced motion. |
| `components/Services.jsx` | Displays service cards in a responsive grid. |
| `components/Projects.jsx` | Renders category and technology filters, the “Show all” control, and case-study dialogs. |
| `components/ProjectPreview.jsx` | Draws illustrated browser, phone, and desktop mockups. |
| `components/TiltCard.jsx` | Adds cursor-following 3D tilt and a soft lighting effect. |
| `components/TechStack.jsx` | Displays technologies in a draggable 3D ring. |
| `components/Process.jsx` | Shows the four-step workflow with a scroll-linked progress line. |
| `components/Contact.jsx` | Displays direct email, phone, and WhatsApp links. |
| `components/ContactForm.jsx` | Validates inquiries and submits them to Formspree. |
| `components/Footer.jsx`, `Logo.jsx`, `Icon.jsx`, `SectionHeading.jsx` | Render the footer, logo, icons, and section headings. |
| `lib/site.js` | Stores contact details, social links, and navigation. |
| `lib/content.js` | Stores homepage copy, client proof slots, services, projects, technologies, and process stages. |
| `lib/contact.js` | Defines inquiry options, including custom budgets, validation, and a `mailto:` builder. |
| `lib/webgl.js` | Checks for WebGL support. |
| `.env.example` | Lists environment variables for the optional Resend endpoint. |
| `eslint.config.mjs` | Enables Next.js Core Web Vitals lint rules. |
| `package.json` and `package-lock.json` | Define npm scripts and dependencies and record resolved dependency versions. |
| `next.config.mjs`, `postcss.config.mjs`, `jsconfig.json` | Configure Next.js, Tailwind's PostCSS plugin, and the `@/` import alias. |

Most text changes happen in `lib/content.js` and `lib/site.js`.

## Projects

Projects live in `lib/content.js` (`projects`). Each one has a `kind`:

- `product` or `client`: work you have shipped. `client` adds a "Client project" badge and the `client` name in the case study.
- `concept`: a sample build that shows what a practice can deliver. It gets a "Concept" badge and a note in the case study. Switch it to `client` or `product` once you have shipped something like it.

Every card shows an illustrated interface drawn in `components/ProjectPreview.jsx`. To use real material instead:

1. Put files in `public/projects/` (e.g. `agriguard.png`, `agriguard.mp4`).
2. On the project, set `image: '/projects/agriguard.png'` to replace the illustration, and/or `video: '/projects/agriguard.mp4'` to play a demo in the case study.

Keep videos short and compressed (under ~10 MB, H.264 MP4) so the page stays fast.

## Contact form

The homepage form validates the visitor's name, email, service choice, and project details and checks a hidden bot-trap field. It sends valid inquiries directly to Formspree and displays “Inquiry sent” on success or an error if the request fails.

### Optional Resend endpoint

The repository also provides `POST /api/contact` for server-side delivery. The route validates inquiries, checks a hidden bot-trap field, and applies a best-effort rate limit. When configured, it sends email to `thecodevantalabs@gmail.com` by default and uses the visitor's address as the reply-to. The homepage form uses Formspree independently of this endpoint.

To configure the endpoint, create a [Resend](https://resend.com) account, verify a sending domain, and copy `.env.example` to `.env.local` or set the variables on your host:

```dotenv
RESEND_API_KEY=re_...
CONTACT_FROM_EMAIL="CodeVanta Labs <hello@yourdomain.com>"
CONTACT_TO_EMAIL=thecodevantalabs@gmail.com
```

The route returns `delivered: false` when Resend is unconfigured or delivery fails. A client using the route can use the helper in `lib/contact.js` to open the visitor's email app with a prefilled inquiry.

## 3D scene and fallbacks

- The hero displays its headline immediately and initializes the 2D canvas in the browser.
- If the browser supports WebGL and the visitor has not asked for reduced motion, the 3D scene loads in the background and fades in once its first frame is ready.
- If WebGL is missing or the 3D scene throws, the 2D scene stays.
- The 3D scene stops rendering when the hero scrolls out of view, lowers pixel density on slow devices (drei `PerformanceMonitor`), and uses fewer particles on phones and low-core machines.
- Reduced motion keeps the 2D hero static, pauses the technology ring's automatic rotation, and disables card tilt. The ring's navigation buttons still work.

## Before launch

- **TODO:** Verify that Formspree forwards inquiries to the address shown on the site, `thecodevantalabs@gmail.com`.

- **TODO:** Confirm the Facebook URL in `lib/site.js`. Instagram already points to @codevantalabs.
- **TODO:** Add the verified Propex AI `liveUrl` in `lib/content.js`.
- **TODO:** Add approved client logos, independent review links, and attributed testimonials to `homepage.trust` in `lib/content.js`.
- **TODO:** Replace `public/logo-emblem.webp` with a high-resolution transparent PNG or WebP of the logo. The current file was cut from the promo reel.
- **TODO:** Add an Open Graph image (`app/opengraph-image.png`, 1200x630) for link previews.

## Deploy

The site deploys to Vercel with no configuration: import the repository and deploy. Add the Resend variables if you use the optional endpoint. Any Node.js host that runs `npm run build && npm start` also works. The contact API route needs a server, so a purely static export is not supported.
