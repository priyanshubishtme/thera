# Thera

Thera is a self-help website for adults 18+ who go blank on stage, hesitate to ask questions, or replay conversations. It is self-help practice, not therapy or medical care.

## Review this preview

Start with the [professional review checklist](docs/professional-review.md) and [QA log and survey sources](docs/redesign-qa.md).

| Page | What to try |
| --- | --- |
| /search | Find a story, exercise, activity, lesson or research record. Bookmark a result and use Back to return to the filtered list. |
| /lessons | Listen to any of nine lessons, watch a silent film or read and try a response. |
| /history | Filter the session history, resume a story, revisit a lesson or inspect check-ins. |
| /surveys | Search 11 charts by topic, place or year. Inspect participation separately from outcomes. |

## Using Thera

This is a preview pending evidence and professional review. Choose **Stage Freeze**, **Hesitant to Ask** or **Overthinking** on the home page. Each path supports a full journey or direct entry into any activity.

1. Listen to or read a narrated film (36–38 seconds at the default 1×). Choose Auto, Soft or Bright to change picture lighting. Adjust speech separately under Playback speed. Subtitles appear inside the picture. Open **Jump to a scene** to select a timestamp. The ending offers a written example and a link to private reflection. The example is separate from the narrated captions.
2. Optionally write a private reflection. Someone else using the same browser can see saved writing.
3. Choose **Little time** for two quick steps, **No speaking** for quiet practice or **Full practice** for the original exercise. Each version remembers its own ticks within the visit. Summary shows the selected version. Tick steps at your own pace. Open or edit a note from the exercise and use **Return to exercise** to keep your place. A progress bar shows the steps you have tried. The optional two-minute breathing timer has pause, resume and reset controls. Try a colour garden, a guided attention pause, River patterns, Sort a thought or Reflection cards. The links explain the research behind each idea and its limits.
4. Pick a practice ladder step. **Make this my next step** carries one intention through to Summary in this tab. **I did this** records a completed step on this device when browser storage is available. Completing a planned step clears that intention.
5. Watch a 12-second silent example in Why, compare two responses and read the explanation and its limits, then continue to **Summary**. Ratings are optional. Selecting a new starting rating clears the previous ending rating for that path.

The step bar links directly to Story, Write, Exercise, Practice, Why and Summary. The highlighted item is your location, not a score. **Overview** shows all five activities, a visual difficulty meter and optional check-in questions and the most recently visited activity. **Watch the story** restarts temporary progress from the overview. **Go to exercise** opens the activity. **Resume** continues it.

**Home** shows the most recently visited unfinished path above the three journey cards. **Back** restores scroll position and follows the route you took, including skips and visits to Settings or Sources. On a direct link with no previous page in Thera, Back uses the preceding step or home. **Help** is available throughout.

## Lesson narration and session history

Each lesson has a page at `/lessons/:slug`. **Listen** requests audio playback on entry. **Read and try** opens the same page quietly. Switching voices resets that lesson to its beginning. Starting another recording pauses the previous one. Narration includes the scene, explanation, takeaway, question and two choices. Choosing an answer during a narrated lesson plays its feedback. Readers can request feedback audio separately. **Watch film** plays an 18-second silent edit.

The browser reads MP3 files in `public/audio/lessons`. To regenerate them offline, install `piper-tts==1.9.2` and `imageio-ffmpeg==0.8.2` in a separate Python environment. Download the Piper voices [Lessac medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium) and [Ryan medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ryan/medium) including each ONNX JSON file. Run `python scripts/render-lessons.py MODEL_DIRECTORY` from the project root. Review the resulting MP3s and timing file together before committing. Keep models outside the repository.

