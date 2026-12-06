# Telly

Telly helps farmers market vendors say what's special this week and stay in touch with customers between markets. A vendor talks, snaps a photo or types a note; Telly drafts a post the vendor reviews, then shares or schedules it to their social accounts, and gathers customer questions in one Inbox.

This is the CS 147 / CS 147L Autumn 2026 high-fidelity prototype (Expo SDK 58, React Native, TypeScript). The README covers setup and the three demo tasks; `docs/HANDOFF.md` has the feature-by-feature status and the team split.

## Where it stands (Dec 5, 2026)

- The app runs on the device with demo data. Account connection, scheduled delivery, sending replies and photo generation are simulated.
- When `EXPO_PUBLIC_META_PUBLISHING_ENABLED=true`, sharing to Instagram or Facebook posts to the team's Meta test accounts: the **Jenny's Bees** Facebook Page and **@jennys_bees** on Instagram. Facebook captions can be edited; Instagram and Facebook posts can be deleted subject to Meta permissions. Newsletter and TikTok stay local-only.
- Supabase Edge Functions call Anthropic Claude for captions and reply suggestions, upload picked photos to Supabase Storage, and call Meta's Graph API for social publishing. The caption and reply screens are wired to the AI functions. Meta publishing is off by default.
- The demo video is built with Remotion in `video/`, from a plain screen recording plus a timeline of what to say and show (see Demo video). It currently uses a stand-in recording made from the web build.

## Backend (Supabase)

Project `telly` (ref `fiquyvvdarpncnkrpvdy`, West US / North California) in the `mutuals` organization. Dashboard: https://supabase.com/dashboard/project/fiquyvvdarpncnkrpvdy

What's deployed:

| Piece | Path | What it does |
|---|---|---|
| `caption` function | `supabase/functions/caption/` | Takes the farm profile, market days, the vendor's notes and transcripts, and up to four uploaded photos; asks Claude for a draft caption and a short title. |
| `reply-suggestion` function | `supabase/functions/reply-suggestion/` | Takes the farm profile, market days, the customer's question and the vendor's saved replies; asks Claude for a one- or two-sentence reply. |
| `social` function | `supabase/functions/social/` | Posts to, edits and deletes from the Meta test accounts through the Graph API (v27.0), using the `FB_PAGE_ID`, `FB_PAGE_TOKEN` and `IG_USER_ID` secrets. Its `status` action reports whether the token works and which accounts it reaches. |
| `platform_posts` table | `supabase/migrations/` | Which Facebook post and Instagram media each Telly post became. Edits and deletes look the post up here, and a retry never posts the same thing twice. Only the server can read or write it. |
| Shared code | `supabase/functions/_shared/` | Request checks and limits, the farm/market description both prompts use, the Claude call and the Graph API call. |
| `post-photos` bucket | `supabase/migrations/` | Public bucket for photos. Meta and Claude both fetch photos by web address. The four sample photos live under `samples/` (`npm run backend:samples` re-uploads them). |

Both functions call Claude Opus 5.5 (`claude-opus-5-5`) at low effort with structured JSON output, and they opt into Anthropic's server-side fallback, which reruns a request on another model if Opus 5.5 declines it. Each call logs its token usage in the Supabase function logs. A caption draft costs about 3 cents.

### Running it

The app reads the backend address and publishable key from `.env` (copy `.env.example`; both values are meant to be public). Without `.env` the client reports the backend as not configured, so the demo keeps working.

Deploying needs Supabase CLI access to the project (ask the project owner for an invite):

```sh
npm run backend:link      # once per checkout
npm run backend:secrets   # pushes supabase/functions/.env (ANTHROPIC_API_KEY=...) to the server
npm run backend:deploy    # applies migrations, then deploys the functions
```

`backend:deploy` asks for the database password; the project owner keeps it in `supabase/.env.local`, which is never committed.

### Posting to the Meta test accounts

The app posts to real test accounts only when `.env` contains `EXPO_PUBLIC_META_PUBLISHING_ENABLED=true` and the Supabase `social` function has valid Meta secrets. Keep this flag false for a local demo. With it false, sharing returns a local demo result and does not touch Meta or the `platform_posts` table.

