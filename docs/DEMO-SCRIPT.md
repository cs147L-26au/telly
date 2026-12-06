# Telly demo video: recording plan and voiceover

**Target length:** about 7 minutes (acceptable range: 5–8 minutes)  
**Task order:** Task 3 → Task 1 → Task 2  
**Format:** a clean portrait phone screen recording, a separate voiceover, and subtle tap highlights added in editing.

## Before recording

- Open Telly and make sure the demo data is reset. On iPhone, use the installed development build with its Expo dev server running; keep the phone and computer connected to the same network. On web, use a fresh/private browser window.
- Turn on Do Not Disturb, hide notifications, set a comfortable screen brightness, and record in portrait. Start iPhone Screen Recording from Control Center and save the clip to Photos; add the narration as a separate voiceover so you can redo lines without redoing the walkthrough. [Apple's recording instructions](https://support.apple.com/en-us/102653)
- Make taps visible: add a small Telly-green ring or soft pulse at the key touch points in the edit (Studio start, Continue, Choose destinations, Use suggested reply, Send). Keep it subtle and use it only when an action matters. If editing time is tight, record the web version on a Mac and keep the cursor visible instead.
- Keep the app in local demo mode for the recording. `EXPO_PUBLIC_META_PUBLISHING_ENABLED` should remain `false`; this avoids publishing anything to the team's test accounts.
- The caption and reply suggestion features call the deployed Supabase Edge Functions, which call Claude. Check that the phone has internet before recording; if a request fails, use the sample content and move on rather than waiting on the loading state.
- Talk on iPhone uses keyboard dictation in the transcript text field. It is not a separate in-app audio recorder. Do not claim that scheduling auto-publishes or that replies are delivered as real DMs.
- Avoid editing the sample Wildflower post before Task 1. Task 1 shares it and removes it from Drafts; reset the app/browser before another take.

## Script and screen directions

### 0:00–0:30 — Opening

**Show:** Studio home. Hold on the opening screen for a moment, then move toward the task.

**Say:**

“At a farmers market, vendors are busy helping customers, but the stories behind their products are what keep people connected between market days. Telly helps a vendor capture what is special, turn it into a post they can review, and keep customer conversations organized. I’ll show three moments in that weekly workflow.”

### 0:30–2:35 — Task 3: Start a post and schedule it for market day

**Show:** From Studio, start a new post. Choose **Talk** (or **Type** if dictation is unreliable). Add a short note such as “Fresh lavender honey this Saturday; small batch from the spring bloom.” Add a sample photo if time allows. Continue to the caption step, review the caption, then choose destinations and **Schedule for later**. Confirm the scheduled post and show its details.

**Say:**

“First, I’m preparing a market update ahead of the weekend. I can start by talking, choosing a photo, or typing a note. Here I’m adding a short transcript and a product photo. The transcript is editable text; in this build, Talk uses iPhone keyboard dictation, and a dedicated in-app recorder would be a future enhancement.”

“Telly can draft a caption from the details I added, and I can edit it before moving on. I choose a destination, select a time before the market, and confirm. The post now appears under Scheduled in Studio, where I can open it to review or change it.”

### 2:35–4:20 — Task 1: Review and share a ready post

**Show:** Return to Studio → **Create**. Open **Wildflower honey is back** under **Ready to review**. Read the caption and preview. If available and reliable, demonstrate editing the caption; otherwise leave it intact. Open **Choose destinations**, show the platform previews, select the intended demo destinations, and confirm. Show the result/status for each destination.

**Say:**

“Next, Jenny has a post ready to review. The important step is that the vendor can check the words and the preview before sharing. Each destination has its own preview, so the vendor can see what will appear on each platform. I’ll choose the destinations and confirm.”

“For this recording, sharing is in local demo mode: it demonstrates the review and destination flow without publishing to social accounts. With Meta publishing enabled and the test-account credentials configured, Instagram and Facebook can publish through the Supabase function. The status screen reports each selected destination separately, including any that need attention.”

### 4:20–5:55 — Task 2: Answer a customer question

**Show:** Open **Inbox**, select the customer question from **maria.eats**, review the suggested reply, tap **Use suggested reply**, edit a few words if helpful, and send. Then open **Sent** and show the reply record.

**Say:**

“Finally, a customer asks which honey is best for tea. Jenny can use Telly’s suggested reply as a starting point, edit it to sound like herself, and send it from the composer. The Inbox and Sent views keep incoming questions and completed replies easy to distinguish.”

“Telly requests a reply suggestion from Claude through a Supabase Edge Function. I can edit the suggestion before sending. This demo records the reply in Sent; it does not deliver a real Instagram or Facebook direct message.”

### 5:55–6:45 — What goes beyond the basic flow

**Show:** Hold on the per-destination sharing result, then the reply composer or Sent tab. Add a brief on-screen label such as **AI stays editable** and **Each destination tracked separately** if editing the video.

**Say:**

“A couple of details make this more than a set of screens. AI suggestions come from server-side functions, so the Anthropic key stays out of the app; and the suggested words return to fields the vendor can review and edit. Sharing is tracked per platform, so one destination can succeed while another needs attention, and a retry can focus on the failed one. The design keeps the vendor in control at both points: review before sharing and edit before replying.”

### 6:45–7:00 — Close

**Show:** Return to Studio, then hold on the home screen or the scheduled post card.

**Say:**

“Telly supports the whole weekly rhythm: capture what is happening at the farm, prepare and review a post, and stay responsive to customers. The vendor stays in control of what gets shared and when. Thanks for watching.”

## If something goes wrong

- **AI suggestion does not load:** Keep the sample caption or reply and continue. Don’t imply the displayed sample was generated live.
- **A button or post is missing:** Restart with the demo data reset and follow the exact route above. The Wildflower draft is consumed by Task 1 after sharing.
- **Network or Expo interruption:** Use a pre-recorded local screen capture for that segment, or record the web prototype. Do not switch Meta publishing on as a workaround.
- **Time is running long:** Keep one concise example for each task. Show the scheduled result, per-destination sharing status, and Sent reply; skip optional edits and secondary screens.

## Claims to keep accurate

- AI caption and reply generation depend on the configured Supabase/Anthropic backend and network access.
- Meta publishing is real only when explicitly enabled and connected to the team's test accounts. Leave it off for a safe prototype walkthrough.
- Scheduling is stored in the app; there is no automatic scheduled publishing job.
- Reply sending, account connection, team/profile/market edits, and TikTok/Newsletter delivery are prototype-local or simulated.
- iPhone Talk uses keyboard dictation; it is not an in-app audio recording feature.
- The “goes beyond” segment describes implemented behavior: Claude is called through server-side Supabase functions; destination outcomes are tracked separately and retries target failed deliveries.
