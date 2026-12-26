# Thera

Thera is a self-help website for adults 18+ who go blank on stage, hesitate to ask questions, or replay conversations. It is self-help practice, not therapy or medical care.

## Review this preview

Start with the [professional review checklist](docs/professional-review.md) and [QA log and survey sources](docs/redesign-qa.md).

| Page | What to try |
| --- | --- |
| /search | Find a story, exercise, activity, lesson or research record. Bookmark a result and use Back to return to the filtered list. |
| /lessons | Listen to any of nine lessons, watch a silent film or read and try a response. |
| /journal | Write a private entry, search past reflections and compare seven or 30 days of self-selected feelings and habits. |
| /community | Join the local review diary with a separate consent step. Use fictional entries. See [diary safeguards](docs/diaries.md). |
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

Each lesson has a page at `/lessons/:slug`. **Listen** requests audio playback on entry. **Read and try** opens the same page quietly. Switching voices resets that lesson to its beginning. Starting another recording pauses the previous one. Narration includes the scene, explanation, takeaway, question and two choices. Choosing an answer during a narrated lesson plays its feedback. Readers can request feedback audio separately. Pause and resume a response without losing your place. **Watch film** starts muted with captions. Each lesson now has eight to eleven shots. Each spoken sentence maps to the corresponding part of the edit in both voices. Select a thumbnail below the player to revisit an event, its turning point or the decision. The matching choice is highlighted while it is read aloud. The illustrated notes in the film provide fictional examples and are separate from the verbatim subtitles. The player has a seek bar, five-second jumps, speed, voice, captions and fullscreen controls. If the main MP3 fails, captions continue on a timer and **Retry audio** is available.

Each lesson includes a three-step exercise that opens on the same page and pauses playback. On a phone, use **Go to the question and exercise** to skip the reading. Use the optional practice field to try a sentence in your own words. It clears when you leave the lesson. History records guided practice without storing written answers. After the last step, open the related story. Each story also links back to its three lessons.

The browser reads MP3 files in `public/audio/lessons`. To regenerate them offline, install `piper-tts==1.9.2` and `imageio-ffmpeg==0.8.2` in a separate Python environment. Download the Piper voices [Lessac medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium) and [Ryan medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ryan/medium) including each ONNX JSON file. Run `python scripts/render-lessons.py MODEL_DIRECTORY` from the project root. Review the resulting MP3s and timing file together before committing. Keep models outside the repository.

**History** is in the desktop home navigation, mobile menu and lesson library. Its timeline groups the latest event of each kind per activity per day. It keeps up to 60 entries. Selecting **Keep this history on this browser** saves the current list and future entries until turned off. Entries contain only activity type, resource ID and timestamp. Clearing the list leaves notes, check-ins, temporary resume positions and the separate recently opened lessons list alone. Use Settings to clear local app data. Community posts have a separate removal control.

## Commands

Use Node with built-in `node:sqlite` support (tested with Node 26.15) and Microsoft Edge for browser tests. Run the local review server on loopback only.

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5198 --strictPort
npm run test:browser       # separate terminal, leave the server running
npm run test:diary         # isolated in-memory server on port 5204
npm run typecheck          # TypeScript checks
npm test                   # Vitest + React Testing Library
npm run build:preview      # preview build: allows unchecked evidence records
npm run build              # production build: fails while used evidence is unchecked
npm run validate:evidence  # production evidence gate (same check as build)
npm run preview            # serve the built site locally
python scripts/assemble-stories.py  # join existing approved clips (imageio-ffmpeg required)
python scripts/check-narration.py   # check 60 tracks for levels, decoding and timing
python scripts/check-films.py       # decode films and check shot timing and movement
python scripts/render-films.py --stills  # regenerate chapter sheets from bundled MP4s
```

### Evidence gate

Every evidence record starts as `unchecked`. Only a person who has opened the study may set `status: 'checked'` and fill in `dateChecked` and `reviewer` in `src/content/evidence.ts`. E8 has no study (`no-study`).

`npm run build` fails when a record used on screen is still `unchecked`, or when a reference is missing, a checked record lacks a URL/reviewer/date, or an id is duplicated. Use `npm run build:preview` while the records are still unchecked.

## Privacy and safety rules

- No account or analytics. Private writing stays in this browser. The optional community diary uses a local SQLite server and a browser cookie. Private entries cannot be shared from the journal.
- Saved writing, bookmarks, dated check-ins, practice ladder ticks, ratings, settings and age confirmation use `localStorage` keys starting with `mt:v1:`. Only `src/lib/storage.ts` touches `localStorage`, and every call is guarded.
- **Write without saving** keeps a draft only on that writing screen. Searches, filters and recent lessons stay in memory. Saving a dated rating is optional. History displays up to 14 days per path and allows individual deletion.
- Each journey keeps its last activity, story position, voice, exercise ticks, calming activities, timer position and optional plan in tab memory. Switching activities preserves this state with playback and timers paused. Reloading or deleting data clears all temporary progress. The visit cache contains no private notes.
- A Help button is on every screen, including the age gate and error fallback. It shows Tele-MANAS numbers `14416` and `1-800-891-4416` as `tel:` links and text, plus 112 for immediate danger.
- Under-18 choice saves nothing and shows the help numbers.
- **Clear browser data** removes every `mt:v1:` key after confirmation. For shared posts and reactions use **Remove my community data** in Community diary before clearing cookies.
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

## Release boundary

Use `npm run build:preview` followed by `npm run preview -- --host 127.0.0.1` for local review. Keep the preview private. The production command is `npm run build` and requires human evidence sign-off. See [launch review](docs/launch-review.md).

The built `dist/` folder contains the frontend and local media. A static host cannot run the community API. The Vite development and preview servers provide the API on loopback for review only. Do not expose Vite or the review database to the internet. The service worker skips API traffic and partial media requests. No external voice service, account or API secret is needed.

### Story narration

Sound starts off unless enabled in Settings. Press **Play** to start; the speaker icon controls narration. Choose a male or female voice from the labelled selector. Switching voice pauses at the same story position; press Play to continue. Opening Help or hiding the tab pauses the story and the breathing timer. Resume manually when ready.

Three story films and nine lesson films use locally bundled H.264 footage. See [film sources](docs/film-sources.md) for individual credits. Reduced motion and video errors use a sequence of stills from the same edit, updated at each cut. Each chapter of the three main stories contains two shots. The 12-second examples on Why sample the beginning, difficulty and response. Subtitles appear inside the player.

To rebuild from licensed footage, place each source in a separate directory using its numeric source key from the credits and an MP4 extension. Run `python scripts/render-films.py SOURCE_DIRECTORY` with imageio-ffmpeg installed. The script uses the story timeline and the female lesson cue sheet as the editing clock. After timing changes, rerender the films before testing both voices. The renderer also makes the posters, WebP sheets and `src/content/filmCuts.ts`. Review the result visually. The automated check catches identical middle frames and prolonged stills but cannot judge narrative continuity.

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