- `src/services/publishing.ts` decides where each destination goes. It sends Instagram and Facebook to the `social` function and keeps the old local result for everything else. `?failPublish=Facebook` still rehearses a failed delivery without contacting Meta.
- Each account succeeds or fails on its own, and the app's retry only resends the ones that failed. Sharing to both takes about 11–13 seconds, mostly Instagram processing the photo, so the confirm button shows "Sharing…" for a while.
- The server identifies each post by a random ID the app keeps per device or browser plus the post's own ID (`thisDevice` in `publishing.ts`). The demo drafts have the same IDs in every copy of the app, so without the device part a second rehearsal from a fresh browser would be treated as a retry and wouldn't post. Retries, edits and deletes from the same browser still find their post.
- Instagram needs a JPEG photo. A post with no photo, or a PNG, fails on Instagram with a message that says so; Facebook takes text-only posts and any photo type.
- Instagram doesn't let apps edit a caption after posting, so `AFTER_SHARING` in `src/model/prototype.ts` now lists Instagram captions as fixed, and the edit screen tells the vendor to edit it in the Instagram app instead. Facebook captions update.
- The two posts Telly lists as already shared (`postedSeeds`) were never posted to the test accounts, so editing or deleting them reports that Telly didn't post them there.
- The app still shows its demo account names (`@jennyshoney`, Jenny’s Farm), whatever the test accounts are called.
- `npm run test:e2e` builds with `EXPO_NO_DOTENV=1`, so the browser tests stay in demo mode and never post to the real accounts.
- Not covered: scheduled posts don't go out at their scheduled time, and phone photo uploads haven't been tried on a real device.

### Security notes

