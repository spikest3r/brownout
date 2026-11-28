// One-time Cloudflare setup for Pit Shift. Safe to run again: each step is skipped when it is already done.
//   1. Signs you in to Cloudflare with Wrangler (opens a browser).
//   2. Creates the D1 database "pit-shift" if it does not exist.
//   3. Writes its ID into wrangler.jsonc.
//   4. Applies the migrations in drizzle/ to the remote database.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DATABASE = "pit-shift";
const configPath = fileURLToPath(new URL("../wrangler.jsonc", import.meta.url));
const wranglerBin = fileURLToPath(new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Runs Wrangler with the terminal attached, so prompts (login, account choice) work.
function wrangler(args, { capture = false } = {}) {
  const result = spawnSync(process.execPath, [wranglerBin, ...args], {
    stdio: capture ? ["inherit", "pipe", "inherit"] : "inherit",
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  return { ok: result.status === 0, stdout: result.stdout ?? "" };
}

function fail(message) {
  console.error("\n" + message);
  process.exit(1);
}

console.log("Step 1/4: Cloudflare sign-in");
if (!wrangler(["whoami"], { capture: true }).ok) {
  console.log("Not signed in. Opening the Cloudflare login…");
  if (!wrangler(["login"]).ok) fail("Login failed. Run `npx wrangler login` and try again.");
}

console.log("\nStep 2/4: D1 database");
const config = readFileSync(configPath, "utf8");
const current = config.match(/"database_id":\s*"([^"]*)"/)?.[1] ?? "";
let databaseId = UUID.test(current) ? current : "";

function findDatabase() {
  const list = wrangler(["d1", "list", "--json"], { capture: true });
  if (!list.ok) fail("Could not list D1 databases. Check the account selection above and try again.");
  const databases = JSON.parse(list.stdout.slice(list.stdout.indexOf("[")));
  return databases.find(db => db.name === DATABASE)?.uuid ?? "";
}

if (!databaseId) {
  databaseId = findDatabase();
  if (databaseId) {
    console.log(`Found existing database "${DATABASE}".`);
  } else {
    console.log(`Creating database "${DATABASE}"…`);
    if (!wrangler(["d1", "create", DATABASE]).ok) fail("Creating the D1 database failed. See the message above.");
    databaseId = findDatabase();
  }
  if (!databaseId) fail(`Could not find the ID for "${DATABASE}". Copy it from the dashboard into wrangler.jsonc.`);
  writeFileSync(configPath, config.replace(/"database_id":\s*"[^"]*"/, `"database_id": "${databaseId}"`));
  console.log(`Saved database ID ${databaseId} to wrangler.jsonc.`);
} else {
  console.log(`wrangler.jsonc already has database ID ${databaseId}.`);
}

console.log("\nStep 3/4: Remote migrations");
if (!wrangler(["d1", "migrations", "apply", DATABASE, "--remote"]).ok) {
  fail("Applying migrations failed. Fix the error above, then run `npm run db:migrate:remote`.");
}

console.log(`
Step 4/4: Done with the database.

Next:
  1. npm run deploy
  2. npx wrangler secret put PIT_DEVELOPER_PASSCODE
     (run it after the first deploy, and enter the passcode you want for /developer)
`);
