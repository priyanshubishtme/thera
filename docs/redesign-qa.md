# Thera UI and UX redesign and browser checks

## Implemented

- Consistent cream/teal page surfaces, including Story and Why. Illustrations retain their scene colours. A compact mobile menu provides the home page navigation; the journey bar and resource tabs provide standard links.
- Back follows actual in-app history, with a safe fallback for direct entries. Regression tests cover Home, skipped steps, resource tabs, Settings, resume and independent journey checkpoints.
- Clear destinations: Watch the story, Go to exercise, Continue to exercise, Choose a practice step, Explore the research, Finish and reflect, and Back to all journeys. Removed duplicate skip buttons leading to the same screen.
- Optional visual difficulty meter and two questions offering a relevant starting point. No diagnostic score. Answers to the two new questions are screen-local.
- Continuous live-action films using six locally bundled complete tracks (male/female for three paths), optional chapter lists, gentle scene crossfades and a beginning/middle/way-forward structure. Existing narration and captions are preserved; written closing examples remain separate from the speech.
- One gesture starts playback. Default sound remains off. Full-track progress, Play/Pause, replay, previous/next, voice selection and captions replace the old scene-timing controls. Hidden tabs and Help pause playback. Failed audio keeps the caption journey usable.
- Voice switching preserves position, including the zero-time media event emitted by browsers while loading a new source. Switching pauses deliberately.
- Writing instructions explain what to write, storage privacy and the optional nature of the note. Exercise progress is visible. Each activity, including writing, links to its evidence.
- Colour pause offers 12 recolourable petals, four labelled colours, undo and clear. Notice your surroundings offers three untimed prompts and restart. Both retain progress within the visit; neither scores the user.
- Why it works now contains a relevant scene, a three-step explanation, an interactive example, source records and limitations for only the chosen path.
- About, study records, survey charts and Privacy and limits share visible navigation. Eleven charts include search, publication year and location filters, fixed 0–100% axes, labelled values and expandable tables. Trial outcomes are explicitly distinguished from survey prevalence.
- Two university studies added for the new activities. They support the underlying ideas, not a claim that these exact digital activities have been validated. Evidence remains unchecked until human review.

- The player has speed controls, an artwork play button, an optional scene selector and fullscreen where supported. Focus the player group to use Space, left/right arrows or M. Subtitles overlay the picture. The chapter list starts collapsed.
- The preview bundle measured 377.04 kB JS and 47.32 kB CSS (117.92 and 11.30 kB gzip respectively). Audio, fonts and films are separate.

## Film playback, lesson sessions and history

Each main story has six narrated chapters and 12 shots. Each lesson has eight to eleven shots with three selectable chapters. The player maps each spoken line to the corresponding time range of the edit. This keeps both voices aligned while allowing different pauses. Auto picture mode dims after 19:00 and before 06:00 on the device clock. The late-night story uses the darker grade. Soft and Bright are manual overrides. See [individual footage credits](film-sources.md).

All 12 MP4 files, six complete stories and 54 lesson MP3 files decoded successfully. At each width, Edge opened nine dedicated lesson pages and started both voices and both feedback clips per voice. It covered silent viewing, reading, pausing and resuming feedback, completing an inline exercise without changing URL and recovering after a deliberately blocked lesson MP3. At narrow widths it checked that jumping to the question pauses playback and moves keyboard focus. History persistence and removal were checked across reloads.

Visual checks sampled Home, the library, Exam pressure, Hesitant to Ask, the journal and community consent at phone and desktop widths. Fullscreen checks covered both player types. The portrait layout places subtitles just below the picture. Review the final speech, shot sequence and reading pace on physical devices using the [professional checklist](professional-review.md). Automated checks do not evaluate storytelling or pronunciation.

## Shot and interaction checks

- Run `python scripts/check-films.py` with imageio-ffmpeg installed. The check decodes the 12 MP4s, compares their frame counts with the intended cuts, samples motion outside the dissolves and checks for identical midpoint frames within each film.
- Inspect the lesson grid, Exam pressure, Asking for help and Stage Freeze. Confirm the question, answers, exercise and reading view remain usable on a narrow screen. Open the exercise and test the unsaved practice field.
- Browser tests jump to the decision and back for both voices in every lesson. With reduced motion enabled they also verify six distinct chapter images in Stage Freeze and the calculation overlay in Asking for help.
- The source edits use illustrative footage from multiple shoots. Continuity of performers, props and locations is approximate. Some details appear as timed examples over the footage. Review these along with the voice and subtitle before publication.

## Repeat the browser checks

Install dependencies with `npm ci` and have Microsoft Edge installed. Run `npm run dev -- --host 127.0.0.1 --port 5198 --strictPort` and run `npm run test:browser` in a second terminal. The test uses fresh headless Edge contexts and selects the adult entry on the local preview. It leaves personal browser profiles alone.

The automated run passed on all 41 routes at 320, 390 and 1366 CSS pixels with no horizontal page overflow or uncaught page errors. It exercised both voice selections on each story, playback, pause, seeking, caption toggling, speed selection, exercise entry and Back. It also checked the Toronto search, bookmark persistence after reload, removal and recent lesson navigation. Playback checks observe media state and do not measure audible quality.

## Verification completed

