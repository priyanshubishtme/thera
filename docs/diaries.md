# Reviewing the two diaries

Use fictional content and two separate browser profiles on the same computer. Two ordinary tabs share cookies and storage. Start the local server using the [README](../README.md#commands) instructions.

## Personal journal

Open **Journal** from Home. Choose a date and a prompt. Write a reflection and optionally tag one feeling and several things you practised. Choose **Save entry** before leaving. Drafts disappear on navigation. Past entries can be searched by words, tags or dates, edited and deleted.

The browser stores entries as unencrypted text under `mt:v1:journal`. Other users of that profile can read them. Clearing browser data may permanently remove them. The editor checks for a changed list before saving. On a conflict, copy the draft somewhere safe and reload.

The summary counts selected feelings, habits and use of the empathy prompt over the last seven or 30 calendar days, including today. It does not infer personality, read the prose for sentiment or score health. Multiple entries on one day count separately.

## Community diary

1. In each profile open **Community diary**. Read the notice and explicitly join. Only this action opens a server session. The shared editor starts blank.
2. In the first profile preview a fictional entry. Review it for details that identify anyone. Share or return to editing. The server rejects some contact details. Filtering cannot guarantee anonymity.
3. Refresh in the second profile. Readers see no author name. Choose one supportive response, switch it or select it again to remove it. There are no free-text replies or private messages.
4. Report a post to hide it from other readers on their next refresh. The author can still see and delete it. A report sets a flag in SQLite. There is no live monitoring or automatic alert to a professional. The review operator can inspect flagged records locally. Readers may have seen or copied a post before removal.
5. Use **Remove my community data** and confirm in the original profile. Check that the other profile no longer sees the post after refreshing. Verify that the personal journal is unchanged.

## Data and operations

- The Vite plugin serves `POST /api/diary` locally. An HttpOnly, SameSite=Strict cookie identifies a browser session to this server. The database uses a hash of the token for ownership. Anyone using the same profile can act as that author. Server operators can access post contents. Use a dedicated local environment.
- SQLite lives outside the repository at `~/.thera-review/diary.sqlite`. Sessions expire 30 days after joining. Their posts and reactions are deleted on expiry checks at startup, during requests and hourly while the board is running. Closing the server stops cleanup until it opens again.
- Remove community data **before** clearing cookies. Losing a cookie loses the ability to manage its posts. Settings clears private app data separately. The feed returns the 60 newest visible entries plus the current author's own posts.
- `npm run test:diary` starts an independent server with an in-memory database. It never needs an existing review database. Use this command for repeatable tests.
- Public sharing requires a separate deployment design, privacy and safety review, operational moderation, abuse controls, an escalation process and a way to handle removal requests when cookies are lost. Keep the review server on loopback.

## Product references

The design uses the check-in and reflection patterns in [Aware](https://play.google.com/store/apps/details?id=com.svl.aware), the short situation-based exercises in [Being](https://apps.apple.com/in/app/being-cbt-self-care-anxiety/id1551320884) and the distinction between personal and shared writing in [The Open Diaries](https://theopendiaries.com/help). Thera keeps the editors separate and provides no publish action for a private entry. These are design references. They do not establish that Thera improves mental health.
