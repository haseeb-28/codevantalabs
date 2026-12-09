<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project Rules: codevanta-labs

## Tech Stack
- **Language:** Strict JavaScript (`.js` / `.jsx`). Never generate TypeScript (`.ts` / `.tsx`) or type annotations.
- **Framework:** Next.js 16 (App Router) and React 19.
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss";` and `@theme` in CSS; do not create `tailwind.config.js`).
- **Fonts:** Self-hosted via Fontsource imports in `app/layout.js`.
- **UI Motion:** Framer Motion (`motion/react`).
- **3D / WebGL:** Three.js, React Three Fiber (`@react-three/fiber`), and Drei (`@react-three/drei`).

## Architecture & Animation Rules
- **MCP Usage:** Always query `motion` for Framer Motion patterns, `threejs-resources` for R3F/Drei/shader snippets, `threejs-devtools` to inspect live scenes, and `context7` for Next.js 16 / Tailwind v4 conventions.
- **Client Boundaries:** Isolate all Framer Motion and React Three Fiber `<Canvas>` components inside `"use client"` components. Keep App Router `page.js` and `layout.js` as Server Components whenever possible.
- **WebGL Fallback & Accessibility:** Every 3D WebGL scene must include a lightweight 2D `<canvas>` fallback that renders automatically if WebGL context creation fails or `prefers-reduced-motion: reduce` is active.
- **Performance:** Use `LazyMotion` with `domAnimation` for UI transitions and dispose of Three.js geometries, materials, and textures on unmount.
