# Telly

Telly helps farmers market vendors tell what's special this week and keep in touch with customers between markets. A vendor talks, snaps a photo or types a note. Telly turns that into a post the vendor reviews, then shares or schedules to their social accounts. Customer questions from those accounts land in one Inbox.

This is the CS 147 / CS 147L Autumn 2026 high-fidelity prototype (Expo SDK 58, React Native, TypeScript, Expo Router). The demo opens as **Jenny's Farm** with sample posts, messages and market days.

## Set up the prototype for testing

You need **Node 22.23.3** (see `.nvmrc`; with nvm, run `nvm use`) and npm. For live caption and reply suggestions, use the `.env` submitted through Canvas. Without it, the app runs in local demo mode.

```sh
npm ci
npm run web
```

Open the URL Expo prints. It's a `localhost` address, so it only works on the computer running the command. Each teammate runs their own copy.

**On a phone (Expo Go, for development only):** run `npm start` and scan the QR code with the Expo Go app (SDK 58). The phone and computer must be on the same Wi‑Fi. If the network blocks that, use `npm run start:tunnel`.

**iOS Simulator (Mac with Xcode):** `npm run ios`.

**Standalone app:** use the EAS `preview` profile for an installable iOS or Android build; see `docs/BUILD-SETUP.md`. The development-client/TestFlight profile needs a running Metro server, while `preview` bundles the JavaScript into the app.

Sharing note: `EXPO_PUBLIC_META_PUBLISHING_ENABLED` is `false` by default. Set it to `true` only for a deliberate run against the team's Meta test accounts; this makes sharing publish to Instagram/Facebook and writes the platform-post mapping to Supabase. Never use real vendor accounts for the demo.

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

1. **Create and share a post for this week (simple).**
   - In Studio, open "Wildflower honey is back" under *Ready to review*.
   - Check and edit the caption. When the backend is configured, *Draft with Telly* requests a caption from the Supabase `caption` function, which calls Anthropic Claude.
   - Choose destinations, preview the platform format, then confirm. With Meta publishing enabled, the Edge Function publishes to the test accounts and records each platform post in Supabase. Otherwise the share is a local demo result.
   - Open it from Studio → All posts → Posted to see every destination and its status.
2. **Answer a customer's question (moderate).**
   - In Inbox, tap *Reply to maria.eats*.
   - Use or edit Telly's suggestion, or write your own. With the backend configured, Telly requests a fresh suggestion from the Supabase `reply-suggestion` function, which calls Anthropic Claude.
   - Review and send. Replies are stored locally and move to *Sent*; they are not sent to Instagram/Facebook DMs.
3. **Tell Telly what's special and schedule a post before the market (complex).**
   - In Studio, start with Talk, Photo or Type.
   - Add material, tap *Write caption*, then *Review post*.
   - Choose destinations, pick *Schedule for later* (Telly suggests a time before the next market), and confirm. Scheduling is saved in the app; no background service publishes it automatically yet.

## What is live and what is simulated

- **Live when configured:** caption drafting and reply suggestions call Anthropic through Supabase Edge Functions; picked photos can upload to Supabase Storage. The `social` Edge Function calls Meta's Graph API and reads/writes the `platform_posts` table when `EXPO_PUBLIC_META_PUBLISHING_ENABLED=true`.
- **Simulated/local:** account connection (no OAuth); sharing when the Meta flag is false; scheduled delivery (no background job); customer DM sending; TikTok and Newsletter publishing; editing/deleting seed posts that were never published by Telly; and generated demo photos (which choose from bundled farm images).
- **Local persistence:** drafts, profile, market days, team and inbox replies are stored on the device. They do not sync across devices or users.
- **Hard-coded demo content:**
  - Jenny's Farm and its team.
  - Two market days.
  - Sample posts, including two already-shared posts.
  - Customer messages.
  - Four bundled farm photos.
- **Talk input:** browser speech recognition where supported; on iOS, the Talk screen opens the text field and uses iOS keyboard dictation. It is not a separate in-app audio recording.
- Camera roll and Take photo use the native picker on phones and a file chooser on the web.
- Team, farm profile and market days are edited locally; there are no real invitations or permissions.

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

## Team contributions

**Emma Di (CS HCI, junior)** led Telly's interaction design, screen layouts, and core task flows. As the only CS 147 student on the CS 147L team, she brought the course's human-centered design process to the project and iterated with teammates on navigation, task clarity, and visual hierarchy.

## AI implementation record

An AI coding assistant was used to implement and revise the prototype's screens and interactions, including:
- the transitions and launch intro
- the sprout logo, app icon and other brand assets
- the photo screen
- the test harness

It was also used to capture and lay out the before/after screenshots and to draft this README and the handoff notes. The team reviewed the results in the browser and the iOS Simulator. The UI revision plan, design rationale and course reflections are written by the team without AI, as Assignment 8 requires.

## Submission environment file

Upload `.env` through Canvas as required by the assignment; it is gitignored and must not be committed. The app-side Supabase URL and publishable key are public client settings. Private Anthropic and Meta credentials stay as Supabase server secrets and must never be put in the app's `.env`.

## Libraries added beyond the course starter

The app uses AsyncStorage for device persistence, `expo-image-picker` for photos, Reanimated for native transitions, `react-native-svg` for the Telly mark, and Figtree via Expo Google Fonts. The starter supplies Expo Router and the core React Native runtime.
