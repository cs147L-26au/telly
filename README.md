# Telly

Telly helps farmers market vendors tell what's special this week and keep in touch with customers between markets. A vendor talks, snaps a photo or types a note. Telly turns that into a post the vendor reviews, then shares or schedules to their social accounts. Customer questions from those accounts land in one Inbox.

This is the CS 147 / CS 147L Autumn 2026 high-fidelity prototype (Expo SDK 58, React Native, TypeScript, Expo Router). The demo opens as **Jenny's Farm** with sample posts, messages and market days.

## Set up the prototype for testing

You need **Node 22.23.3** (see `.nvmrc`; with nvm, run `nvm use`) and npm.

```sh
npm ci
npm run web
```

Open the URL Expo prints. It's a `localhost` address, so it only works on the computer running the command. Each teammate runs their own copy.

**On a phone (Expo Go):** run `npm start` and scan the QR code with the Expo Go app (SDK 58). The phone and computer must be on the same Wi‑Fi. If the network blocks that, use `npm run start:tunnel`.

**iOS Simulator (Mac with Xcode):** `npm run ios`.

**Development build:** see `docs/BUILD-SETUP.md`. The EAS project is configured in `app.json` and `eas.json`.

### Reset the demo

The web demo saves changes in **that browser's local storage**, and nothing is shared between people or devices. To start over, open the URL in a private window, or clear this site's data (Chrome: DevTools → Application → Storage → Clear site data). After you share the Wildflower draft (task 1), it correctly leaves Drafts, so reset before running task 1 again. On a phone, changes are saved on the device; to start over, delete the Expo Go app's data (or reinstall Expo Go).

### Preview the animations

Screen transitions, the launch intro and save highlights follow the system's **Reduce Motion** setting. With it on, screens swap instantly.

- macOS: System Settings → Accessibility → Display → Reduce motion.
- iOS: Settings → Accessibility → Motion → Reduce Motion.
- Chrome only: DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion".

Switch it off to see the motion, and turn it back on afterwards if that's your usual setting.

## When Telly is used and the three tasks

Vendors use Telly in the days before a market and in quiet moments at the stall: to announce what's fresh, schedule a post for market morning, and answer questions customers send on Instagram or Facebook.

1. **Share a post Telly drafted for this week (simple).**
   - In Studio, open "Wildflower honey is back" under *Ready to review*.
   - Check the caption, choose destinations, pick *Post now*, confirm and share.
   - The draft becomes the shared post. Open it from Studio → All posts → Posted, where you can also edit its caption or delete it from chosen accounts.
2. **Answer a customer's question (moderate).**
   - In Inbox, tap *Reply to maria.eats*.
   - Use or edit Telly's suggestion, or write your own.
   - Review it and send. The reply moves to *Sent*, where you can edit or delete it.
3. **Tell Telly what's special and schedule a post before the market (complex).**
   - In Studio, start with Talk, Photo or Type.
   - Add material, tap *Write caption*, then *Review post*.
   - Choose destinations, pick *Schedule for later* (Telly suggests a time before the next market), and confirm.

## Limitations (Wizard of Oz and hard-coded)

- **Simulated, nothing leaves the device:**
  - Connecting accounts (no OAuth).
  - Publishing (`src/services/publishing.ts` returns fake results).
  - Scheduled delivery (a time and status are stored; no background job posts).
  - Sending replies.
  - Editing or deleting a shared post. Each platform's real limits are respected: Instagram and Facebook allow caption edits; TikTok captions are fixed; a newsletter can't be recalled.
  - Add `?failPublish=Facebook` to the URL to rehearse a partial failure and retry.
- **No AI service is called:**
  - "Use notes as caption" copies your notes and transcripts.
  - Telly's suggested replies and the Wildflower draft are prewritten.
  - Photo *Generate* picks the bundled farm photo that best matches your description and labels it "✦ Generated".
- **Hard-coded content:**
  - Jenny's Farm and its team.
  - Two market days.
  - Sample posts, including two already-shared posts.
  - Customer messages.
  - Four bundled farm photos.
- **Storage:** on the device only (browser storage on the web, AsyncStorage on phones). There's no sign-in, shared database or sync.
- **Input:**
  - Talk uses the browser's speech recognition where supported (Chrome, Safari) and needs microphone permission. Elsewhere, type or use keyboard dictation.
  - On iOS, Talk is typing or keyboard dictation only.
  - Camera roll and Take photo use the native picker on phones (not yet tested on a physical device), and a file chooser on the web.
- **Team, farm profile and market days** are edited locally. There are no real invitations or permissions.

## Accessibility

**Considered:**
- Every control has an accessible name.
- Tap targets are at least 44–48 pt.
- Status uses words and icons as well as color (✓ Shared, ⚠ Needs attention, Connected / Not connected).
- Destructive actions name their consequence and ask for confirmation.
- Motion follows Reduce Motion.
- Text sizes follow the system setting on iOS.
- Inputs are labelled.
- Toasts don't block the screen.

**Limitations:**
- No complete VoiceOver or TalkBack pass yet.
- Contrast of the muted grey text hasn't been measured.
- There's no dark mode.
- Very large text sizes haven't been checked on every screen.
- Speech input depends on browser support.

## Checks

```sh
npm test          # TypeScript + model tests
npm run test:e2e  # builds the web export, serves it, runs the browser walkthrough and dictation checks
```

`test:e2e` uses Google Chrome if it's installed. Otherwise install Playwright's browser once with `npx playwright install chromium`.

## For the team

- `docs/HANDOFF.md`: what works, what's simulated, the work list and the proposed split.
- `docs/HE-coverage.md`: all 51 heuristic-evaluation problems with status and evidence.
- `docs/evidence/`: before (evaluated Figma med-fi) and after screenshots, comparison slides, and `deck-groups/` images for the team's HE slides.

## AI implementation record

An AI coding assistant was used to implement and revise the prototype's screens and interactions, including:
- the transitions and launch intro
- the sprout logo, app icon and other brand assets
- the photo screen
- the test harness

It was also used to capture and lay out the before/after screenshots and to draft this README and the handoff notes. The team reviewed the results in the browser and the iOS Simulator. The UI revision plan, design rationale and course reflections are written by the team without AI, as Assignment 8 requires.

## Secrets

Never commit passwords, access tokens, signing keys or `.env` files. Future integrations must keep private credentials on a server.
