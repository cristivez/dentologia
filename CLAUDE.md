# Dentologia

Dental clinic site, dentologia.ro (Câmpulung). A favour for friends and family: the owner is non-technical and decides content; report in plain English.
Knowledge: `~/Desktop/Developer/brain/wiki/web.md` §4 "dentologia" and "How these differ" (read first).

## Commands

- Dev: `npm run dev` (port 3001)
- Checks: `npx tsc --noEmit`, `npx eslint .`, `npm run test:unit`, `npm test`
- Deploy: `npm run deploy` (live site; no CI safety net)
- Preview: `npm run preview`

## Hard rules for this repo

- Deploy only with `npm run deploy`; bare `wrangler deploy` 404s every `[slug]` page.
- All site text is Romanian; every change works on mobile and desktop.
- Prices come from `src/data/services.ts`, hours from `SCHEDULE`; never hardcode them in copy.
- No invented testimonials.
- Run the full local gate before any deploy; `main` is production.
