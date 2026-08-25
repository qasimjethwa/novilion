# Novilion

- Novilion is a Next.js 14 App Router healthcare kiosk for patient intake and symptom triage.
- The main user flow is composed in `app/page.tsx` from `components/kiosk/KioskLayout.tsx` and `components/kiosk/TriageChat.tsx`.
- `KioskLayout` owns the client-side inactivity timer and privacy reset. Preserve the 60-second timeout behavior when changing kiosk interactions.
- `TriageChat` is currently a client-side presentation shell with sample messages. `app/api/triage/route.ts` is the server-only OpenAI triage endpoint.
- Shared triage types and starter prompts belong in `lib/ai/triage.ts`; kiosk session state belongs in `lib/store/useKioskStore.ts`.

## Development

- Install dependencies with `npm install`.
- Run the app with `npm run dev`.
- Run `npm run lint` after source changes and `npm run build` before considering a change complete.
- There are no automated tests configured; manually verify kiosk interaction, responsive layout, and the privacy reset when relevant.
- Use the `@/*` TypeScript alias for imports from the repository root.

## Conventions

- Use TypeScript and React function components. Add `'use client';` only to modules that need browser APIs, hooks, or client state.
- Follow the existing Tailwind-first styling in `app/globals.css` and component files. Reuse the configured `brand`, `healthcare`, `kiosk`, `touch`, and `shadow-kiosk` tokens.
- Use `lucide-react` for interface icons and keep kiosk controls at least 64px high for touch use.
- Keep component boundaries narrow: layout/session behavior in `KioskLayout`, conversation UI in `TriageChat`, server behavior in route handlers, and shared state in the Zustand store.
- Keep edits focused and preserve the existing public component and store APIs unless the feature requires a deliberate change.

## Safety and Privacy

- Treat all patient-entered content as sensitive health information: do not log, expose, or persist it unnecessarily.
- Keep `OPENAI_API_KEY` and other secrets server-only. Use `.env.example` as the environment variable reference; never commit a populated `.env` file.
- Any triage or emergency messaging must remain cautious and must not replace urgent medical care guidance.
- When changing session expiry, ensure client state is cleared and stale patient data cannot remain visible after inactivity.

## GitHub Pages

- Pushes to `main` build and deploy the static kiosk through `.github/workflows/deploy-pages.yml`.
- The site is published at `https://qasimjethwa.github.io/novilion/`
- GitHub Pages hosts only the frontend. It cannot run `app/api/triage/route.ts` or safely hold `OPENAI_API_KEY`; deploy that route to a server-capable host before connecting live AI triage.
- To connect the Pages frontend to the backend, add a repository variable named `NEXT_PUBLIC_TRIAGE_API_URL` with the Vercel endpoint, such as `https://your-project.vercel.app/api/triage`.
- On the Vercel project, set `TRIAGE_ALLOWED_ORIGIN` to `https://qasimjethwa.github.io` to allow the Pages frontend to call the API.