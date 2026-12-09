import { createClient } from "@supabase/supabase-js";

/**
 * GET  /api/sync?id=<64 hex>   -> { body, updated }
 * PUT  /api/sync?id=<64 hex>   body: ciphertext  -> { ok, updated }
 *
 * The whole server. It stores an opaque string under an opaque id.
 *
 * `id` is SHA-256 of the family code and `body` is AES-GCM ciphertext,
 * both produced on the device. The code never leaves the iPad, so this
 * function — and anyone who later reads the table — learns how many
 * families exist and when they last finished a lesson, and nothing else.
 *
 * Written to match the Passing Notes pattern: service key server-side
 * only, never sent to the browser.
 */

const MAX_BODY = 512 * 1024;

let client = null;
function db() {
  if (client) return client;
  /* Trimmed: a key pasted from a dashboard often brings a newline with
     it, and the failure that causes is deeply unobvious. */
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_KEY || "").trim();
  if (!url || !key) return null;
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

const isId = (s) => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);

/**
 * The ciphertext, however this runtime chose to hand it over.
 *
 * Vercel's Node runtime parses JSON and form bodies for you and leaves
 * everything else alone, so for our text/plain PUT `req.body` may be a
 * string, a Buffer, or missing entirely with the bytes still on the
 * stream. Next.js-style `export const config` does not apply to a plain
 * function, so this reads all three cases rather than trusting one.
 */
async function rawBody(req) {
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
  if (req.body && typeof req.body === "object") return JSON.stringify(req.body);
  let out = "";
  for await (const chunk of req) out += chunk;
  return out;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,PUT,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  const sb = db();
  if (!sb) return res.status(503).json({ error: "not configured" });

  const id = req.query.id;
  if (!isId(id)) return res.status(400).json({ error: "bad id" });

  try {
    if (req.method === "GET") {
      const { data, error } = await sb
        .from("reading_coach_blobs")
        .select("body, updated")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return res.status(200).json(data || { body: null, updated: 0 });
    }

    if (req.method === "PUT") {
      const body = await rawBody(req);
      if (!body) return res.status(400).json({ error: "empty" });
      if (body.length > MAX_BODY) return res.status(413).json({ error: "too big" });
      const updated = Date.now();
      const { error } = await sb
        .from("reading_coach_blobs")
        .upsert({ id, body, updated }, { onConflict: "id" });
      if (error) throw error;
      return res.status(200).json({ ok: true, updated });
    }
  } catch (err) {
    /* Every failure is "no sync this time". The app carries on from local
       storage, so a bad day here never costs a lesson.

       The client is told nothing but "server", because error text is a
       fine way to leak a schema. The Vercel log gets the detail — without
       it, a misconfigured setup is undiagnosable, which I learnt the
       tedious way. */
    console.error("sync failed:", {
      code: err && err.code,
      message: err && err.message,
      hint: err && err.hint,
      details: err && err.details
    });
    return res.status(500).json({ error: "server" });
  }

  return res.status(405).json({ error: "method" });
}