- `npm test` passed all **170 tests in 24 files**.
- `npm run build:preview`: passed, including TypeScript and preview evidence validation.
- Axe checks cover all three journeys and every page, including expanded activities, chart tables, age gate and Help. No serious/critical violations in that test environment. jsdom does not validate layout or colour contrast.
- Functional tests cover all three full journeys, direct entry, skipped activities, Back, resume, private writing, storage failures, deletion, ratings, practice plans, timer controls, narration choices, seeks, completion, replay, failures and retry.
- In desktop Edge, checked Home, journey entry, male playback and the Overthinking transcript. Selecting scene four moved playback to 18 seconds. Help paused it at 21 seconds. After completing three exercise checkboxes, Back restored that paused position. The Done exit opened all three journey cards at `/#paths`.
- In Edge at 320 CSS pixels, checked the corrected menu, journey links, exercise shortcut and colouring a petal. At 360 pixels, checked step progress, private writing entry, practice selection, Why and the selected plan on Done. At 375 pixels, checked Surveys, Study records, Privacy and Back.
- At 390 pixels, started Stage Freeze, enabled sound and switched from male to female while paused at 9.5 seconds. Playback resumed there, advanced through scene six, finished at 38 seconds and replayed from zero. Muting worked after replay.
- Regression tests cover the zero-time event when changing voices, delayed media updates after seeking, the player hint, the journey exit and closing the mobile menu with Escape. The menu now anchors to the header to keep its labels inside the viewport.
- `python scripts/check-narration.py` passed 60 MP3s. Integrated loudness ranged from −19.94 to −17.55 LUFS. The highest true peak was −2.26 dBTP. All 24 main tracks were within 0.15 seconds of their caption timelines. The remaining 36 tracks are spoken feedback without a separate cue sheet.
- Both voice options were sampled by ear, including a full Exam pressure narration and shorter story and answer clips. The lesson generation script now gives more space to choices and applies a speech filter and loudness normalization. The six complete story recordings were retained. No paid credits, original recording or external voice API are needed for playback.
- `npm run test:diary` passed in independent Edge contexts at 390 and 1366 pixels. It used an in-memory SQLite board on port 5204. It verified journal request isolation, consent, input checks, ownership, posting, responses, reporting and deletion. See [diary review](diaries.md) for limits and repeatable steps.

## Not completed / release limitations

- Mobile checks used narrow frames in desktop Edge. Physical touch devices, Safari/iOS, Android and a complete keyboard walkthrough remain unverified. The manual pass sampled controls across routes. It did not exercise every button at every width.
- Audio sampling used downsampled previews. Full-quality listening to every file on the target devices is still pending.
- Production evidence validation intentionally fails on E1–E7, E9 and E10. Each needs a named human reviewer and a date.
- No public deployment was performed or verified. The known URL is the GitHub repository, not a confirmed hosting destination. The branch contains the implementation and preview build.
- The website remains adult self-help practice. Clinical/professional review and the existing launch checklist remain outstanding.

## Source audit for new charts and activities

Values were traced to these sources; publication years and measurement periods are separately labelled in the UI. Studies use different samples and measures and must not be ranked as national comparisons.

| Record | Source | Values and scope |
| --- | --- | --- |
| India students | [Cherian et al., online 2024 / issue 2025](https://journals.sagepub.com/doi/10.1177/02537176241244775) | 2019 data, 8,542 students, nine states. Moderate-to-severe depressive symptoms 33.6%; anxiety symptoms 23.2%. |
| India adult population | [Murthy, 2017 NMHS review](https://pmc.ncbi.nlm.nih.gov/articles/PMC5419008/) | 2015–16 data, 34,802 adults, 12 states. Weighted current/lifetime mental morbidity 10.6%/13.7%. |
| US students | [Healthy Minds 2023–24 report](https://healthymindsnetwork.org/wp-content/uploads/2024/09/HMS_national_report_090924.pdf) | 104,729 respondents, 196 institutions. Depression screen 38%; anxiety screen 34%. |
| China students | [Cao et al., 2020](https://pubmed.ncbi.nlm.nih.gov/32229390/) | 7,143 respondents at one college during the early pandemic. Mild/moderate/severe anxiety symptoms 21.3%/2.7%/0.9%. |
| International students | [Auerbach et al., 2018, institutional record](https://scholars.mssm.edu/en/publications/who-world-mental-health-surveys-international-college-student-pro/) | 13,984 full-time first-year students at 19 colleges in eight countries. Abstract rounds lifetime/past-year positive screens to 35%/31%. |
| Cambridge trial / E10 | [Galante et al., author manuscript](https://ueaeprints.uea.ac.uk/id/eprint/65790/1/LancetPublicHealth_Galante_etal_2017.pdf) | 616 randomised. Exam-period threshold: 123/214 usual support, 88/235 course plus support (57%/37%). Eight-week course, not this app's activity. |
| Colour pause / E9 | [Carsley & Heath, 2020](https://pubmed.ncbi.nlm.nih.gov/30908136/), [McGill summary](https://ijwpc.mcgill.ca/article/download/236/278) | 167 students randomly assigned to three groups. Colouring groups reported reduced test anxiety. No invented effect percentage is displayed. |
| Karwar | [Rebello et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6172897/) | December 2016, 121 medical students. 33.8% above 28 on PSS-14. |
| Puducherry | [Kumar et al., 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5810174/) | 444 students, 2012–13. Mild 33.6%, moderate 13.5%, severe or very severe 6/444 (1.4%). |
| Toronto | [Othman et al., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6434867/) | January 2017, 148 participants. Moderate to severe depression, anxiety and stress measures 39.5%, 23.8% and 80.3%. |
| Sydney | [Mihrshahi et al., 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9658209/) | July–September 2020, 105 students. High or very high distress 52.2%. |
| Germany | [Karing, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8497174/) | First lockdown, 2,548 students. Depression 35.9%, anxiety 27.7%, high stress 25.1%. |

No all-India estimate for college students, complete Indian state breakdown or outcome estimate for Thera is supplied. The UI explicitly states these gaps.
