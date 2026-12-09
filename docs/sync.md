# Cross-device sync

**Built.** The client ships in `js/sync.js` and is off until you give it a
server. Two servers are provided — pick one, deploy it in about fifteen
minutes, and paste its address into Settings. Steps are in
[../worker/README.md](../worker/README.md).

This page is why it is built the way it is.

---

## Read this before anything else

**Assume everything that goes to a server can be read by someone else.**

The design below encrypts on the device and the server stores only ciphertext,
which is real protection and worth having. But a design document is a promise,
not a guarantee: it can have a bug, a free tier can be misconfigured, and a
hosted database can be copied. So the rule that actually protects a child is
the one that does not depend on any of that being right.

**Put nothing in this app you would mind a stranger seeing.**

- A **first name or a nickname** is all a profile needs. Not a surname, not a
  school, not a birthday, not a photograph.
- **There is no sign-in and no password**, so there is none to get wrong and
  none to reuse. A family code is generated for you, it is used nowhere else,
  and it is not registered with anybody. Nothing to remember, nothing to
  recycle, nothing to leak from somewhere unrelated.
- The code is the one thing worth keeping, because it is the only way back
  to a family's progress. Write it down.
- It is **five characters**, so it is guessable on purpose. The id is a
  plain hash of it, so anyone can enumerate every code in use and then
  unscramble the handful that exist. That is the price of something an
  adult can read aloud, and it is why the only thing in here is a first
  name and a level number.
- Five rather than four or three because of **collisions**, not secrecy:
  two families on one code would merge. Across a hundred families that is
  roughly one chance in seven at three characters, one in two hundred at
  four, and one in six and a half thousand at five.

The app holds a first name, a level number and a list of which letters are
solid. There is no reason for it ever to hold more, and no feature is worth
adding that changes that.

---

## In one line

**A tiny server addressed by a family code, holding nothing but encrypted
blobs.** Free at this scale with a lot of room, no account for parents, and
nothing readable on the server.

Two implementations, same two routes:

| | Where | Free limits | The catch |
|---|---|---|---|
| **`worker/`** | Cloudflare Worker + D1 | 5M row reads, 100k writes a day, 5 GB | An account to create. |
| **`server-vercel/`** | Vercel function + Supabase | generous | Pauses after a week with no database activity. |

**Use whichever you already have an account for.** Both are two routes and
one table; neither is interesting enough to be worth signing up for.

The pause used to be the reason to prefer Cloudflare, and on a closer read it
mostly is not. Supabase counts *database* activity and asks for roughly a few
requests a day over a week. This app queries on every open and every finished
lesson, so ordinary use keeps the project awake by itself. It only pauses if
everything on that project goes quiet for a week — and then the app carries
on locally, Supabase emails first, and one click restores it.

---

## Why not the obvious ones

| Option | Why not |
|---|---|
| **Supabase** | Free projects are **paused after one week of inactivity** and must be restored by hand from the dashboard. A family that skips a holiday fortnight comes back to broken sync. That alone rules it out for this. |
| **Cloudflare KV** | Free tier allows **1,000 writes a day** across the whole account. Fine for one family, uncomfortable for a repo other people fork and share. |
| **Firebase** | Works, but drags in a Google project, a larger SDK, and a config block of API keys in a repo meant to be read by parents. |
| **Cloudflare D1** | **5 million rows read and 100,000 written a day, 5 GB.** No inactivity pause. A family writing once per lesson per child uses perhaps 10 writes a day. |

D1's free limits are **account-wide**, not per database, and queries fail once
a cap is hit rather than silently billing. At this scale that is not a risk;
it is worth knowing before putting something busier on the same account.

---

## The design

**No accounts.** The app generates a 12-character family code the first time
sync is turned on. You type it into the other iPad once. That is the whole
setup. Treat it like a password, because it is one.

**The server never sees the code, or the data.**

```
rowId  = SHA-256(code)                    → what the server stores it under
key    = PBKDF2(code, salt = rowId, 200k) → AES-GCM key, never leaves the device
body   = AES-GCM(key, progress JSON)      → what the server receives
```

