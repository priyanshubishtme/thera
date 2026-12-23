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

## Narration

The 36 files under `public/audio/male/` and `public/audio/female/` are computer-generated English narration. Listen to both voices in every scene for pronunciation, tone, pacing and caption accuracy; replace any unsuitable clips using the script in `src/assets/captions/story-script.en.md`. Check voice selection, sound on/off, pause, seek, navigation and failure fallback on target devices. Review the voices with the clinical reviewer before launch.
