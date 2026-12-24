# Launch review checklist

These reviews are outstanding. Record the reviewer, date, findings and resolution for each item; do not mark evidence as checked until a person has opened the source and verified the claim.

## Clinical content

A qualified psychologist should review the stories, exercises, practice ladders, help wording and crisis signposting in `src/content/` and the associated screens. Check suitability for adults, potential distress, instructions for stopping, and whether the copy clearly distinguishes self-help from care. Record required changes and re-review them before launch.

## Evidence and survey claims

For each record in `src/content/evidence.ts` and `src/content/surveys.ts`, open the original source and check the link, study population, finding, numerical claims and context against every place the app uses it. Record source-specific findings and corrections. Only after verification, update evidence status, reviewer and date as described in the README. Run `npm run validate:evidence` and resolve all failures before a production build.

## Legal and privacy

A lawyer familiar with India's applicable data and privacy laws should review the age gate, local storage, privacy notice, hosting and any actual data handling. The current 18+ choice alone is not legal compliance. Document advice and implement agreed changes before launch.

## User research

Recruit 8–10 consenting adults, excluding anyone in crisis. Explain that participation is voluntary and that this is not medical care. Test the age gate, help access, story and narration controls, writing, exercises, storage failure and data deletion. Avoid collecting private writing; agree a minimal data handling and consent process before testing. Ask after a week whether participants practised and would return. Summarize findings and resolve serious issues before launch.

## Current implementation and test record

See [the redesign report](redesign-qa.md) for changes, verified checks and outstanding browser checks.

## Journey checks before release

Run `npm test` and `npm run build:preview`, then serve the build with `npm run preview`. Use test data in an isolated browser profile for storage and deletion checks.

- On a narrow screen and a desktop, open each path from **Choose a path**. Test Watch the story, Resume story and Go to exercise. Verify Back, Home, keyboard focus and the destination of each skip.
- Jump to a transcript line, switch to Exercise, then return through the step bar. Verify the correct line and voice are restored. Open a different path and check that it has a separate checkpoint. Check the ending, writing prompt and exercise together for each path.
- Choose a practice step for later. Verify that Done shows the intended step and that it has not been marked complete. Check that starting over and deleting data clear temporary plans.
- Try both voices on the continuous story timeline. Check chapter transitions, short pauses and full-story seeking. Changing voice should pause at the same position, including on Safari and mobile browsers. Mute, seek, change voice, interrupt playback with Help, visit Settings, return paused, finish and replay. Block a complete track and check that captions and navigation still work.
- Check a step, follow its evidence link and press Back. Confirm the tick remains. Write a test note from the exercise, return and verify the note stays collapsed until opened.
- Start the breathing timer. Pause and resume it, open Help, return, reset and let it finish. Confirm the exercise can also be skipped without starting the timer.
- Try colour selection, repainting, undo, clear and every attention prompt. Check keyboard operation and the linked study caveats. Check location filters, expanded data tables, research tabs and the actual destination of Back.
- Complete the ladder, explanation and Done screen. Check ratings, saved ladder ticks, blocked storage and confirmed deletion. Repeat with reduced motion.

## Narration

Six complete tracks are assembled from the 36 source clips under `public/audio/male/` and `public/audio/female/` containing computer-generated English narration. Decode/length checks do not replace listening to the complete tracks. Listen to both voices in every scene for pronunciation, tone, pacing and caption accuracy; replace any unsuitable clips using the script in `src/assets/captions/story-script.en.md`. Check voice selection, sound on/off, pause, seek, navigation and failure fallback on target devices. Review the voices with the clinical reviewer before launch.
