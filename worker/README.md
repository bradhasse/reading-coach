# The sync server

Two routes and one table. Pick **one** of these — the app works with either,
and works perfectly well with neither.

Read [../docs/sync.md](../docs/sync.md) first for what is actually being
stored and why it is unreadable.

---

## Option A — Cloudflare Worker + D1 *(recommended)*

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

**One caveat worth knowing.** Supabase pauses free projects after a week of
inactivity, and a paused project has to be restored by hand. If this table
lives in a project something else keeps busy, that never bites. If it lives
in a project of its own and the family takes a fortnight off, sync will be
asleep when they come back — the app carries on from local storage, but the
two iPads stop talking until the project is woken.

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
