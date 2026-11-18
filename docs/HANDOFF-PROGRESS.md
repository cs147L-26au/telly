# Handoff progress (paused)

Saved 2026-11-17 when Emma asked to pause. This is a work-in-progress checkpoint, not the finished handoff.

## Where things stand

- **Branch:** `prototype/high-fidelity-demo`, saved as a local commit and **not pushed**. `origin/main` has one newer teammate commit (`0063b34`, EAS development builds: `app.json`, `eas.json`, `package.json`, `package-lock.json`). It still needs merging into this branch, and `app.json` and `package.json` will likely conflict.
- **Last checks run** before this save, on the web build:
  - `npm run typecheck` passed.
  - `node --test tests/state.test.mjs` passed.
  - `npm run build:web` passed.
  - The Playwright walkthrough (5 sections) and dictation test passed, but only with Playwright from a temporary local install. They are not yet reproducible from `package.json`.
- **iOS:** checked by hand in Expo Go on the iPhone 18 Pro simulator. Not tested on a physical device.

## Heuristic evaluation

- The source is the team HE sheet, with 51 problems (#1–51) and 15 at severity 3–4. See `docs/HE-coverage.md`.
- `docs/HE-verification.md` is **stale**:
  - It covers 49 issues.
  - It numbers issues by spreadsheet row, not problem ID.
  - It says publishing keeps a duplicate draft, which is no longer true.
  - Use it only as background.
- **Before** frames come from the evaluated Figma med-fi, which has a public link: <https://www.figma.com/proto/SPXBKfuKD0Lf7EsuV7U0nx/Telly-Medfi?node-id=38-1697>. They are saved in `docs/evidence/before-medfi/`.
  - Captured so far: Today/Create, Today/Manage, Add a photo sheet, Camera, Review post, Where should it go?, Inbox, Reply edit, Stall, Connected accounts.
  - Still needed:
    - Your story (#6, 7, 12, 14)
    - Telly is writing / Back from Review (#11)
    - Posted! screen (#1, #48)
    - The Disconnect Instagram sequence (#9, #10)
  - `tools/path.cjs` replays a click path on the Figma prototype and saves cropped frames. Coordinates are page pixels in a 900×1000 viewport, with the phone screen at x 256–642 and y 78–920.
- `docs/evidence/before-medfi/` is not the A6 deck's `Telly_A6_MedFi.pptx` (it was too large to download through the connector). The Figma prototype is the same evaluated artifact.

## Remaining handoff steps

1. Merge `origin/main` into this branch and resolve `app.json` and `package.json`, keeping both the EAS settings and the Telly config.
2. Make the browser tests reproducible:
   - Add `playwright` as a devDependency.
   - Add scripts to serve `dist/` and run `tests/walkthrough.cjs` and `tests/dictation.cjs`.
   - Document `npx playwright install chromium`.
3. Re-run every check on one identified commit. Walk the three tasks on web and in the iOS simulator.
4. Update the README to meet the A8 guidelines:
   - Setup (Node 22.23.3, `npm ci`, `npm run web`).
   - Context and the three tasks.
   - Limitations and Wizard-of-Oz items.
   - Accessibility.
   - Reduce Motion preview and restore.
   - Resetting the demo with a private window or by clearing site storage.
5. Write the team work list. For each feature, label it as implemented locally, simulated, missing or needs verification, with an owner, priority and completion check. Then propose the work split (Emma, Teammate A for data/persistence/testing, Teammate B for one bounded integration).
6. Capture **after** screenshots from that commit, using the same viewport and comparable content. Then:
   - Fill in `docs/HE-coverage.md`.
   - Add a blank before/after slide template.
   - Leave rationale and reflection for the team to write.
7. Push to `main` (Emma approved pushing to main once ready) and report the branch and commit to teammates.

## Known gaps to report honestly

- Account connections, publishing, scheduled delivery and replies are simulated. Nothing is sent externally.
- "Generate" photo picks a bundled farm photo, and "Use notes as caption" copies text. Neither calls an AI service.
- Web data lives in that browser's local storage. Native persistence still needs checking in `src/hooks/usePrototype.ts`. There's no shared storage or sign-in.
- Native camera and library pickers use `expo-image-picker`. They're untested on a device, and the simulator has no camera.
- Talk on iOS is typing only. Browser dictation needs speech-recognition support and microphone permission.
