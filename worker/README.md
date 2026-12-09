# The sync server

Two routes and one table. Pick **one** of these — the app works with either,
and works perfectly well with neither.

Read [../docs/sync.md](../docs/sync.md) first for what is actually being
stored and why it is unreadable.

**Which one:** whichever you already have an account for. If that is Vercel
and Supabase, use Option B and skip Option A entirely — see the note at the
bottom of it about pausing, which is less of a problem than it first looks.

---

## Option A — Cloudflare Worker + D1

Nothing to keep awake, and the free limits are far beyond one family:
5 million rows read and 100,000 written a day, 5 GB.

```bash
cd worker
npx wrangler d1 create reading-coach      # paste the printed id into wrangler.toml
npx wrangler d1 execute reading-coach --remote --file schema.sql
npx wrangler deploy
```

Paste the printed `https://…workers.dev` address into the app's
**Settings → Sync between iPads → Server address**.

---

## Option B — Vercel + Supabase

Use this if you already have both. Same pattern as any other Vercel +
Supabase app: a serverless function holds the service key, the browser
never sees it. No command line needed — all of it is in the two
dashboards.

**1. Make the table.** In the Supabase dashboard pick your project, open
**SQL Editor → New query**, paste all of
[`../server-vercel/schema.sql`](../server-vercel/schema.sql), and run it.
The table is prefixed `reading_coach_` so it cannot collide with anything
already in that project, and it is safe to run twice. Run **all** of it —
the `grant` at the end is not optional. Without it every request fails
with `42501 permission denied`, and nothing in the app says so.

**2. Make the Vercel project.** In Vercel, **Add New → Project**, import
this repository, and before deploying open **Root Directory** and set it to
`server-vercel`. That is the one setting that matters — it tells Vercel to
deploy this folder rather than the whole app, which belongs on GitHub Pages.
Framework preset: Other.

**3. Give it the two keys.** Still on that screen, under **Environment
Variables**, add `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`. Both are in the
Supabase dashboard under **Settings → API** — the service key is the
`service_role` one, not `anon`. It bypasses row-level security, so it lives
here and goes nowhere near the app. Then **Deploy**.

**4. Point the app at it.** The address is
`https://whatever-you-called-it.vercel.app/api/sync`. Paste that into
**Settings → Sync between iPads → Server address**, tap **Make a code**,
and tap **Sync now**.

Pushing to the repository redeploys it. Nothing in `server-vercel/` changes
when the app does, so in practice it deploys once and is then left alone.

### Checking the function before you trust it

```bash
cd server-vercel && npm install && npm test
```

Fifteen checks against a stand-in database — both routes, all three shapes
Vercel might hand the body over in, bad ids, empty and oversized bodies. It
touches no real database and needs no keys.

**About the pausing, which matters less than it sounds.** Supabase pauses a
free project after a week with too little *database* activity, and a paused
project is restored by hand from the dashboard. Their docs put the bar at
roughly a few database requests a day over the previous week.

Reading Coach clears that bar on its own. It queries the database every time
the app opens and every time a lesson finishes, so a family doing most days
keeps the project awake without anything else running. Sharing a project with
something else busy makes it safer still.

It only bites if **everything** on that project goes quiet for a week — a
long holiday, say. Supabase emails a warning first. If it does happen: the
app keeps working from local storage throughout, the two iPads simply stop
agreeing, and one click in the dashboard brings it back.

---

## Checking it works

```bash
# should answer {"body":null,"updated":0}
curl https://YOUR-SERVER/0000000000000000000000000000000000000000000000000000000000000000
```

Then in the app: **Make a code** on the first iPad, **Sync now**, and type
the same code into the second. The second should report finding a reader
already saved. If it says it has *started* a family instead, the codes do
not match.
