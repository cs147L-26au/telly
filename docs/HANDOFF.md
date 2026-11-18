# Telly team handoff

**Use the `main` branch.** Clone or pull it, then follow the setup in the README (Node 22.23.3, `npm ci`, `npm run web`). Emma's `localhost` links only work on her computer, so run your own copy.

Checkpoint: Nov 19–20 (10-minute talk plus a short demo). Final: Dec 3–4.

## What was verified for this handoff

Checks run on the merged branch (web export, Chrome, 390×844):

- `npm test`: TypeScript and model tests, 3/3 pass.
- `npm run test:e2e`: the browser walkthrough (5 sections) and dictation check pass. The walkthrough covers:
  - Draft becomes the post with no duplicate.
  - Destination gating, confirmation, partial failure and retry without duplicating successful deliveries.
  - Back and method switching keep your work.
  - Inbox compose/review/send, saved replies and edit/delete.
  - Scheduling, editing and deleting a scheduled post.
  - Disconnecting accounts, including the last-account warning.
  - Farm profile and team.
  - Reload persistence.
- Reduce Motion (web): with `prefers-reduced-motion: reduce`, no view transitions run and screens swap instantly. Without it, push and pop transitions run.
- iOS: checked by hand in Expo Go on an iPhone 18 Pro **simulator**. That covered transitions, the launch intro, Studio, All posts with Posted, Add a photo, Drafting with Save as draft, and leaf titles. **No physical-device test yet.**

## Status of each feature

**Status:** *implemented locally* means it works in this prototype with local data. *Simulated* means the UI is realistic but nothing real happens. *Missing* means not built. *Needs verification* means code exists but hasn't been checked where it matters. A success message on screen does not mean a real API call happened.

**Priority:** P0 = before the checkpoint, P1 = before the final, P2 = only if time allows. Estimates are rough guesses.

| Feature | Current behavior | Status | Remaining work | Owner | Priority | Done when | Estimate / dependencies |
|---|---|---|---|---|---|---|---|
| Studio: Create, All posts (Drafts / Scheduled / Posted), This week | Works; Posted is folded with a count | Implemented locally | Final visual review | Emma | P0 | Three tasks feel right in a fresh window | 0.5 day |
| Gather: Talk, Photo, Type; Drafting screen | Notes, editable transcripts, photos; edit, replace, remove; help | Implemented locally (web) | iOS Talk is typing only | Emma | P0 | Task 3 completes on web and phone | — |
| Browser dictation | Uses the browser's SpeechRecognition | Implemented locally (supported browsers) | None for the demo | — | — | — | Needs mic permission |
| Native dictation | Keyboard dictation only | Missing | Optional: speech module in a dev build | Teammate A | P2 | Talk records on iPhone | Dev build; 1 day |
| Photo: camera roll / take photo | Web file chooser; native `expo-image-picker` | Implemented (web); **needs verification** (device) | Test on a real iPhone: permissions, cancel, large photos | Teammate A | P1 | Photo from the phone appears in the draft | Physical phone; 0.5 day |
| Photo: Generate | Picks a bundled photo matching the prompt, labelled "✦ Generated" | Simulated | Optional real image model through a server | Teammate B | P2 | Real image returned with a fallback | API key on server; cost |
| Caption | "Use notes as caption" copies text; free editing | Implemented locally; AI caption missing | Optional caption endpoint | Teammate B | P2 | Endpoint returns a draft; the demo still works offline | Server + key; 1–2 days |
| Review and previews | Per-platform previews; tap the caption to edit; "Edit notes & photos" | Implemented locally | — | — | — | — | — |
| Share: destinations, timing, confirm | Requires a connected destination and a caption; final confirmation | Implemented locally | — | — | — | — | — |
| Publishing | `publishDemo` returns success or simulated failure; retry only failed destinations | Simulated | One real destination through a server adapter | Teammate B | P2 | Real post appears; retry doesn't double-post | Meta app review / test account; days to weeks |
| Draft becomes the post | Same post ID, no duplicate draft | Implemented locally (walkthrough) | — | — | — | — | — |
| Scheduling | Stores time and status; edit or delete a scheduled post | Implemented locally; delivery simulated | Background delivery only after real publishing | Teammate B | P2 | Post goes out at the set time | Server job |
| Inbox / Sent | Seeded questions; compose, review, send, edit, delete; saved replies | Implemented locally; messages simulated | Real inbox sync is a separate scope from publishing | Teammate B | P2 | Real DM arrives | Messaging permission ≠ publishing permission |
| Accounts | Connect and disconnect with warnings | Simulated (no OAuth) | Real OAuth for the chosen platform | Teammate B | P2 | Account connects for real | Platform developer account |
| Farm profile, market days, team | Local edits | Implemented locally; no real invites or permissions | — | — | P2 | — | Auth |
| Persistence (web) | localStorage per browser | Implemented locally | — | — | — | — | — |
| Persistence (native) | Starts from sample data each launch | **Missing** | Use AsyncStorage in `src/hooks/usePrototype.ts` | Teammate A | P1 | Edits survive an app restart on iPhone | ~0.5 day |
| Shared data, sign-in, sync | None | Missing | Only if the team needs it for the final | Teammate A | P2 | — | Backend choice |
| Branding and motion | Sprout logo, intro, leaf titles, iOS push/pop, web view transitions | Implemented locally | — | — | — | — | — |
| Accessibility | Labels, 44–48 pt targets, words plus color, Reduce Motion | Partially verified | VoiceOver pass, contrast check, large text | Teammate A + Emma | P1 | Notes recorded for the README | 1 day |
| HE evidence | 13 comparison slides + blank template | Ready for the team | Write rationale and goals (team, no AI) | Emma + team | P0 | Slides done | — |

