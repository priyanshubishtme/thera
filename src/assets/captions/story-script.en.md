# Story narration script (English)

Computer-generated narration is included for each scene. Before launch, listen to every clip and replace unsuitable clips with human recordings. Keep a calm, slow pace.
The player displays each scene for 22 seconds; narration should fit within that time.

Put the files in `public/audio/` using the file names below.
The paths are already registered in `src/content/stories.ts`, for example:

```ts
{ id: 'stage-1', illustration: 'stage-1', caption: '...', seconds: 22, audio: '/audio/stage-1.mp3' }
```

Sound stays off by default. Nothing plays automatically.
Captions stay on by default and always match the text below.

---

## Path: stage (Stage Freeze)

### Scene 1 — `stage-1.mp3` (22 s)
"Your name is called. You stand up."

### Scene 2 — `stage-2.mp3` (22 s)
"Every face turns towards you."

### Scene 3 — `stage-3.mp3` (22 s)
"The first line you practised is suddenly gone."

### Scene 4 — `stage-4.mp3` (22 s)
"Your heart is loud. A few seconds feel very long."

### Scene 5 — `stage-5.mp3` (22 s)
"Going blank can happen to people who have prepared."

### Scene 6 — `stage-6.mp3` (22 s)
"You don't have to be fearless. You can try one small step."

---

## Path: ask (Hesitant to Ask)

### Scene 1 — `ask-1.mp3` (22 s)
"The teacher finishes. 'Any questions?'"

### Scene 2 — `ask-2.mp3` (22 s)
"You have one. You have had it for five minutes."

### Scene 3 — `ask-3.mp3` (22 s)
"What if it sounds silly?"

### Scene 4 — `ask-4.mp3` (22 s)
"Your hand stays on the desk. The class moves on."

### Scene 5 — `ask-5.mp3` (22 s)
"Many students hold questions back."

### Scene 6 — `ask-6.mp3` (22 s)
"Today you only need to put the question into words."

---

## Path: overthinking (Overthinking)

### Scene 1 — `overthinking-1.mp3` (22 s)
"The conversation ended hours ago."

### Scene 2 — `overthinking-2.mp3` (22 s)
"In your head, it is still going."

### Scene 3 — `overthinking-3.mp3` (22 s)
"Did I say it wrong? What did they think?"

### Scene 4 — `overthinking-4.mp3` (22 s)
"You replay it again, hoping to feel sure."

### Scene 5 — `overthinking-5.mp3` (22 s)
"The thought can be there without being solved tonight."

### Scene 6 — `overthinking-6.mp3` (22 s)
"You can set it down for a while and come back."
