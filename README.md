# Nourish & Move

Daily nutrition and movement tracker.

## Features

- Demo sign-in for a dietitian and two sample clients. Switch accounts by signing out.
- Dietitian view: publish meal and movement schedules that happen once, daily, or on selected weekdays. Preview the first seven days and make revisions from a future date. Review weekly completion and client notes.
- Client view: activate a demo subscription, see today's plan and in-app reminders, and mark items done or skipped with optional notes.
- Light and dark mode follow the system setting until you choose a preference. The browser remembers your choice.
- Installable PWA with offline support: manifest and icons in `public/`, service worker in `public/sw.js` (network-first pages, cached assets).

Accounts, plans, and check-ins are sample data held in memory. Refreshing or using **Reset demo** clears them. Sign-in and subscription activation are simulated, and reminders appear inside the app.

## Learning Redux

Start with `src/lib/store.ts`. It defines a single Redux Toolkit slice for accounts, plans, and check-ins. Follow `saveCheckIn` from the client dashboard, where a button dispatches it, to the slice reducer, where it saves the change. The dietitian dashboard reads the same data through `useAppSelector`. The unpublished plan draft and form inputs use React state until they are saved.

## Stack

- [TanStack Start](https://tanstack.com/start) in SPA mode (client-side rendering, file-based routing)
- React 19, TypeScript, Vite 8
- Redux Toolkit and React Redux
- Tailwind CSS 4 and shadcn/ui components
- Deployed on Vercel as static files (see `vercel.json`)
- Backend: separate Spring Boot + PostgreSQL API (in progress)

## Development

Requires Node.js 22 and npm.

```sh
npm install
npm run dev        # http://localhost:8080
npm test           # vitest
npm run lint
npm run build      # writes dist/client (static site)
```

## Deploy

Import the repository in Vercel and deploy. `vercel.json` already sets the build command, the `dist/client` output directory, the SPA fallback rewrite to `index.html`, and cache headers, so no dashboard settings are needed.