**History** is in the desktop home navigation, mobile menu and lesson library. Its timeline groups the latest event of each kind per activity per day. It keeps up to 60 entries. Selecting **Keep this history on this browser** saves the current list and future entries until turned off. Entries contain only activity type, resource ID and timestamp. Clearing the list leaves notes, check-ins, temporary resume positions and the separate recently opened lessons list alone. Use Settings to clear all app data.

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
python scripts/assemble-stories.py  # join existing approved clips (imageio-ffmpeg required)
python scripts/check-narration.py   # decode complete tracks and verify durations
```

### Evidence gate

Every evidence record starts as `unchecked`. Only a person who has opened the study may set `status: 'checked'` and fill in `dateChecked` and `reviewer` in `src/content/evidence.ts`. E8 has no study (`no-study`).

`npm run build` fails when a record used on screen is still `unchecked`, or when a reference is missing, a checked record lacks a URL/reviewer/date, or an id is duplicated. Use `npm run build:preview` while the records are still unchecked.

## Privacy and safety rules

- No accounts, backend, database, analytics or third-party requests. All writing stays on the device.
- Saved writing, bookmarks, dated check-ins, practice ladder ticks, ratings, settings and age confirmation use `localStorage` keys starting with `mt:v1:`. Only `src/lib/storage.ts` touches `localStorage`, and every call is guarded.
- **Write without saving** keeps a draft only on that writing screen. Searches, filters and recent lessons stay in memory. Saving a dated rating is optional. History displays up to 14 days per path and allows individual deletion.
- Each journey keeps its last activity, story position, voice, exercise ticks, calming activities, timer position and optional plan in tab memory. Switching activities preserves this state with playback and timers paused. Reloading or deleting data clears all temporary progress. The visit cache contains no private notes.
- A Help button is on every screen, including the age gate and error fallback. It shows Tele-MANAS numbers `14416` and `1-800-891-4416` as `tel:` links and text, plus 112 for immediate danger.
- Under-18 choice saves nothing and shows the help numbers.
- "Delete all my data" removes every `mt:v1:` key after in-page confirmation.
- If storage is blocked, the site still works and says so.

## Structure

```
src/
  app/          routes, layout, age gate, error boundary, route focus and scrolling
  components/   Header, HelpSheet, Button, Chart, EditorialHeader, fallbacks
  content/      copy.en.ts (strings), paths, stories, exercises, ladders,
                evidence, surveys
  lib/          storage, settings, progress, webgl, visibility hook
  visuals/      DawnHero and SceneIllustration; legacy visual experiments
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

### Story narration

Sound starts off unless enabled in Settings. Press **Play** to start; **Sound off/on** controls narration. Choose a male or female voice from the labelled selector. Switching voice pauses at the same story position; press Play to continue. Opening Help or hiding the tab pauses the story and the breathing timer. Resume manually when ready.

Three story films and nine lesson films use locally bundled H.264 footage. See [film sources](docs/film-sources.md) for individual credits. Each film has a static poster for reduced motion and video failures. Subtitles appear inside the frame.

- One same-origin MP3 covers the whole story. A shared timeline keeps both voices and captions aligned, with short pauses between moments and crossfades between shots.
- Familiar Play/Pause, replay, previous/next chapter, full-story seek and captions controls replace the timing options. Each caption remains within the original 22-second maximum (currently 6–7 seconds).
- Media time drives the story. If audio fails, a caption timer takes over and Retry audio is available. Captions are always visible while muted or after an audio failure.
- Six complete tracks are assembled from the existing 36 approved clips. The original story tracks are unchanged. New lesson audio was rendered locally. Regenerate the tracks and timeline together with the script above after any clip replacement.

The six complete tracks and all 36 source clips are bundled under `public/audio/{male,female}/` and played from the same origin. Visitors make no voice-service requests. Each source clip corresponds to a caption in `src/assets/captions/story-script.en.md` and must finish within 22 seconds.

The voices were generated locally using an authorized voice sample, with altered pitch and speech delivery. The original recording and generation tools are not included in the repository. Voice transformation does not guarantee anonymity. Before publishing replacement narration, review every clip for accuracy, clarity and pacing, and check playback and fallback on target devices.

## Before public launch (human tasks)

These items remain outstanding and require human review or participation. See [the launch review checklist](docs/launch-review.md) for the handoff and acceptance steps.

- A qualified psychologist reviews stories, exercises, ladders and help wording.
- A person opens every study and survey link and matches every number, then marks records `checked` with name and date.
- Legal advice on India's data rules and age checks. The 18+ choice is not legal compliance.
- Test with 8-10 adult students (not anyone in crisis), then ask after a week if they practised and would return.
- Narration: the included audio is computer-generated. A person should listen to all scenes and replace unsuitable clips with recordings from `src/assets/captions/story-script.en.md`; see the launch review checklist. Sound is off by default and captions remain available if audio fails.
