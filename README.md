# ProofPitch

**Live app: https://proofpitch-bay.vercel.app**

**Bad reviews are your best leads.** ProofPitch is an AI agent for freelancers and small agencies. It finds local businesses whose customers are complaining about something you can fix, then writes the email with the proof attached.

## The problem

Cold emails get ignored because they could be sent to anyone. Writing a good one means reading reviews, checking the website and finding a contact, for every single business. Most people skip that work and send a template.

## What the agent does

You fill in one sentence: *I sell **AI chat assistants** to **auto repair shops** in **Austin, TX**.*

| Step | What happens |
| --- | --- |
| 1. Find complaints | Searches review sites for the exact pain your service fixes, such as "never answers the phone, no call back" |
| 2. Check the business | Confirms it on Google Maps, leaves out chains and look-alikes, then reads its website for problems |
| 3. Look for a pattern | Searches Reddit, Facebook, Instagram and more review sites for the same pain |
| 4. Write the pitch | Writes a three-week fix plan and a short email. You review it and send it yourself |

It works outside the US too: a run for dental clinics in Lahore found real patient complaints on Oladoc. A run takes roughly 20 to 80 seconds and about 130 Olostep credits.

## How Olostep is used

Olostep is the only source of web data. Without it the agent has nothing to say.

| Olostep feature | Where | Why |
| --- | --- | --- |
| **Search** (`/v1/searches`) with `include_domains` | Steps 1 and 3 | Finds complaints on Yelp, Birdeye, BBB, Healthgrades, Trustpilot, Tripadvisor, Oladoc, Marham, Reddit, Facebook, Instagram and Nextdoor |
| **Scrape with the `@olostep/google-maps` parser** (`/v1/scrapes`) | Step 2 | Turns a business name into a confirmed address, phone, website, rating and booking link |
| **Scrape with HTML and Markdown** (`/v1/scrapes`) | Step 2 | Reads the page source to check for booking, chat, phone layout, contact options and search basics, and finds a public email |

The client is in [`lib/olostep.ts`](lib/olostep.ts) and the agent is in [`lib/pipeline.ts`](lib/pipeline.ts).

## Why you can trust the output

The language model suggests. Code decides.

- **Quotes are checked word for word** against the text Olostep returned. Anything changed, cut off or redacted is dropped.
- **Replies from the owner** are not counted as complaints.
- **Reviews with a date before last year** are dropped. Reviews without a date are shown without one.
- **The business must match** by name, area and trade. If there is doubt, the lead is left out.
- **Every claim needs a source.** If a paragraph has an unknown quote, number or source, it is deleted.
- **Website checks are plain code**, so the same page always gives the same result.
- **Nothing is sent or posted for you**, and only public pages are read.

These rules live in [`lib/verify.ts`](lib/verify.ts) and are covered by tests.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
cp .env.example .env.local   # add your keys
npm run dev
```

Open http://localhost:3000. The sample run works without any keys and uses invented businesses.

```bash
npm test            # checks for quotes, matching, dates and website signals
npm run typecheck
```

## Built with

Next.js, TypeScript, Tailwind CSS, the AI SDK with Gemini and Groq as backup, and [Olostep](https://www.olostep.com).

## Known limits

- "No chat" or "no booking" means it was not found on the homepage. Check before you send.
- Many small businesses publish no email. The app shows a phone number instead.
- Finished runs are saved in your browser only.
