# Thera

Thera is a self-help website for adults 18+ who go blank on stage, hesitate to ask questions, or replay conversations. It is self-help practice, not therapy or medical care.

## Status

- Phase 1 — Foundation: repo, tooling, tokens, local fonts, layout, header, help sheet, routing, age gate, storage layer.
- Phase 2 to 6 — Screens, evidence, visuals and hardening: next.

## Commands

```bash
npm install
npm run dev        # local dev server at http://127.0.0.1:5173
npm run typecheck  # TypeScript checks
npm test           # Vitest + React Testing Library
npm run build      # type check and static build into dist/
npm run preview    # serve the built site locally
```

## Structure

```
src/
  app/          routes, layout, age gate, error boundary
  components/   Header, HelpSheet, Button, Footer
  content/      copy.en.ts (all user-facing strings), paths.ts
  lib/          storage.ts (only module that touches localStorage), settings.ts
  screens/      one file per screen
  assets/fonts/ locally bundled fonts
tests/          unit and flow tests
```

## Privacy rules

- No accounts, backend, database, analytics or third-party requests.
- Private writing stays in `localStorage` under keys starting with `mt:v1:`.
- If storage is blocked, the site still works and says so.

## Deploy

Static site. Deploy `dist/` to Vercel, Netlify or Cloudflare Pages. Full deploy and security-header instructions are added in Phase 6.

## Before public launch

See the master brief, section 13: expert review, link checks, legal advice and user tests.
