# Pit Shift

Pit Shift is an independent pixel-art naming game for FLL, FTC, FRC and makers. Players start at a competition field title screen and pick today's match, a match from the last 30 days, or a practice round. Each match has five prompts. Answers score from 10 points (Kit Part) to 100 points (Blue Banner), and every point drives the team 10 meters toward Einstein. The daily schedule follows Pacific time.

## Features

- **Daily match:** five prompts per day, rotating automatically through a built-in bank of 213 starter questions.
- **Match archive:** replay any match from the last 30 days.
- **Replays:** after a match, **Replay this match** starts the same questions with a fresh score. Set `REPLAY_ENABLED` to `false` in `lib/game.ts` to turn it off.
- **Practice field:** a single-prompt sandbox.
- **Developer desk** (`/developer`): a passcode-protected editor for writing and publishing questions.

## Requirements

- Node.js 22.18 or newer
- npm
- For deployment: a Cloudflare account (the free plan includes D1)

## Run locally

```sh
npm ci
```

Create `.dev.vars` in the project root (it is git-ignored) and set the developer passcode:

```
PIT_DEVELOPER_PASSCODE=choose-a-passcode
```

Build the app, apply the database migrations to the local database, then start the server:

```sh
npm run build
for f in drizzle/*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$f"
done
npm start
```

Open http://127.0.0.1:8787. The migrations only need to run once per local database.

## Deploy to Cloudflare Workers

The app runs as a Cloudflare Worker with a D1 database. These steps deploy it to your own account. The deploy steps were not tested end to end, so check the output of each command.

**1. Log in to Cloudflare**

```sh
npx wrangler login
```

**2. Create the D1 database**

```sh
npx wrangler d1 create pit-shift
```

Wrangler prints a `database_id` (a UUID). Copy it.

**3. Put the database ID in the build config**

Open `vite.config.ts` and replace the placeholder value of `SITE_CREATOR_PLACEHOLDER_DATABASE_ID` with your UUID. The build writes this ID into `dist/server/wrangler.json`. Keep the change in `vite.config.ts`, because every build regenerates that file.

**4. Apply the migrations to the remote database**

Run the files in `drizzle/` in order:

```sh
for f in drizzle/*.sql; do
  npx wrangler d1 execute pit-shift --remote --file "$f"
done
```

**5. Build and set the passcode secret**

```sh
npm run build
npx wrangler secret put PIT_DEVELOPER_PASSCODE --config dist/server/wrangler.json
```

**6. Deploy**

```sh
npx wrangler deploy --config dist/server/wrangler.json
```

The output shows the Worker URL. Open it, then go to `/developer` and sign in with the passcode you set.

### Updating a deployed site

After changing code, run `npm run build` and `npx wrangler deploy --config dist/server/wrangler.json` again. If you add a migration, apply it with the `--remote` command from step 4.

### Backing up the database

Questions you publish, player runs, and scorecards live in D1, not in the repository. Export them before moving or resetting the database:

```sh
npx wrangler d1 export pit-shift --remote --output backup.sql
```

## Developer desk

Open `/developer` and enter the passcode. Pick **Today**, **Tomorrow**, or a calendar date, then choose one of the five question slots.

- **Start blank** clears the editor for a new question.
- Enter a prompt and a category.
- Paste answers into the five rarity boxes, separated by commas or new lines. Each answer scores at its box's rarity.
- To give an answer synonyms, write them as a group: `Torx bit | star bit | star`. The first name is shown on the scorecard.
- **Save draft** keeps your edits. **Publish question** makes the round live on the selected date.
- Days without a published question use the rotating starter prompts.
- The **Question bank** lists all 213 starter prompts, with their answers and aliases. **Load into Qxx draft** copies one into the selected slot.

Locking the desk, or waiting four hours, ends the session.

### How answers are matched

Matching ignores case, spacing, punctuation, and accents. Close spellings, letter swaps, and reordered words produce a "Did you mean…?" suggestion. Confirming a suggestion scores it like a normal answer. Matches use the latest published answer bank on the player's next guess. If a visible prompt is replaced, the player is asked to answer the new question. Completed rounds keep the scores they earned.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Build the app into `dist/` |
| `npm start` | Run the built app locally with Wrangler |
| `npm test` | Run the smoke test (`scripts/check-game.ts`) |
| `npm run typecheck` | Type-check the project |
| `npm run lint` | Lint the project |
| `npm run db:generate` | Generate a new migration in `drizzle/` after changing `db/schema.ts` |

## Project layout

```
app/          Pages and UI (Next/vinext app router, TypeScript and React)
lib/          Game rules, answer matching, schedule, API handlers, question bank
worker/       Cloudflare Worker entry point
db/           Drizzle schema
drizzle/      SQL migrations, applied in order
public/       Pixel art, fonts, and the venue paintings
scripts/      Build helpers and the smoke test
```

The `.openai/hosting.json` file comes from the ChatGPT Sites template. The only value the build reads from it is the D1 binding name (`DB`). You can leave it as is.

## Credits and trademarks

Pit Shift is an independent fan game. FIRST, FLL, FTC, FRC, and related names are trademarks of their owners, and this project is not affiliated with or endorsed by them.