The Worker stores `rowId → (ciphertext, updatedAt)`. A copy of the whole
database tells an attacker how many families exist and nothing else — no
names, no ages, no progress. This matters more than usual: the payload has a
child's first name in it.

**Merging, not overwriting.** On sync the client pulls, merges per child by
taking whichever copy has the higher `lessonNo`, then pushes the merged
result — the same rule `importJSON` already uses. Two iPads used on the same
day converge instead of clobbering each other.

**Offline stays the default.** Sync is an extra: a push after each finished
lesson and a pull on open. Every failure is silent and the app carries on
from local storage, exactly as it does now.

---

## The Worker

Two routes, no dependencies.

```js
// worker.js — deploy with: npx wrangler deploy
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const id = url.pathname.slice(1);                 // the SHA-256 hex
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (!/^[a-f0-9]{64}$/.test(id)) return json({ error: 'bad id' }, 400);

    if (request.method === 'GET') {
      const row = await env.DB
        .prepare('SELECT body, updated FROM blobs WHERE id = ?')
        .bind(id).first();
      return row ? json(row) : json({ body: null, updated: 0 });
    }

    if (request.method === 'PUT') {
      const body = await request.text();
      if (body.length > 512 * 1024) return json({ error: 'too big' }, 413);
      await env.DB.prepare(
        'INSERT INTO blobs (id, body, updated) VALUES (?, ?, ?) ' +
        'ON CONFLICT(id) DO UPDATE SET body = excluded.body, updated = excluded.updated'
      ).bind(id, body, Date.now()).run();
      return json({ ok: true });
    }
    return json({ error: 'method' }, 405);
  }
};

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status, headers: { ...CORS, 'Content-Type': 'application/json' }
  });
```

```sql
CREATE TABLE blobs (
  id      TEXT PRIMARY KEY,
  body    TEXT NOT NULL,
  updated INTEGER NOT NULL
);
```

---

## Setting it up

Fifteen minutes, once, and it needs **your** account — nobody can create it
for you. Full steps: [../worker/README.md](../worker/README.md).

Then, in the app: **Settings → Sync between iPads**. Paste the address,
tap **Make a code** on the first iPad, and type that same code into the
others. A code is twelve characters from an alphabet with no I, O, 0 or 1 in
it, because it gets read off one screen and typed into another by an adult
holding a small child.

A fork can point at the same server — the codes keep families apart — or
run its own by repeating the steps.

## How it behaves

- **Syncs on three occasions:** when the app opens, when a lesson finishes,
  and when you tap **Sync now**.
- **Every failure is silent and harmless.** No server, no signal, a typo in
  the address — the app carries on from local storage and the lesson is
  unaffected.
- **Merging is per child, and "further along wins"**, measured in lessons
  finished. Two iPads used on the same day converge on the busier one
  instead of one erasing the other.
- **Nothing is ever deleted by a sync.** A child removed on one device comes
  back from the other. That is the right way round to be wrong.
- **Device settings do not travel** — font, evening mode, sound, chosen
  world. An iPad at bedtime wants different ones from an iPad at the
  kitchen table.
- **A mistyped code is reported, not hidden.** Joining a family that already
  has readers gives a different message from starting a new one, which is
  the only way a parent can catch it.

## What this does not fix

Recorded sounds. They are audio blobs in IndexedDB, far bigger than progress,
and pushing them through a free tier is a different problem. They stay on the
device they were recorded on, and re-recording eight sounds takes two minutes.

---

## The honest summary

About 200 lines of client, 40 of server, and one table.

The real cost was never the code. It is that the project stops being "a
folder of files that will still work in ten years" and starts having a
service behind it that can go down, change its free tier, or need
migrating. That is why sync is **off until you set it up**: the default
build is still the folder of files, the backup file still works, and
nothing about the app assumes a server exists.

If the server disappears tomorrow, every iPad carries on exactly as it does
today and the only thing lost is the two of them agreeing.
