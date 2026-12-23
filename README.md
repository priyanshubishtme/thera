# Thera

Thera is a self-help website for adults 18+ who go blank on stage, hesitate to ask questions, or replay conversations. It is self-help practice, not therapy or medical care.

## Status

All build phases are in the repo:

1. Foundation: tooling, tokens, local fonts, header, help sheet, routing, age gate, guarded storage.
2. Designed screens: home, intro, story player, private writing, practice ladder.
3. Missing screens: exercises, why it works, done and ratings, settings, about, privacy, errors.
4. Evidence and surveys: records E1-E8, searchable Sources page, SVG survey charts, build validation.
5. Visual layer: dawn hero, night scenes, glow trail, lazy particle brain, editorial pages, transitions.
6. Hardening: accessibility tests, offline service worker, strict headers, flow tests.

## Commands

```bash
npm install
npm run dev                # local dev server (use -- --host 127.0.0.1)
npm run typecheck          # TypeScript checks
npm test                   # Vitest + React Testing Library
npm run build:preview      # preview build: allows unchecked evidence records
npm run build              # production build: fails while used evidence is unchecked
npm run validate:evidence  # production evidence gate (same check as build)
npm run preview            # serve the built site locally
```

### Evidence gate

Every evidence record starts as `unchecked`. Only a person who has opened the study may set `status: 'checked'` and fill in `dateChecked` and `reviewer` in `src/content/evidence.ts`. E8 has no study (`no-study`).

`npm run build` fails when a record used on screen is still `unchecked`, or when a reference is missing, a checked record lacks a URL/reviewer/date, or an id is duplicated. Use `npm run build:preview` while the records are still unchecked.

## Privacy and safety rules

- No accounts, backend, database, analytics or third-party requests. All writing stays on the device.
- Private writing, ticking and ratings use `localStorage` keys starting with `mt:v1:`. Only `src/lib/storage.ts` touches `localStorage`, and every call is guarded.
- A Help button is on every screen, including the age gate and error fallback. It shows Tele-MANAS numbers `14416` and `1-800-891-4416` as `tel:` links and text, plus 112 for immediate danger.
- Under-18 choice saves nothing and shows the help numbers.
- "Delete all my data" removes every `mt:v1:` key after in-page confirmation.
- If storage is blocked, the site still works and says so.

## Structure

```
src/
  app/          routes, layout, age gate, error boundary, page transitions
  components/   Header, HelpSheet, Button, Chart, EditorialHeader, fallbacks
  content/      copy.en.ts (strings), paths, stories, exercises, ladders,
                evidence, surveys
  lib/          storage, settings, progress, webgl, visibility hook
  visuals/      DawnHero, NightScene, SceneIllustration, ParticleBrain, GlowTrail
  screens/      one file per screen
  assets/       local fonts, narration script
public/         sw.js, _headers, _redirects, favicon
scripts/        validate-evidence.mjs, narration script support
tests/          unit, flow, accessibility and validation tests
```

## Deploy

The site is static. Build with `npm run build:preview` (or `npm run build` after all evidence records are checked) and publish `dist/`.

- **Vercel:** import the repository. `vercel.json` sets SPA rewrites and the strict Content-Security-Policy and security headers.
- **Netlify / Cloudflare Pages:** build command `npm run build:preview`, publish directory `dist`. `public/_redirects` provides SPA fallback and `public/_headers` provides the same CSP and headers.
- The service worker (`/sw.js`) precaches the app shell and same-origin assets for offline use, including the help sheet after the first load.
- No environment variables or secrets are needed.

## Before public launch (human tasks)

These items remain outstanding and require human review or participation. See [the launch review checklist](docs/launch-review.md) for the handoff and acceptance steps.

- A qualified psychologist reviews stories, exercises, ladders and help wording.
- A person opens every study and survey link and matches every number, then marks records `checked` with name and date.
- Legal advice on India's data rules and age checks. The 18+ choice is not legal compliance.
- Test with 8-10 adult students (not anyone in crisis), then ask after a week if they practised and would return.
- Narration: the included audio is computer-generated. A person should listen to all scenes and replace unsuitable clips with recordings from `src/assets/captions/story-script.en.md`; see the launch review checklist. Sound is off by default and captions remain available if audio fails.
