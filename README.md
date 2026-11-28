# Nourish & Move

Daily nutrition and movement tracker.

## Features

- Role switcher so the same sample account can be viewed as a dietitian or a client.
- Dietitian view: client overview, daily completion summaries, and an assignment editor for meals and exercises.
- Client view: today's meal and movement checklist with completion toggles and a daily progress summary. Assigned meals and exercises are read-only for the client; only the dietitian edits assignments.
- Sample data and interactions live in shared client-side React state, so dietitian updates show immediately in the client view. Both views work without sign-in or setup. A reset button restores the demo data.
- Responsive layout with semantic design tokens and a visual daily completion indicator.
- Installable PWA with offline support: manifest and icons in `public/`, service worker in `public/sw.js` (network-first pages, cached assets).

## Stack

- [TanStack Start](https://tanstack.com/start) with server-side rendering
- React 19, TypeScript, Vite 8
- Tailwind CSS 4 and shadcn/ui components
- Deployed on Vercel via [nitro](https://nitro.build)

## Development

Requires Node.js 22 and npm.

```sh
npm install
npm run dev        # http://localhost:8080
npm test           # vitest
npm run lint
npm run build      # writes .vercel/output
```

## Deploy

The project builds for Vercel out of the box. Import the repository in Vercel, set Framework Preset to **Other**, leave Build Command as `npm run build` and Output Directory empty, and set the Node.js version to 22.x.
