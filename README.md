# Nourish & Move

Daily nutrition and movement tracker

Experience:
- Replace the home-page placeholder with a working, responsive tracking app.
- Add a role switcher so the same sample account can be viewed as a dietitian or a client.
- Dietitian view: client overview, daily completion summaries, and an assignment editor for meals and exercises.
- Client view: today's meal and movement checklist with completion toggles and a daily progress summary. The client cannot edit the dietitian's assigned data—assigned meals and exercises are read-only for the client, with completion toggles only; editing assignments is exclusive to the dietitian.
- Keep sample data and interactions in local React state backed by shared state so dietitian updates reflect immediately in the client view, and both views are testable without sign-in or setup. Include a reset demo data button.

Technical details:
- Build a responsive layout with semantic design tokens.
- Keep mock assignments and local completion state in frontend state; no backend or persistence is included.
- Include a visual daily completion progress indicator.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fe3dd6d8-98a4-4b39-adaa-45220df027ba).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
