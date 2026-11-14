# Telly

Telly is the CS147 / CS147L high-fidelity prototype for farmers market vendors. The web demo opens with Jenny’s Farm and four sample posts.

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

Stall lets you edit the farm profile, market days, sample accounts, and team members. Social publishing, scheduling, and customer replies are simulated. Browser dictation uses speech recognition when available and accepts typed transcripts. Native launch has not been verified.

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
