# Thera UI and UX redesign and browser checks

## Implemented

- Consistent cream/teal page surfaces, including Story and Why. Illustrations retain their scene colours. A compact mobile menu provides the home page navigation; the journey bar and resource tabs provide standard links.
- Back follows actual in-app history, with a safe fallback for direct entries. Regression tests cover Home, skipped steps, resource tabs, Settings, resume and independent journey checkpoints.
- Clear destinations: Watch the story, Go to exercise, Continue to exercise, Choose a practice step, Explore the research, Finish and reflect, and Back to all journeys. Removed duplicate skip buttons leading to the same screen.
- Optional visual difficulty meter and two questions offering a relevant starting point. No diagnostic score. Answers to the two new questions are screen-local.
- Continuous illustrated stories using six locally bundled complete tracks (male/female for three paths), optional chapter lists, gentle scene crossfades and a beginning/middle/way-forward structure. Existing narration and captions are preserved; written closing examples remain separate from the speech.
- One gesture starts playback. Default sound remains off. Full-track progress, Play/Pause, replay, previous/next, voice selection and captions replace the old scene-timing controls. Hidden tabs and Help pause playback. Failed audio keeps the caption journey usable.
- Voice switching preserves position, including the zero-time media event emitted by browsers while loading a new source. Switching pauses deliberately.
- Writing instructions explain what to write, storage privacy and the optional nature of the note. Exercise progress is visible. Each activity, including writing, links to its evidence.
- Colour pause offers 12 recolourable petals, four labelled colours, undo and clear. Notice your surroundings offers three untimed prompts and restart. Both retain progress within the visit; neither scores the user.
- Why it works now contains a relevant scene, a three-step explanation, an interactive example, source records and limitations for only the chosen path.
- About, study records, survey charts and Privacy and limits share visible navigation. Eleven charts include search, publication year and location filters, fixed 0–100% axes, labelled values and expandable tables. Trial outcomes are explicitly distinguished from survey prevalence.
- Two university studies added for the new activities. They support the underlying ideas, not a claim that these exact digital activities have been validated. Evidence remains unchecked until human review.

- The player has speed controls, an artwork play button, an optional scene selector and fullscreen where supported. Focus the player group to use Space, left/right arrows or M. Subtitles overlay the picture. The chapter list starts collapsed.
- The preview bundle measured 494.98 kB JS and 34.29 kB CSS (159.26 and 7.92 kB gzip respectively). Audio and fonts are separate.

## Character animation and practice review

The story player follows a cat and a small star through three settings. Stage and Ask use moonlight from 19:00 to 05:59 according to the device clock at entry. The late-night story always uses moonlight. The two optional motion choices affect movement, lighting and accents independently of voice speed. The tab remembers the choice per journey. No emotion is inferred or sent to a service. Reduced motion uses a still for each beat and hides motion choices. Lessons and written examples keep their previous character artwork.

- Each main story draws six scenes from the local audio clock. The existing recordings play at 1× initially. Speed can be adjusted from 0.7× through 1.25×. No new recordings were generated.
- The nine lessons combine shared character animation and illustrated inserts in different sequences. Why has a silent 12-second example per journey, written context and a two-choice activity. Reduced motion presents a still.
- Browser checks include the default rate, animation pause and response selection on Why, brief to silent mode switching and private draft starters. Visual review sampled each opening and its 15-second close-up. Use the normal browser clock for transition checks. A fixed test clock can freeze a crossfade. The tests do not evaluate expressive quality or all animation frames.
- Use the [review walkthrough](professional-review.md) to assess whether the examples make sense, voice pacing is comfortable and each practice option fits the stated constraint.

## Lesson playback and history

All 18 generated lesson files decoded successfully. Desktop Edge started both voices on every lesson. The narrow browser runs started both voices on the first lesson. The checks also verified that opting in retains the log across reload and switching off removes the saved list. Reviewed subtitle placement at 320 pixels and listened to short samples of Exam pressure and A difficult conversation. Full human listening and physical device testing remain pending.

## Repeat the browser checks

Install dependencies with `npm ci` and have Microsoft Edge installed. Run `npm run dev -- --host 127.0.0.1 --port 5198 --strictPort` and run `npm run test:browser` in a second terminal. The test uses fresh headless Edge contexts and selects the adult entry on the local preview. It leaves personal browser profiles alone.

The automated run passed on all 30 routes at 320, 390 and 1366 CSS pixels with no horizontal page overflow or uncaught page errors. It exercised both voice selections on each story, playback, pause, seeking, caption toggling, speed selection, exercise entry and Back. It also checked the Toronto search, bookmark persistence after reload, removal and recent lesson navigation. Playback checks observe media state and do not measure audible quality.

## Verification completed

- `npm test` passed all **130 tests in 22 files**.
- `npm run build:preview`: passed, including TypeScript and preview evidence validation.
- Axe checks cover all three journeys and every page, including expanded activities, chart tables, age gate and Help. No serious/critical violations in that test environment. jsdom does not validate layout or colour contrast.
- Functional tests cover all three full journeys, direct entry, skipped activities, Back, resume, private writing, storage failures, deletion, ratings, practice plans, timer controls, narration choices, seeks, completion, replay, failures and retry.
- In desktop Edge, checked Home, journey entry, male playback and the Overthinking transcript. Selecting scene four moved playback to 18 seconds. Help paused it at 21 seconds. After completing three exercise checkboxes, Back restored that paused position. The Done exit opened all three journey cards at `/#paths`.
- In Edge at 320 CSS pixels, checked the corrected menu, journey links, exercise shortcut and colouring a petal. At 360 pixels, checked step progress, private writing entry, practice selection, Why and the selected plan on Done. At 375 pixels, checked Surveys, Study records, Privacy and Back.
- At 390 pixels, started Stage Freeze, enabled sound and switched from male to female while paused at 9.5 seconds. Playback resumed there, advanced through scene six, finished at 38 seconds and replayed from zero. Muting worked after replay.
- Regression tests cover the zero-time event when changing voices, delayed media updates after seeking, the player hint, the journey exit and closing the mobile menu with Escape. The menu now anchors to the header to keep its labels inside the viewport.
- `python scripts/check-narration.py`: all six tracks decoded without errors. Stage 38.00 seconds; Ask and Overthinking 36.00 seconds, for both voices. Peaks range from −2.9 to −2.8 dBFS. This is technical validation, not a listening review.
- No new voice synthesis, paid credits, uploaded original recording, API keys or visitor-side voice-service calls.

## Not completed / release limitations

- Mobile checks used narrow frames in desktop Edge. Physical touch devices, Safari/iOS, Android and a complete keyboard walkthrough remain unverified. The manual pass sampled controls across routes. It did not exercise every button at every width.
- The six assembled tracks were reviewed as downsampled audio against the captions. Some quiet pauses remain. Full-quality human listening on the target devices is still pending.
- Production evidence validation intentionally fails on E1–E7, E9 and E10. Source research in this task does not impersonate the human reviewer required by the repository.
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
