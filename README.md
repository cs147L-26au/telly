# Telly

Telly is the CS147 / CS147L high-fidelity prototype for farmers market vendors. The web demo opens with Jenny’s Farm and four sample posts.

## What changed in the high-fi prototype

- **Studio** now brings drafts, upcoming posts, and the weekly calendar into one place. Open a scheduled post to edit or delete it.
- **Post creation** supports notes, editable voice transcripts, uploaded or sample photos, caption editing, and previews for each destination.
- **Inbox** separates incoming questions from sent replies. Edit a suggestion before sending, save it for reuse, or edit and delete a sent reply.
- **Stall** supports farm profile edits, market days, team members, and demo account connections. Save confirmations and transitions respect reduced-motion preferences.

**Backend status.** The web demo saves changes in local browser storage. Dictation uses the browser’s speech recognition where supported. Account connections, publishing, scheduled delivery, and replies are simulated. Shared storage and a live external integration are still open.

## Run the team demo

From the repository root, use Node 22.23.3 (see `.nvmrc`).

```sh
npm ci
npm run web
```

Open the local URL Expo prints. A fresh browser profile starts with the original sample data. Changes persist in that browser.

## Try the three tasks

1. In Studio, open the wildflower honey draft, edit the caption, choose destinations, and share or schedule it.
2. In Inbox, open a customer question, edit the suggested reply, and send it. The reply appears under Sent.
3. In Studio, start with Talk, Photo, or Type. Add material, write a caption, and schedule the post for a market day. The photo picker includes four bundled farm images.

The verified demo target is the web browser. Native launch verification is pending.

## Verify the web build

```sh
npm run typecheck
node --test tests/state.test.mjs
npm run build:web
```

The export is in `dist/`. The browser walkthrough and dictation checks in `tests/` use Playwright and Chrome against a served export.

## Heuristic evaluation scope

Implement every severity 3 and 4 fix after the team's UI decisions. Consider severity 1 and 2 only when the team agrees and the fix is very easy. The UI revision designs/plan and reflections are authored by the team under Assignment 8's AI-use instructions.

## AI implementation record

AI was used to read supplied references, set up this local Expo Web copy, implement and revise prototype screens and interactions, generate demo imagery, and run TypeScript, web-build, and browser checks. No AI-authored UI revision plan or course reflection is included.

## Secrets

Never commit passwords, access tokens, signing keys, or `.env` files. Future external integrations must keep private credentials server-side. See `docs/BUILD-SETUP.md` for the course build workflow.