## Proposed split

- **Emma:**
  - Final UI and flow decisions and review of the three tasks.
  - HE rationale and reflections (team-written).
  - Presentation assembly.
  - Pick which comparison slides go in the main deck and which in the appendix.
- **Teammate A, testing and data:**
  - Fresh-install tests of all three tasks on web and a real iPhone.
  - Native persistence.
  - Camera and photo-library checks on a device.
  - Accessibility pass.
  - Bug reports (screen, steps, expected, actual, screenshot).
- **Teammate B, one bounded integration:**
  - First confirm accounts, credentials, permissions, cost and approval time for **one** platform.
  - If that's feasible before Dec 3, build connect and publish behind `src/services/publishing.ts`, with keys on a server and the demo fallback kept.
  - Don't attempt AI, messaging and scheduling together.

Agree on the data and service interfaces before editing `src/app/index.tsx`, which holds the shared navigation. Work on separate branches and open PRs into `main`.

## Evidence for the deck

- `docs/HE-coverage.md`: all 51 problems from the team HE sheet (IDs 1–51; 15 at severity 3–4), with before frame, after frame, comparison slide and status.
  - The sheet's Summary tab says 49 because it leaves out the two H12 rows.
  - `docs/HE-verification.md` is an older, stale version kept for reference.
- `docs/evidence/before-medfi/`: frames from the evaluated Figma med-fi, including the Back-from-Review and Disconnect sequences.
- `docs/evidence/after/`: frames from the current build.
- `docs/evidence/comparisons/`: 1920×1080 slides with Before on the left and After on the right.
  - Every severity 3–4 problem is covered: #1, #2/#8, #3, #4/#15, #5, #6/#12/#14, #7, #9/#10, #11 and #13.
  - Three grouped major revisions are included: #16, #19/#44 and #25/#27/#28/#37.
  - The rationale and usability-goal boxes are blank for the team.
  - `template-blank.png` is for any more comparisons.
- To regenerate after UI changes:

  ```sh
  npm run build:web
  node docs/evidence/tools/after.cjs
  node docs/evidence/tools/compare.cjs
  ```

  `docs/evidence/tools/path.cjs` replays click paths on the Figma prototype if you need more "before" frames.

## Not verified

- A physical iPhone or Android device.
- Android in general.
- A full screen-reader pass.
- The bundled-Chromium fallback for `test:e2e`. Tests were run with installed Chrome.
- Any real platform API. None are connected.
