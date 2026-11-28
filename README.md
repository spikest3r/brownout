# Pit Shift

Pit Shift is an independent pixel-art naming game for FLL, FTC, FRC and makers. Players start at a competition field title screen, then choose today's match, a previous match, or a practice round. Each daily match has five prompts. Scores range from 10 points for a Kit Part answer to 100 for Blue Banner. The daily schedule uses Pacific time.

## Prerelease replays

After a match, **Replay this match** starts the selected date’s published questions with a fresh score. The original scorecard stays available from the title screen or archive. Set `REPLAY_ENABLED` to `false` in `lib/game.mjs` and redeploy to turn off the replay button and API before release.

## Developer desk

Visit `/developer` and enter the configured team passcode. Choose **Today**, **Tomorrow**, or a calendar date, then choose one of five question slots. **Start blank** clears the editor for a new question. Enter a prompt and category. Paste comma- or newline-separated answers into the five rarity boxes. Each entry scores at the rarity of its box. To use a display name for synonyms, enter a group such as `Torx bit | star bit | star`. **Save draft** keeps edits in the database. **Publish question** makes that round available on the selected date. Days without a custom question use rotating starter prompts.

The searchable **Question bank** in the desk shows all 213 starter prompts, even when those prompts are not in today's five slots. It covers FIRST teams, 2026 Championship honorees, awards, districts, game history, scouting, robot systems, electronics, software, and fabrication. Each prompt has at least 10 named answers. Select a bank to inspect its answers and aliases. **Load into Qxx draft** copies it into the selected dated slot; publish to replace that slot. The five earlier expanded engineering banks have at least 100 accepted phrases each (names and aliases together).

Names and aliases are matched independently of case, whitespace, punctuation, and accents. Close spellings, adjacent transpositions, and reordered words can produce a “Did you mean…?” choice. Confirming a suggestion submits the selected answer for its usual points. Daily matches and replays pick up the latest published answer bank on their next guess. Replacing a visible prompt asks the player to answer the updated question. Completed rounds retain the scores they earned.

## Operation

The backend uses D1 (`DB`). Configure `PIT_DEVELOPER_PASSCODE` as a server secret. Developer sign-in checks the passcode on the server and issues a four-hour HTTP-only session. Locking the desk revokes the session. No AI account or API project is required.

## Hosting outside ChatGPT Sites

Putting this source ZIP in a GitHub repository does not host the app by itself. GitHub Pages serves static files, while this project also needs its server API routes and a Cloudflare D1 database. Deploy the app to a compatible full-stack host (the current build targets Cloudflare Workers), create and bind D1 as `DB`, apply the SQL migrations in `drizzle/`, and set `PIT_DEVELOPER_PASSCODE` as a server secret. A separate ChatGPT console is not needed at runtime.

The starter schedule is calculated from the current Pacific date by `starter(day)` in `lib/seed.mjs`: five prompts rotate through a fixed set of 213 without repeating a question until the bank cycles. It changes automatically at the date boundary without a cron job or AI generation, and eventually repeats. Questions edited or published through the Developer Desk, player runs, and scorecards live in D1; moving only the source ZIP does not transfer those database records. Export and migrate D1 data separately if you want to preserve them on a new host.

Install dependencies with `npm ci`. Run `npm run build` and `node scripts/check-game.mjs` for smoke tests. Apply pending SQL migrations in `drizzle/` to the preview D1 database (in order) before using `npm start`. For example:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_tan_speedball.sql
```

The five venue paintings and the Team 2976 sprite are served from `public/circuit/`. Each match point drives the robot 10 meters along the route defined in `lib/circuit.mjs`. The pixel wordmark and UI icons can be regenerated with `node scripts/make-pixels.mjs`.
