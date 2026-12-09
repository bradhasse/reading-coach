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

Use this if you already have both, as the Passing Notes scheduler does.
It is the same pattern: a serverless function holding the service key,
never the browser.

1. Run [`../server-vercel/schema.sql`](../server-vercel/schema.sql) in the
   Supabase SQL editor. The table is prefixed `reading_coach_` so it cannot
   collide with anything already in the project.
2. Copy [`../server-vercel/api/sync.js`](../server-vercel/api/sync.js) into
   your Vercel project's `api/` folder.
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` in the Vercel project's
   environment variables, then deploy.
4. The server address is `https://your-app.vercel.app/api/sync` — the app
   recognises that shape and calls it correctly.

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