- The Claude key exists only as a Supabase secret, never in the app.
- The app has no sign-in, so the functions accept any caller with the publishable key (`verify_jwt = false` in `supabase/config.toml`, because the new publishable keys aren't JWTs). Requests are capped at 20 KB, notes at 12 × 2,000 characters, photos at four, and photo addresses must point into the `post-photos` bucket. Set a monthly spend limit on the Anthropic key as the backstop.
- Anyone with the publishable key can upload to `post-photos`, but only JPEG, PNG or WebP up to 10 MB, and nobody can overwrite or delete through the app.
- The Meta Page token exists only as a Supabase secret. Anyone with the publishable key could make the `social` function post to the test accounts; they're throwaway test accounts, so that's acceptable for the class, but don't connect a real business's Page this way.

### Keeping the project awake

Supabase pauses free projects after 7 days without activity. `.github/workflows/supabase-keep-alive.yml` calls the database function `keep_alive()` every other day (and on demand from the Actions tab), which records the time in `keep_alive_pings`. GitHub only runs scheduled workflows from the default branch, so the schedule starts once the workflow is on `main`. GitHub also turns off scheduled workflows in a repository that's had no commits for 60 days.

## Current scope

- **Real when configured:** Instagram/Facebook publishing, Facebook caption edits, deletion where Meta permissions allow, AI caption/reply suggestions, and photo uploads.
- **Stays simulated:** TikTok (apps TikTok hasn't audited can only post privately), the newsletter, scheduled delivery, video and audio generation, and real DMs.
- **Talk on iPhone:** uses iOS keyboard dictation in the transcript field; it is not a separate in-app microphone recorder.

## Meta app

Development mode is enough for the demo: everyone with a role on the app can connect their own Page and Instagram account without review. App Review (needed before anyone outside the team can connect) requires Meta Business Verification with legal business documents, so it's out of reach for this class.

Connected (Nov 29): the Jenny's Bees Page and @jennys_bees, with a Page token that doesn't expire. Meta's data access for it lasts until Feb 20, 2027. The token is still missing `instagram_manage_contents`, so deleting an Instagram post from Telly fails with a message telling the vendor to delete it in the Instagram app. To fix it, redo the steps below with that permission ticked.

### Connecting or reconnecting the accounts

Telly needs a Page token that doesn't expire. A token copied straight out of Graph API Explorer lasts only an hour or two, which is why the first token stopped working on Nov 22. To get a lasting one:

1. In Graph API Explorer, pick the Telly app, choose **Get User Access Token**, and tick `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish` and `instagram_manage_contents`. Choose the test Page when Facebook asks which Pages to allow.
2. Add these lines to `supabase/.env.local`, the project owner's local secrets file, which is never committed:
   ```
   META_APP_ID=...         # App settings → Basic → App ID
   META_APP_SECRET=...     # App settings → Basic → App secret
   META_USER_TOKEN=...     # the token from step 1
   ```
   Add `FB_PAGE_ID=...` too if your Facebook user manages more than one Page.
3. Run `npm run backend:meta`. It exchanges the token for a long-lived one, takes the Page's token (which doesn't expire) and the linked Instagram account, and saves `FB_PAGE_ID`, `FB_PAGE_TOKEN` and `IG_USER_ID` in Supabase without printing them. It also lists any missing permissions.
4. Check it with the `social` function's `status` action:
   ```sh
   curl -s -X POST "$EXPO_PUBLIC_SUPABASE_URL/functions/v1/social" -H "apikey: $EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY" -H "Content-Type: application/json" -d '{"action":"status"}'
   ```

Meta's data access for a Page token lasts 90 days, so run step 3 again with a fresh Explorer token if posting stops working after that.

## Demo video (Remotion)

`video/` is a separate Remotion project with its own `package.json`. It isn't part of the Expo app, and the app's `tsconfig.json` excludes it. It turns a plain screen recording into a 1920×1080, 30 fps demo video in four scenes:

1. An intro where the sprout grows out of the wordmark, as in the app's launch screen.
2. A "how it works" strip of four steps.
3. The recording inside a phone frame, with narration beside it.
4. A closing summary.

All the colors, Figtree headings, the sprout and the leaf come from the app (`src/components/ui.tsx` and `src/components/Brand.tsx`).

```sh
cd video
npm install
npm run studio    # live preview in the browser; scrub, and edits reload instantly
npm run render    # writes video/out/telly-demo.mp4 (a few minutes)
```

`npm run render` uses Remotion's Node API (`video/scripts/render.mjs`). The `npx remotion render` command crashed its headless Chrome in the environment where the project was built, but the Node API rendered fine there.

### Using a real recording

1. Put the file in `video/public/` (MP4 or MOV). Recordings and renders are gitignored. The phone frame adapts to the recording's shape, so an iPhone screen recording, a simulator recording and the web app at 390×844 all work.
2. In `video/src/timeline.ts`, set `recording.file` to its name. Set `keepAudio: true` to keep a voiceover recorded with it; sped-up parts are always muted.
3. Replace `clips` and `beats`. Every time is in seconds of the **raw** recording, as a number (`12.5`) or `"m:ss"` (`"1:02.5"`). Cutting or speeding up one part never shifts the other beats.

**Clips** decide which parts of the recording play:

- `{from, to}` plays that stretch. Anything between two clips is cut. An empty `clips` list plays the whole recording.
- Adding `speed: 3` fast-forwards a stretch, with a "3×" badge and an optional `label`. Use it for the 11–13 s Instagram upload after **Share post**.
- `{freeze: t, seconds: 2}` holds the frame at time t. This gives a chapter title or callout time to land while the screen sits still.

**Beats** decide what appears, in time order:

- `{at, chapter, short}` starts a task. A large title settles into the header, and the progress bar at the top labels the task with `short`. A callout that starts within 1.8 s of a chapter waits for the title to settle.
- `{at, say, detail}` shows a callout on the right. It lasts until the next callout or chapter, until its own `until` time, or for at most 6 s. It can also take:
  - `ring`: a box on the screen to spotlight, dimming everything else.
  - `zoom`: a point to zoom the phone toward (`scale`, default 1.45).
  - `checks`: a list of ✓ pills.
  - `burst`: leaf confetti.
- `{at, tap: {x, y}}` draws a tap ripple. Screen recordings don't show touches, so this is how viewers see where you tapped.
- `{at, step}` shows the app's Gather › Caption › Review › Share pills with that step current. `step: null` hides them.
- Positions are fractions of the phone screen. x runs from 0 at the left edge to 1 at the right, and y from 0 at the top to 1 at the bottom. A box is `{x, y, w, h}` measured from its top-left corner.

The intro, "how it works" and closing text live in `video/src/copy.ts`. Filling in `team` adds a line of names to the closing scene.

**Copy rule:** the video only claims what the app does today. The "Telly drafted" post and the suggested reply are prewritten in the prototype, and **Use notes as caption** copies the notes. So the video says "Telly drafted this week's post" (the app's own label) but never says AI wrote a caption. A scheduled post is stored and can be edited, but nothing sends it at the scheduled time. Update `timeline.ts` and `copy.ts` if the AI caption screen is wired up before recording.

### The stand-in recording

The current timeline is keyed to `video/public/placeholder.mp4`, a 2× recording of the three README tasks. It comes from the demo-mode web build, which never contacts Meta:

```sh
EXPO_NO_DOTENV=1 npm run build:web           # at the project root
cd video && npm run placeholder              # needs ffmpeg (brew install ffmpeg); writes public/placeholder.mp4
```

The log gives each tap's time and position. In demo mode, sharing finishes instantly, but the "Live on Instagram and Facebook" callout describes the real recording made with `.env`.

### Recording tips

- Start from a fresh demo state (see "Reset the demo" in the README), keep Reduce Motion off so the transitions show, and pause about a second on each screen.
- Record the three tasks in one take. Cuts and freezes handle the pacing afterwards.
- Leave the Instagram upload wait in; a speed-up clip covers it.
